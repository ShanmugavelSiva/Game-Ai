import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { History, Trash2 } from 'lucide-react';
import { GAME_MODES, PLAYERS } from '../engine/gameLogic.js';
import { EASE_OUT_EXPO, SPRING_SNAPPY, panelEntryVariants } from '../utils/motionPresets.js';

function formatTime(timestamp) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

function MiniBoardPreview({ board }) {
  return (
    <div
      className="grid h-10 w-10 shrink-0 grid-cols-3 grid-rows-3 gap-0.5 rounded-lg border border-slate-700/70 bg-slate-950/80 p-1"
      aria-hidden="true"
    >
      {board.map((cell, idx) => (
        <span
          key={idx}
          className={`flex items-center justify-center rounded-[2px] text-[8px] font-bold leading-none ${
            cell === PLAYERS.X
              ? 'bg-sky-500/15 text-sky-300'
              : cell === PLAYERS.O
                ? 'bg-purple-500/15 text-purple-300'
                : 'bg-slate-900/60 text-transparent'
          }`}
        >
          {cell ?? '.'}
        </span>
      ))}
    </div>
  );
}

export default function HistoryPanel({ history, onClearHistory }) {
  // Suppress per-item entrance on initial page load (panel itself animates in),
  // then enable item-level animations for every newly added or cleared match.
  const [animateItems, setAnimateItems] = useState(false);
  useEffect(() => {
    setAnimateItems(true);
  }, []);

  return (
    <motion.section
      variants={panelEntryVariants}
      className="neon-panel flex flex-col rounded-2xl p-4 sm:p-5"
      aria-label="Game history"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-purple-400" />
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-200">
            Match History
          </h2>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300">
            {history.length}
          </span>
        </div>

        <AnimatePresence>
          {history.length > 0 && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              whileHover={{ scale: 1.07, y: -1.5 }}
              whileTap={{ scale: 0.91 }}
              transition={SPRING_SNAPPY}
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700/70 bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-slate-400 transition-colors hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-rose-200 hover:shadow-[0_0_16px_-4px_rgba(244,63,94,0.55)]"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="relative min-h-[140px]">
        <div className="custom-scrollbar max-h-[260px] space-y-2 overflow-y-auto pr-1 lg:max-h-[300px]">
          <AnimatePresence initial={animateItems}>
            {history.map((item) => {
              const badgeColor =
                item.winner === PLAYERS.X
                  ? 'border-sky-400/40 bg-sky-500/15 text-sky-300'
                  : item.winner === PLAYERS.O
                    ? 'border-purple-400/40 bg-purple-500/15 text-purple-300'
                    : 'border-slate-600/60 bg-slate-800/70 text-slate-300';

              const modeText =
                item.mode === GAME_MODES.PVC && item.difficulty
                  ? `PvC · ${item.difficulty.charAt(0).toUpperCase()}${item.difficulty.slice(1)}`
                  : 'PvP';

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: -18, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 24, scale: 0.92 }}
                  transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-950/60 px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <MiniBoardPreview board={item.board} />
                    <div className="min-w-0">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badgeColor}`}
                      >
                        {item.outcomeLabel}
                      </span>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                        <span>{modeText}</span>
                        <span>•</span>
                        <span>{item.movesCount} moves</span>
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-slate-500">
                    {formatTime(item.timestamp)}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {history.length === 0 && (
            <motion.div
              key="history-empty"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-4 py-6 text-center"
            >
              <p className="text-sm font-medium text-slate-400">No completed matches yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Finish a round to save it locally in your browser.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
