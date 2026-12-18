import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Sparkles, Scale } from 'lucide-react';
import { GAME_MODES, PLAYERS } from '../engine/gameLogic.js';
import { EASE_OUT_EXPO, SPRING_ENTRY } from '../utils/motionPresets.js';

export default function GameStatusBanner({
  status,
  winner,
  currentPlayer,
  mode,
  isAiThinking,
}) {
  const key = `${status}-${currentPlayer}-${isAiThinking}`;
  let badgeClass = 'border-slate-700/70 bg-slate-900/80 text-slate-200';
  let content = null;

  if (status === 'win') {
    const isX = winner === PLAYERS.X;
    const label =
      isX
        ? mode === GAME_MODES.PVC
          ? 'You Win! (X)'
          : 'Player X Wins!'
        : mode === GAME_MODES.PVC
          ? 'Computer Wins!'
          : 'Player O Wins!';

    badgeClass = isX
      ? 'border-sky-400/55 bg-sky-500/15 text-sky-200 glow-blue'
      : 'border-purple-400/55 bg-purple-500/15 text-purple-200 glow-purple';

    content = (
      <span className="relative z-10 flex items-center gap-2 font-display text-sm font-semibold tracking-wide sm:text-base">
        <motion.span
          initial={{ rotate: -25, scale: 0.7 }}
          animate={{ rotate: 0, scale: [1, 1.2, 1] }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="inline-flex"
        >
          <Sparkles className={`h-4 w-4 ${isX ? 'text-sky-400' : 'text-purple-400'}`} />
        </motion.span>
        {label}
      </span>
    );
  } else if (status === 'draw') {
    badgeClass = 'border-indigo-400/40 bg-indigo-500/10 text-indigo-200';
    content = (
      <span className="relative z-10 flex items-center gap-2 font-display text-sm font-semibold tracking-wide sm:text-base">
        <motion.span
          initial={{ scale: 0.7, rotate: -18 }}
          animate={{ scale: [1, 1.12, 1], rotate: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="inline-flex"
        >
          <Scale className="h-4 w-4 text-indigo-300" />
        </motion.span>
        Stalemate — It&apos;s a Draw
      </span>
    );
  } else if (isAiThinking) {
    badgeClass = 'border-purple-400/45 bg-purple-500/12 text-purple-100';
    content = (
      <>
        <span
          className="animate-shimmer-sweep pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-purple-400/20 to-transparent"
          aria-hidden="true"
        />
        <span className="relative z-10 flex items-center gap-2.5 font-display text-sm font-medium sm:text-base">
          <motion.span
            animate={{ scale: [1, 1.12, 1], rotate: [0, -6, 6, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <Bot className="h-4 w-4 text-purple-300" />
          </motion.span>
          Computer is thinking
          <span className="inline-flex items-center gap-1" aria-hidden="true">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                animate={{ y: [0, -3.5, 0], opacity: [0.45, 1, 0.45] }}
                transition={{
                  duration: 0.75,
                  repeat: Infinity,
                  delay: dot * 0.14,
                  ease: 'easeInOut',
                }}
                className="h-1.5 w-1.5 rounded-full bg-purple-300"
              />
            ))}
          </span>
        </span>
      </>
    );
  } else {
    const isX = currentPlayer === PLAYERS.X;
    badgeClass = isX
      ? 'border-sky-500/40 bg-sky-500/10 text-sky-100'
      : 'border-purple-500/40 bg-purple-500/10 text-purple-100';

    const turnLabel =
      mode === GAME_MODES.PVC
        ? isX
          ? 'Your Turn (X)'
          : "Computer's Turn (O)"
        : isX
          ? "Player X's Turn"
          : "Player O's Turn";

    content = (
      <span className="relative z-10 flex items-center gap-2.5 font-display text-sm font-medium sm:text-base">
        <span className="relative flex h-3 w-3 items-center justify-center">
          <motion.span
            animate={{ scale: [1, 1.9, 1], opacity: [0.7, 0, 0.7] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className={`absolute h-full w-full rounded-full ${
              isX ? 'bg-sky-400' : 'bg-purple-400'
            }`}
          />
          <span
            className={`relative h-2 w-2 rounded-full ${
              isX
                ? 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.95)]'
                : 'bg-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.95)]'
            }`}
          />
        </span>
        {turnLabel}
      </span>
    );
  }

  return (
    <div className="flex justify-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0, y: status === 'playing' ? -7 : -12, scale: status === 'playing' ? 0.97 : 0.88 }}
          animate={status === 'win'
            ? { opacity: 1, y: 0, scale: [1.04, 1] }
            : { opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 7, scale: 0.97 }}
          transition={status === 'playing'
            ? { duration: 0.18, ease: EASE_OUT_EXPO }
            : { ...SPRING_ENTRY, delay: 0.08 }}
          className={`relative inline-flex min-h-[42px] items-center justify-center overflow-hidden rounded-full border px-5 py-2 backdrop-blur-md transition-colors ${badgeClass}`}
          role="status"
          aria-live="polite"
        >
          {content}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
