import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Scale, Trophy, User } from 'lucide-react';
import { GAME_MODES, PLAYERS } from '../engine/gameLogic.js';
import { EASE_OUT_EXPO, SPRING_SNAPPY, panelEntryVariants } from '../utils/motionPresets.js';

export default function Scoreboard({
  stats,
  mode,
  currentPlayer,
  isGameOver,
}) {
  const previousStatsRef = useRef(stats);
  useEffect(() => {
    previousStatsRef.current = stats;
  }, [stats]);

  const activeCardId = isGameOver
    ? null
    : currentPlayer === PLAYERS.X
      ? 'xWins'
      : mode === GAME_MODES.PVC
        ? 'computerWins'
        : 'oWins';

  const cards = [
    {
      id: 'xWins',
      label: mode === GAME_MODES.PVC ? 'You (X)' : 'X Wins',
      sublabel: 'Player X',
      value: stats.xWins,
      icon: User,
      accent: 'border-sky-500/35 bg-sky-500/[0.08] text-sky-300',
      activeRing: 'border-sky-400 ring-1 ring-sky-400/50 shadow-[0_0_24px_-4px_rgba(56,189,248,0.75)]',
      flashBg: 'rgba(56, 189, 248, 0.28)',
      dotColor: 'bg-sky-400',
      valueColor: 'text-sky-300',
      dimmed: false,
    },
    {
      id: 'oWins',
      label: 'O Wins',
      sublabel: 'PvP Player O',
      value: stats.oWins,
      icon: User,
      accent: 'border-purple-500/35 bg-purple-500/[0.08] text-purple-300',
      activeRing: 'border-purple-400 ring-1 ring-purple-400/50 shadow-[0_0_24px_-4px_rgba(168,85,247,0.75)]',
      flashBg: 'rgba(168, 85, 247, 0.28)',
      dotColor: 'bg-purple-400',
      valueColor: 'text-purple-300',
      dimmed: mode === GAME_MODES.PVC,
    },
    {
      id: 'computerWins',
      label: 'Computer',
      sublabel: 'AI Wins (O)',
      value: stats.computerWins,
      icon: Bot,
      accent: 'border-fuchsia-500/35 bg-fuchsia-500/[0.08] text-fuchsia-300',
      activeRing: 'border-fuchsia-400 ring-1 ring-fuchsia-400/50 shadow-[0_0_24px_-4px_rgba(217,70,239,0.75)]',
      flashBg: 'rgba(217, 70, 239, 0.28)',
      dotColor: 'bg-fuchsia-400',
      valueColor: 'text-fuchsia-300',
      dimmed: mode === GAME_MODES.PVP,
    },
    {
      id: 'draws',
      label: 'Draws',
      sublabel: 'Tied Rounds',
      value: stats.draws,
      icon: Scale,
      accent: 'border-slate-600/50 bg-slate-800/40 text-slate-300',
      activeRing: 'border-slate-400/60',
      flashBg: 'rgba(148, 163, 184, 0.22)',
      dotColor: 'bg-slate-300',
      valueColor: 'text-slate-200',
      dimmed: false,
    },
  ];

  return (
    <motion.section
      variants={panelEntryVariants}
      className="neon-panel rounded-2xl p-4 sm:p-5"
      aria-label="Scoreboard"
    >
      <div className="mb-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-sky-400" />
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-200">
            Scoreboard
          </h2>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
          {mode === GAME_MODES.PVC ? 'PvC Active' : 'PvP Active'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          const isActiveTurn = activeCardId === card.id;
          const hasIncremented = card.value > (previousStatsRef.current[card.id] ?? 0);
          return (
            <motion.div
              key={card.id}
              animate={hasIncremented ? { scale: [1, 1.035, 1] } : { scale: 1 }}
              transition={hasIncremented ? { duration: 0.48, ease: EASE_OUT_EXPO } : undefined}
              className={`relative overflow-hidden rounded-xl border p-3 transition-opacity duration-200 ${card.accent} ${
                card.dimmed ? 'opacity-50' : 'opacity-100'
              }`}
            >
              {/* Brief neon flash when this card's score increments */}
              {hasIncremented && (
                <motion.span
                  key={`flash-${card.id}-${card.value}`}
                  initial={{ opacity: 0.75 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  style={{ backgroundColor: card.flashBg }}
                  className="pointer-events-none absolute inset-0 rounded-xl"
                  aria-hidden="true"
                />
              )}

              {isActiveTurn && (
                <motion.span
                  layoutId="activeScoreTurnRing"
                  transition={SPRING_SNAPPY}
                  className={`pointer-events-none absolute inset-0 rounded-xl border ${card.activeRing}`}
                  aria-hidden="true"
                />
              )}

              <div className="relative z-10 flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-slate-200">{card.label}</span>
                <div className="flex items-center gap-1.5">
                  <AnimatePresence>
                    {isActiveTurn && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ duration: 0.18 }}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white"
                      >
                        <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${card.dotColor}`} />
                        Turn
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <Icon className="h-3.5 w-3.5 opacity-80" />
                </div>
              </div>

              <div className="relative z-10 mt-1.5 flex items-baseline justify-between">
                <div className="relative h-8 min-w-[2.25rem] overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={card.value}
                      initial={{ y: -26, opacity: 0, scale: 0.72 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      exit={{ y: 26, opacity: 0, scale: 0.72 }}
                      transition={{ duration: 0.44, ease: EASE_OUT_EXPO }}
                      className={`inline-block font-mono text-2xl font-bold leading-8 tabular-nums ${card.valueColor}`}
                    >
                      {card.value}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <span className="text-[10px] text-slate-400">{card.sublabel}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
