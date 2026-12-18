import { motion, useReducedMotion } from 'framer-motion';
import { PLAYERS } from '../engine/gameLogic.js';
import {
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
  cellEntryVariants,
} from '../utils/motionPresets.js';
import CellMark from './CellMark.jsx';
import WinningLineOverlay from './WinningLineOverlay.jsx';
import WinCelebration from './WinCelebration.jsx';

export default function GameBoard({
  board,
  winningLine,
  winningLineIndex,
  winner,
  isDraw,
  currentPlayer,
  isGameOver,
  isAiThinking,
  lastMoveIndex,
  boardPulseKey,
  onCellClick,
}) {
  const prefersReducedMotion = useReducedMotion();
  const winningSet = new Set(winningLine ?? []);
  const canInteract = !isGameOver && !isAiThinking;
  const hasWinner = Boolean(winner);

  return (
    <div className="relative mx-auto w-full max-w-[360px] sm:max-w-[410px]">
      {/* Subtle ambient glow behind the board */}
      <motion.div
        className="pointer-events-none absolute -inset-3 rounded-[28px] blur-2xl"
        animate={{
          opacity: isAiThinking ? [0.45, 0.85, 0.45] : hasWinner ? 0.88 : 0.55,
          scale: hasWinner ? 1.03 : 1,
        }}
        transition={
          isAiThinking
            ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.45 }
        }
        style={{
          background:
            winner === PLAYERS.X
              ? 'radial-gradient(circle, rgba(56,189,248,0.36) 0%, transparent 70%)'
              : winner === PLAYERS.O
                ? 'radial-gradient(circle, rgba(168,85,247,0.38) 0%, transparent 70%)'
                : isAiThinking
                  ? 'radial-gradient(circle, rgba(168,85,247,0.3) 0%, rgba(56,189,248,0.12) 60%, transparent 75%)'
                  : 'radial-gradient(circle, rgba(56,189,248,0.14) 0%, rgba(168,85,247,0.14) 55%, transparent 75%)',
        }}
      />

      <motion.div
        animate={boardPulseKey > 0 ? { scale: [0.982, 1] } : { scale: 1 }}
        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
        className={`neon-panel relative aspect-square w-full rounded-3xl p-3 transition-shadow duration-300 sm:p-4 ${
          isAiThinking
            ? 'ring-1 ring-purple-400/50 shadow-[0_0_28px_-6px_rgba(168,85,247,0.42)]'
            : isDraw
              ? 'ring-1 ring-indigo-400/40'
              : ''
        }`}
      >
        <div
          className="relative grid h-full w-full grid-cols-3 grid-rows-3 gap-2.5 sm:gap-3"
          role="grid"
          aria-label="Tic Tac Toe board"
        >
          {board.map((cell, index) => {
            const isWinningCell = winningSet.has(index);
            const isLastMove = lastMoveIndex === index && cell !== null;
            const isEmpty = cell === null;
            const isClickable = canInteract && isEmpty;
            const shouldDim = hasWinner && !isWinningCell;
            const winnerGlow = winner === PLAYERS.X
              ? 'rgba(56, 189, 248, 0.82)'
              : 'rgba(168, 85, 247, 0.82)';
            const row = Math.floor(index / 3) + 1;
            const col = (index % 3) + 1;

            const hoverAccent =
              currentPlayer === PLAYERS.X
                ? 'hover:border-sky-400/60 hover:bg-sky-500/[0.09] hover:shadow-[0_0_24px_-6px_rgba(56,189,248,0.55)]'
                : 'hover:border-purple-400/60 hover:bg-purple-500/[0.09] hover:shadow-[0_0_24px_-6px_rgba(168,85,247,0.55)]';

            let cellBorder = 'border-slate-700/60 bg-slate-900/65';
            if (isWinningCell) {
              cellBorder =
                winner === PLAYERS.X
                  ? 'border-sky-400/90 bg-sky-500/20 shadow-[0_0_30px_-4px_rgba(56,189,248,0.75)]'
                  : 'border-purple-400/90 bg-purple-500/20 shadow-[0_0_30px_-4px_rgba(168,85,247,0.75)]';
            } else if (isLastMove) {
              cellBorder =
                cell === PLAYERS.X
                  ? 'border-sky-400/45 bg-slate-900/85'
                  : 'border-purple-400/45 bg-slate-900/85';
            }

            return (
              /* Outer motion.div handles staggered cell entrance so inner button's animate never overrides variants */
              <motion.div
                key={index}
                custom={index}
                variants={cellEntryVariants}
                initial="hidden"
                animate="visible"
                className="h-full w-full"
              >
                <motion.button
                  type="button"
                  disabled={!isClickable}
                  onClick={() => onCellClick(index)}
                  whileHover={isClickable ? { scale: 1.045, y: -3 } : undefined}
                  whileTap={isClickable ? { scale: 0.91 } : undefined}
                  animate={isWinningCell && !prefersReducedMotion
                    ? {
                        scale: [1, 1.045, 1],
                        boxShadow: [
                          `0 0 18px -4px ${winnerGlow}`,
                          `0 0 34px -2px ${winnerGlow}`,
                          `0 0 18px -4px ${winnerGlow}`,
                        ],
                        opacity: 1,
                      }
                    : { scale: 1, opacity: shouldDim ? 0.52 : 1 }}
                  transition={isWinningCell && !prefersReducedMotion
                    ? { duration: 1.35, ease: 'easeInOut', repeat: Infinity, repeatDelay: 0.25 }
                    : SPRING_SNAPPY}
                  aria-label={`Row ${row}, Column ${col}: ${cell ?? 'Empty'}`}
                  className={`group relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${cellBorder} ${
                    isClickable ? `cursor-pointer ${hoverAccent}` : 'cursor-default'
                  }`}
                >
                  {/* Placement ripple flash when a cell is played */}
                  {isLastMove && !hasWinner && (
                    <motion.span
                      key={`pulse-${index}-${cell}`}
                      initial={{ scale: 0.35, opacity: 0.7 }}
                      animate={{ scale: 1.45, opacity: 0 }}
                      transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                      className={`pointer-events-none absolute inset-2 rounded-xl border-2 ${
                        cell === PLAYERS.X ? 'border-sky-400/75' : 'border-purple-400/75'
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  {cell !== null ? (
                    <CellMark key={`mark-${index}-${cell}`} player={cell} isWinning={isWinningCell} />
                  ) : (
                    isClickable && (
                      <span
                        className={`pointer-events-none select-none font-display text-3xl font-bold opacity-0 transition-all duration-150 group-hover:scale-110 group-hover:opacity-25 sm:text-4xl ${
                          currentPlayer === PLAYERS.X ? 'text-sky-400' : 'text-purple-400'
                        }`}
                      >
                        {currentPlayer}
                      </span>
                    )
                  )}
                </motion.button>
              </motion.div>
            );
          })}

          <WinningLineOverlay lineIndex={winningLineIndex} winner={winner} />
        </div>

        <WinCelebration
          key={`celebrate-${boardPulseKey}-${winner ?? (isDraw ? 'draw' : 'none')}`}
          winner={winner}
          isDraw={isDraw}
        />
      </motion.div>
    </div>
  );
}
