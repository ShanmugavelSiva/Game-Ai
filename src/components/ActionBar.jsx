import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles, Undo2 } from 'lucide-react';
import { SPRING_SNAPPY, panelEntryVariants } from '../utils/motionPresets.js';

export default function ActionBar({ canUndo, hasMoves, onUndo, onRestart, onNewGame }) {
  const [undoTick, setUndoTick] = useState(0);
  const [restartTick, setRestartTick] = useState(0);
  const [newGameTick, setNewGameTick] = useState(0);

  const handleUndoClick = () => {
    setUndoTick((t) => t + 1);
    onUndo();
  };

  const handleRestartClick = () => {
    setRestartTick((t) => t + 1);
    onRestart();
  };

  const handleNewGameClick = () => {
    setNewGameTick((t) => t + 1);
    onNewGame();
  };

  return (
    <motion.div
      variants={panelEntryVariants}
      className="mx-auto flex w-full max-w-[360px] flex-wrap items-center justify-center gap-2.5 sm:max-w-[410px]"
    >
      <motion.button
        type="button"
        onClick={handleUndoClick}
        disabled={!canUndo}
        whileHover={canUndo ? { y: -3, scale: 1.045 } : undefined}
        whileTap={canUndo ? { scale: 0.92, y: 0 } : undefined}
        transition={SPRING_SNAPPY}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/60 hover:bg-slate-800/95 hover:text-white hover:shadow-[0_0_20px_-4px_rgba(56,189,248,0.45)] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
      >
        <motion.span
          key={undoTick}
          initial={undoTick > 0 ? { x: -6 } : false}
          animate={{ x: 0 }}
          transition={SPRING_SNAPPY}
          className="inline-flex"
        >
          <Undo2 className="h-4 w-4 text-sky-400" />
        </motion.span>
        Undo
      </motion.button>

      <motion.button
        type="button"
        onClick={handleRestartClick}
        disabled={!hasMoves}
        whileHover={hasMoves ? { y: -3, scale: 1.045 } : undefined}
        whileTap={hasMoves ? { scale: 0.92, y: 0 } : undefined}
        transition={SPRING_SNAPPY}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-purple-400/60 hover:bg-slate-800/95 hover:text-white hover:shadow-[0_0_20px_-4px_rgba(168,85,247,0.45)] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
      >
        <motion.span
          key={restartTick}
          initial={restartTick > 0 ? { rotate: 0 } : false}
          animate={restartTick > 0 ? { rotate: -360 } : { rotate: 0 }}
          transition={{ duration: 0.48, ease: 'easeOut' }}
          className="inline-flex"
        >
          <RotateCcw className="h-4 w-4 text-purple-400" />
        </motion.span>
        Restart
      </motion.button>

      <motion.button
        type="button"
        onClick={handleNewGameClick}
        whileHover={{ y: -3, scale: 1.045 }}
        whileTap={{ scale: 0.92, y: 0 }}
        transition={SPRING_SNAPPY}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sky-400/45 bg-gradient-to-r from-sky-500/20 via-indigo-500/20 to-purple-500/25 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_20px_-6px_rgba(168,85,247,0.5)] transition-colors hover:border-sky-300/70 hover:from-sky-500/35 hover:to-purple-500/40 hover:shadow-[0_0_26px_-4px_rgba(56,189,248,0.55)] sm:w-auto sm:flex-1 sm:text-sm"
      >
        <motion.span
          key={newGameTick}
          initial={newGameTick > 0 ? { scale: 1.4, rotate: -22 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={SPRING_SNAPPY}
          className="inline-flex"
        >
          <Sparkles className="h-4 w-4 text-sky-300" />
        </motion.span>
        New Game
      </motion.button>
    </motion.div>
  );
}
