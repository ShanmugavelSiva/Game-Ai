import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  GAME_MODES,
  PLAYERS,
  applyMove,
  evaluateBoard,
  getNextPlayer,
  reconstructBoard,
} from './engine/gameLogic.js';
import { chooseComputerMove } from './engine/aiPlayer.js';
import { soundEffects } from './utils/soundEffects.js';
import { entranceStageVariants, pageContainerVariants } from './utils/motionPresets.js';
import {
  DEFAULT_STATS,
  clearStoredHistory,
  loadHistory,
  loadSettings,
  loadStats,
  recordRoundResult,
  saveHistory,
  saveSettings,
  saveStats,
} from './utils/storage.js';
import HeaderControls from './components/HeaderControls.jsx';
import GameStatusBanner from './components/GameStatusBanner.jsx';
import GameBoard from './components/GameBoard.jsx';
import ActionBar from './components/ActionBar.jsx';
import Scoreboard from './components/Scoreboard.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import GameIntro, { markIntroSeen, shouldShowIntro } from './components/GameIntro.jsx';
import RankPanel from './components/RankPanel.jsx';
import { getRankProgress, loadRewards, rewardRound, saveRewards, shouldAwardPlayerStar } from './utils/rewards.js';

const AI_PLAYER = PLAYERS.O;
const AI_DELAY_MS = 480;

