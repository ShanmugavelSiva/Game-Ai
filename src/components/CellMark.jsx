import { useId } from 'react';
import { motion } from 'framer-motion';
import { PLAYERS } from '../engine/gameLogic.js';
import { EASE_STROKE } from '../utils/motionPresets.js';

/**
 * Animated neon SVG mark for X (cyan/blue) and O (purple/violet),
 * featuring a clearly visible 700ms scale-in and SVG stroke-draw effect.
 */
export default function CellMark({ player, isWinning = false }) {
  const gradId = useId();

  if (player === PLAYERS.X) {
    return (
      <motion.div
        className="flex h-full w-full items-center justify-center"
        initial={{ scale: 0.45, opacity: 0 }}
        animate={
          isWinning
            ? { scale: [1, 1.1, 1.03], opacity: 1 }
            : { scale: [0.45, 1.08, 1], opacity: 1 }
        }
        transition={
          isWinning
            ? { duration: 0.55, ease: EASE_STROKE }
            : {
                scale: { duration: 0.7, ease: EASE_STROKE },
                opacity: { duration: 0.15, ease: 'easeOut' },
              }
        }
      >
        <svg
          viewBox="0 0 100 100"
          className={`h-[58%] w-[58%] overflow-visible ${
            isWinning
              ? 'drop-shadow-[0_0_20px_rgba(56,189,248,0.95)]'
              : 'drop-shadow-[0_0_12px_rgba(56,189,248,0.75)]'
          }`}
          aria-hidden="true"
        >
          <motion.line
            x1="22"
            y1="22"
            x2="78"
            y2="78"
            stroke={`url(#${gradId})`}
            strokeWidth="11"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: 0.34, delay: 0.04, ease: EASE_STROKE },
            }}
          />
          <motion.line
            x1="78"
            y1="22"
            x2="22"
            y2="78"
            stroke={`url(#${gradId})`}
            strokeWidth="11"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: 0.34, delay: 0.36, ease: EASE_STROKE },
              opacity: { duration: 0.05, delay: 0.36 },
            }}
          />
          <defs>
            <linearGradient id={gradId} x1="15" y1="15" x2="85" y2="85" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="55%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="flex h-full w-full items-center justify-center"
      initial={{ scale: 0.45, opacity: 0 }}
      animate={
        isWinning
          ? { scale: [1, 1.1, 1.03], opacity: 1 }
          : { scale: [0.45, 1.08, 1], opacity: 1 }
      }
      transition={
        isWinning
          ? { duration: 0.55, ease: EASE_STROKE }
          : {
              scale: { duration: 0.7, ease: EASE_STROKE },
              opacity: { duration: 0.15, ease: 'easeOut' },
            }
      }
    >
      <svg
        viewBox="0 0 100 100"
        className={`h-[58%] w-[58%] overflow-visible ${
          isWinning
            ? 'drop-shadow-[0_0_20px_rgba(168,85,247,0.95)]'
            : 'drop-shadow-[0_0_12px_rgba(168,85,247,0.75)]'
        }`}
        aria-hidden="true"
      >
        <motion.circle
          cx="50"
          cy="50"
          r="30"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="11"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 1 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            pathLength: { duration: 0.7, ease: EASE_STROKE },
          }}
          style={{ rotate: -90, transformOrigin: '50% 50%' }}
        />
        <defs>
          <linearGradient id={gradId} x1="15" y1="15" x2="85" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e879f9" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  );
}
