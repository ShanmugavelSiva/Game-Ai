import { motion } from 'framer-motion';
import { PLAYERS } from '../engine/gameLogic.js';
import { EASE_STROKE } from '../utils/motionPresets.js';

/**
 * Coordinates in 300x300 viewBox aligned with a 3x3 CSS grid (cell centers ~47, 150, 253).
 */
const LINE_COORDS = [
  { x1: 20, y1: 47, x2: 280, y2: 47 }, // 0: top row
  { x1: 20, y1: 150, x2: 280, y2: 150 }, // 1: middle row
  { x1: 20, y1: 253, x2: 280, y2: 253 }, // 2: bottom row
  { x1: 47, y1: 20, x2: 47, y2: 280 }, // 3: left col
  { x1: 150, y1: 20, x2: 150, y2: 280 }, // 4: middle col
  { x1: 253, y1: 20, x2: 253, y2: 280 }, // 5: right col
  { x1: 24, y1: 24, x2: 276, y2: 276 }, // 6: main diagonal
  { x1: 276, y1: 24, x2: 24, y2: 276 }, // 7: anti-diagonal
];

export default function WinningLineOverlay({ lineIndex, winner }) {
  if (lineIndex === null || lineIndex === undefined) return null;
  const coords = LINE_COORDS[lineIndex];
  if (!coords) return null;

  const isX = winner === PLAYERS.X;
  const coreColor = isX ? '#7dd3fc' : '#e879f9';
  const glowColor = isX ? 'rgba(56, 189, 248, 0.92)' : 'rgba(168, 85, 247, 0.92)';

  return (
    <svg
      viewBox="0 0 300 300"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      aria-hidden="true"
    >
      <motion.line
        x1={coords.x1}
        y1={coords.y1}
        x2={coords.x2}
        y2={coords.y2}
        stroke={glowColor}
        strokeWidth="15"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.55 }}
        transition={{
          pathLength: { duration: 0.65, delay: 0.12, ease: EASE_STROKE },
          opacity: { duration: 0.2, delay: 0.12 },
        }}
        style={{ filter: 'blur(5px)' }}
      />
      <motion.line
        x1={coords.x1}
        y1={coords.y1}
        x2={coords.x2}
        y2={coords.y2}
        stroke={coreColor}
        strokeWidth="6"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          pathLength: { duration: 0.65, delay: 0.12, ease: EASE_STROKE },
          opacity: { duration: 0.15, delay: 0.12 },
        }}
      />
    </svg>
  );
}