export default function App() {
  const initialSettings = useMemo(() => loadSettings(), []);

  const [mode, setMode] = useState(initialSettings.mode);
  const [difficulty, setDifficulty] = useState(initialSettings.difficulty);
  const [soundEnabled, setSoundEnabled] = useState(initialSettings.soundEnabled);

  const [moves, setMoves] = useState([]);
  const [stats, setStats] = useState(() => loadStats());
  const [history, setHistory] = useState(() => loadHistory());
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [boardPulseKey, setBoardPulseKey] = useState(0);
  const [showIntro, setShowIntro] = useState(() => shouldShowIntro());
  const [rewards, setRewards] = useState(() => loadRewards());
  const [rewardCelebration, setRewardCelebration] = useState(null);

  // Prevents double-recording when React re-renders on a finished board.
  const roundRecordedRef = useRef(false);
  const aiTimerRef = useRef(null);

  const board = useMemo(() => reconstructBoard(moves), [moves]);
  const evaluation = useMemo(() => evaluateBoard(board), [board]);
  const currentPlayer = useMemo(() => getNextPlayer(moves.length), [moves.length]);
  const isGameOver = evaluation.status !== 'playing';
  const lastMoveIndex = moves.length > 0 ? moves[moves.length - 1].index : null;

  const clearPendingAiTimer = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setIsAiThinking(false);
  }, []);

  // Persist settings whenever mode, difficulty, or sound preference changes.
  useEffect(() => {
    saveSettings({ mode, difficulty, soundEnabled });
  }, [mode, difficulty, soundEnabled]);

  // Persist stats & history whenever they update.
  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);
  useEffect(() => { saveRewards(rewards); }, [rewards]);

  // Record finished round once and play win/draw sound cue.
  useEffect(() => {
    if (!isGameOver) {
      roundRecordedRef.current = false;
      return;
    }
    if (roundRecordedRef.current) return;
    roundRecordedRef.current = true;

    if (evaluation.status === 'win') {
      soundEffects.playWin(soundEnabled);
    } else {
      soundEffects.playDraw(soundEnabled);
    }

    const { nextStats, nextHistory, entry } = recordRoundResult(stats, history, {
      mode,
      difficulty,
      status: evaluation.status,
      winner: evaluation.winner,
      movesCount: moves.length,
      board,
    });
    setStats(nextStats);
    setHistory(nextHistory);
    const humanWon = shouldAwardPlayerStar({ mode, status: evaluation.status, winner: evaluation.winner });
    if (humanWon) {
      const result = rewardRound(rewards, entry.id);
      if (result.awarded) {
        setRewards(result.rewards);
        setRewardCelebration({
          id: entry.id,
          rankedUp: result.rankedUp,
          rank: getRankProgress(result.rewards.stars).rank.name,
        });
      }
    }
  }, [
    isGameOver,
    evaluation.status,
    evaluation.winner,
    mode,
    difficulty,
    moves.length,
    board,
    soundEnabled,
    stats,
    history,
    rewards,
  ]);

  // Schedule Computer's move in PvC mode when it is O's turn.
  useEffect(() => {
    if (mode !== GAME_MODES.PVC || isGameOver || currentPlayer !== AI_PLAYER) {
      return undefined;
    }

    setIsAiThinking(true);
    aiTimerRef.current = window.setTimeout(() => {
      aiTimerRef.current = null;
      const aiMoveIndex = chooseComputerMove(board, difficulty, AI_PLAYER);
      setIsAiThinking(false);

      if (aiMoveIndex !== null && applyMove(board, aiMoveIndex, AI_PLAYER) !== null) {
        soundEffects.playMove(AI_PLAYER, soundEnabled);
        setMoves((prev) => [...prev, { index: aiMoveIndex, player: AI_PLAYER }]);
      }
    }, AI_DELAY_MS);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [mode, difficulty, currentPlayer, isGameOver, board, soundEnabled]);

  const resetRound = useCallback(() => {
    clearPendingAiTimer();
    roundRecordedRef.current = false;
    setMoves([]);
    setBoardPulseKey((k) => k + 1);
  }, [clearPendingAiTimer]);

  const handleCellClick = useCallback(
    (index) => {
      if (isGameOver || isAiThinking) return;
      if (mode === GAME_MODES.PVC && currentPlayer === AI_PLAYER) return;

      const nextBoard = applyMove(board, index, currentPlayer);
      if (!nextBoard) return;

      soundEffects.playMove(currentPlayer, soundEnabled);
      setMoves((prev) => [...prev, { index, player: currentPlayer }]);
    },
    [board, currentPlayer, isAiThinking, isGameOver, mode, soundEnabled]
  );

  const handleUndo = useCallback(() => {
    if (isGameOver || isAiThinking || moves.length === 0) return;

    soundEffects.playAction(soundEnabled);
    if (mode === GAME_MODES.PVC) {
      // Step back both Computer's reply and Human's move when possible.
      const stepBack = moves.length >= 2 && moves[moves.length - 1].player === AI_PLAYER ? 2 : 1;
      setMoves((prev) => prev.slice(0, prev.length - stepBack));
    } else {
      setMoves((prev) => prev.slice(0, prev.length - 1));
    }
  }, [isAiThinking, isGameOver, mode, moves, soundEnabled]);

  const handleRestart = useCallback(() => {
    if (moves.length === 0 && !isAiThinking) return;
    soundEffects.playAction(soundEnabled);
    resetRound();
  }, [isAiThinking, moves.length, resetRound, soundEnabled]);

  const handleNewGame = useCallback(() => {
    soundEffects.playAction(soundEnabled);
    resetRound();
    setStats({ ...DEFAULT_STATS });
  }, [resetRound, soundEnabled]);

  const handleModeChange = useCallback(
    (nextMode) => {
      if (nextMode === mode) return;
      soundEffects.playAction(soundEnabled);
      setMode(nextMode);
      resetRound();
    },
    [mode, resetRound, soundEnabled]
  );

  const handleDifficultyChange = useCallback(
    (nextDifficulty) => {
      if (nextDifficulty === difficulty) return;
      soundEffects.playAction(soundEnabled);
      setDifficulty(nextDifficulty);
      resetRound();
    },
    [difficulty, resetRound, soundEnabled]
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        soundEffects.playAction(true);
      }
      return next;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    soundEffects.playAction(soundEnabled);
    clearStoredHistory();
    setHistory([]);
  }, [soundEnabled]);

  const canUndo =
    !isGameOver &&
    !isAiThinking &&
    (mode === GAME_MODES.PVP ? moves.length >= 1 : moves.some((m) => m.player === PLAYERS.X));

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{showIntro && <GameIntro onPlay={() => { markIntroSeen(); setShowIntro(false); }} />}</AnimatePresence>
      <div className="cyber-grid-bg relative min-h-screen overflow-x-hidden bg-[#06070d] text-slate-100">
        {/* Ambient radial neon backdrop */}
        <div
          className="pointer-events-none fixed inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="animate-ambient-float absolute -left-24 -top-24 h-80 w-80 rounded-full bg-sky-500/15 blur-[110px]" />
          <div className="animate-ambient-float-delayed absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-purple-600/15 blur-[130px]" />
        </div>

        <motion.main
          variants={pageContainerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-8"
        >
          <HeaderControls
            mode={mode}
            difficulty={difficulty}
            soundEnabled={soundEnabled}
            onModeChange={handleModeChange}
            onDifficultyChange={handleDifficultyChange}
            onToggleSound={handleToggleSound}
          />
          <button type="button" onClick={() => setShowIntro(true)} className="self-end rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white">Replay Intro</button>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left / Center Arena */}
            <section className="flex flex-col gap-4 sm:gap-5 lg:col-span-7" aria-label="Game Arena">
              <motion.div
                variants={entranceStageVariants(0.22)}
                className="flex flex-col gap-4 sm:gap-5"
              >
                <GameStatusBanner
                  status={evaluation.status}
                  winner={evaluation.winner}
                  currentPlayer={currentPlayer}
                  mode={mode}
                  isAiThinking={isAiThinking}
                />

                <motion.div variants={entranceStageVariants(0.42)}>
                  <GameBoard
                    board={board}
                    winningLine={evaluation.line}
                    winningLineIndex={evaluation.lineIndex}
                    winner={evaluation.winner}
                    isDraw={evaluation.status === 'draw'}
                    currentPlayer={currentPlayer}
                    isGameOver={isGameOver}
                    isAiThinking={isAiThinking}
                    lastMoveIndex={lastMoveIndex}
                    boardPulseKey={boardPulseKey}
                    onCellClick={handleCellClick}
                  />
                </motion.div>
              </motion.div>

              <motion.div variants={entranceStageVariants(1.3)}>
                <ActionBar
                  canUndo={canUndo}
                  hasMoves={moves.length > 0 || isAiThinking}
                  onUndo={handleUndo}
                  onRestart={handleRestart}
                  onNewGame={handleNewGame}
                />
              </motion.div>
            </section>

            {/* Right HUD Sidebar */}
            <aside className="flex flex-col gap-5 lg:col-span-5">
              <motion.div variants={entranceStageVariants(0.94)}>
                <Scoreboard
                  stats={stats}
                  mode={mode}
                  currentPlayer={currentPlayer}
                  isGameOver={isGameOver}
                />
              </motion.div>
              <RankPanel rewards={rewards} celebration={rewardCelebration} />
              <motion.div variants={entranceStageVariants(1.12)}>
                <HistoryPanel history={history} onClearHistory={handleClearHistory} />
              </motion.div>
            </aside>
          </div>
        </motion.main>
      </div>
    </MotionConfig>
  );
}
