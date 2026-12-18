import { motion, useReducedMotion } from 'framer-motion';
import { PLAYERS } from '../engine/gameLogic.js';
import { EASE_OUT_EXPO } from '../utils/motionPresets.js';

const PARTICLE_COUNT = 28;

const PARTICLES = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
  const angle = (i / PARTICLE_COUNT) * Math.PI * 2 + (i % 2 === 0 ? 0.14 : -0.1);
  const distance = 115 + (i % 4) * 32;
  return {
    id: i,
    tx: Math.round(Math.cos(angle) * distance),
    ty: Math.round(Math.sin(angle) * distance - 18),
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + (i % 5) * 45),
    size: i % 3 === 0 ? 11 : 8,
    delay: 0.08 + (i % 6) * 0.025,
    isDiamond: i % 2 === 0,
  };
});

/**
 * Lightweight, non-blocking neon confetti burst over the board on victory.
 */
export default function WinCelebration({ winner, isDraw = false }) {
  const prefersReducedMotion = useReducedMotion();
  if ((!winner && !isDraw) || prefersReducedMotion) return null;

  const palette =
    isDraw
      ? ['#a5b4fc', '#818cf8', '#67e8f9', '#c4b5fd']
      : winner === PLAYERS.X
      ? ['#7dd3fc', '#38bdf8', '#3b82f6', '#c084fc']
      : ['#e879f9', '#a855f7', '#7c3aed', '#38bdf8'];
  const particles = isDraw ? PARTICLES.slice(0, 12) : PARTICLES;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 overflow-visible"
      aria-hidden="true"
    >
      <div className="relative flex h-full w-full items-center justify-center">
        {/* Expanding neon shockwave rings */}
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: isDraw ? 1.35 : 1.7, opacity: isDraw ? [0, 0.45, 0] : [0, 0.75, 0] }}
          transition={{ duration: isDraw ? 0.8 : 0.95, delay: 0.08, ease: EASE_OUT_EXPO }}
          className={`absolute h-44 w-44 rounded-full border-2 ${
            isDraw ? 'border-indigo-300/55' : winner === PLAYERS.X ? 'border-sky-400/70' : 'border-purple-400/70'
          }`}
        />

        {particles.map((p, idx) => {
          const color = palette[idx % palette.length];
          return (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, scale: 0.25, opacity: 0, rotate: 0 }}
              animate={{
                x: p.tx,
                y: p.ty,
                scale: [0.4, 1.25, 0.75],
                opacity: [0, 1, 1, 0],
                rotate: p.rotate,
              }}
              transition={{
                duration: isDraw ? 0.9 : 1.2,
                delay: p.delay,
                ease: EASE_OUT_EXPO,
              }}
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: color,
                boxShadow: `0 0 14px ${color}`,
                borderRadius: p.isDiamond ? '2px' : '9999px',
              }}
              className="absolute block"
            />
          );
        })}
      </div>
    </div>
  );
}
