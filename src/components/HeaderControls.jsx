import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Users, Volume2, VolumeX } from 'lucide-react';
import { GAME_MODES } from '../engine/gameLogic.js';
import { DIFFICULTIES } from '../engine/aiPlayer.js';
import {
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
  headerEntryVariants,
  logoPopVariants,
  titleEntryVariants,
} from '../utils/motionPresets.js';

const MODE_OPTIONS = [
  { id: GAME_MODES.PVC, label: 'Vs Computer', icon: Bot },
  { id: GAME_MODES.PVP, label: 'Vs Player', icon: Users },
];

const DIFFICULTY_OPTIONS = [
  { id: DIFFICULTIES.EASY, label: 'Easy' },
  { id: DIFFICULTIES.MEDIUM, label: 'Medium' },
  { id: DIFFICULTIES.HARD, label: 'Hard' },
];

export default function HeaderControls({
  mode,
  difficulty,
  soundEnabled,
  onModeChange,
  onDifficultyChange,
  onToggleSound,
}) {
  return (
    <motion.header
      variants={headerEntryVariants}
      className="neon-panel rounded-2xl px-4 py-3.5 sm:px-6 sm:py-4"
    >
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand mark & subtitle */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <motion.div
              variants={logoPopVariants}
              whileHover={{ scale: 1.08, rotate: 6 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/35 bg-gradient-to-br from-sky-500/20 via-indigo-500/15 to-purple-500/25 shadow-[0_0_20px_-4px_rgba(56,189,248,0.45)]"
            >
              <span className="font-display text-lg font-bold tracking-tight bg-gradient-to-r from-sky-300 to-purple-300 bg-clip-text text-transparent">
                X
              </span>
            </motion.div>
            <motion.div variants={titleEntryVariants}>
              <h1 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                TicTacToe{' '}
                <span className="bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  X
                </span>
              </h1>
              <p className="text-xs text-slate-400">Neon Strategy Arena</p>
            </motion.div>
          </div>

          {/* Mobile sound toggle */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.08, y: -1 }}
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors lg:hidden ${
              soundEnabled
                ? 'border-sky-400/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 hover:shadow-[0_0_16px_-4px_rgba(56,189,248,0.5)]'
                : 'border-slate-700/70 bg-slate-900/70 text-slate-400 hover:text-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </motion.button>
        </div>

        {/* Mode, Difficulty & Desktop Sound Toggle */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Mode segmented control */}
          <div
            className="flex flex-1 items-center rounded-xl border border-slate-800 bg-slate-950/80 p-1 sm:flex-none"
            role="group"
            aria-label="Game mode"
          >
            {MODE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = mode === option.id;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  whileHover={{ scale: 1.05, y: -1.5 }}
                  whileTap={{ scale: 0.92 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => onModeChange(option.id)}
                  className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-none sm:text-sm ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeModePill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg border border-sky-400/40 bg-gradient-to-r from-sky-500/25 to-purple-500/25 shadow-[0_0_16px_-4px_rgba(56,189,248,0.45)]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="relative z-10 whitespace-nowrap">{option.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Difficulty segmented control (animated in/out for PvC mode) */}
          <AnimatePresence>
            {mode === GAME_MODES.PVC && (
              <motion.div
                key="difficulty-group"
                initial={{ opacity: 0, scale: 0.92, x: 8 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.92, x: 8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="flex flex-1 items-center rounded-xl border border-slate-800 bg-slate-950/80 p-1 sm:flex-none"
                role="group"
                aria-label="Computer difficulty"
              >
                {DIFFICULTY_OPTIONS.map((option) => {
                  const active = difficulty === option.id;
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      whileHover={{ scale: 1.06, y: -1.5 }}
                      whileTap={{ scale: 0.91 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => onDifficultyChange(option.id)}
                      className={`relative flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors sm:flex-none sm:px-3 sm:text-sm ${
                        active ? 'text-purple-100' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="activeDifficultyPill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-lg border border-purple-400/45 bg-purple-500/25 shadow-[0_0_16px_-4px_rgba(168,85,247,0.5)]"
                        />
                      )}
                      <span className="relative z-10">{option.label}</span>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Desktop sound toggle */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound On' : 'Sound Muted'}
            className={`hidden h-10 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors lg:inline-flex ${
              soundEnabled
                ? 'border-sky-400/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 hover:shadow-[0_0_16px_-4px_rgba(56,189,248,0.45)]'
                : 'border-slate-700/70 bg-slate-900/70 text-slate-400 hover:text-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{soundEnabled ? 'SFX On' : 'Muted'}</span>
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
