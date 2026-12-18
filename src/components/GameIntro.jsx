import { useReducedMotion } from 'framer-motion';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

const SESSION_KEY = 'tictactoex:intro-seen';
export function shouldShowIntro() {
  try { return sessionStorage.getItem(SESSION_KEY) !== '1'; } catch { return false; }
}
export function markIntroSeen() {
  try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* session storage may be unavailable */ }
}

export default function GameIntro({ onPlay }) {
  const reduced = useReducedMotion();
  const [show, setShow] = useState(true);
  useEffect(() => {
    if (!reduced) return undefined;
    const timer = window.setTimeout(() => setShow(false), 0);
    return () => window.clearTimeout(timer);
  }, [reduced]);
  if (!show) return null;
  return <motion.div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#06070d] px-5" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <div className="pointer-events-none absolute inset-0 cyber-grid-bg opacity-60" />
    <motion.div aria-hidden className="pointer-events-none absolute h-72 w-72 rounded-full bg-sky-500/20 blur-[100px]" animate={reduced ? {} : { scale: [0.85, 1.15, 0.85], opacity: [0.35, 0.65, 0.35] }} transition={{ duration: 4, repeat: Infinity }} />
    <div className="relative flex max-w-xl flex-col items-center text-center">
      <div className="mb-8 flex items-center gap-6 font-display text-6xl font-bold">
        {['X', 'O'].map((mark, i) => <motion.span key={mark} initial={reduced ? false : { opacity: 0, y: 30, rotate: i ? 16 : -16, scale: 0.5 }} animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} transition={{ delay: i * 0.18, type: 'spring', stiffness: 180 }} className={i ? 'text-purple-300 drop-shadow-[0_0_24px_rgba(168,85,247,.8)]' : 'text-sky-300 drop-shadow-[0_0_24px_rgba(56,189,248,.8)]'}>{mark}</motion.span>)}
      </div>
      <motion.h1 initial={reduced ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="font-display text-4xl font-bold text-white sm:text-6xl">TicTacToe <span className="bg-gradient-to-r from-sky-400 to-purple-400 bg-clip-text text-transparent">X</span></motion.h1>
      <motion.p initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }} className="mt-3 text-sm tracking-[0.25em] text-slate-400 uppercase">Neon Strategy Arena</motion.p>
      <motion.button type="button" onClick={onPlay} whileHover={reduced ? {} : { scale: 1.05, y: -2 }} whileTap={reduced ? {} : { scale: 0.96 }} initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }} className="mt-10 inline-flex items-center gap-2 rounded-xl border border-sky-300/50 bg-gradient-to-r from-sky-500/30 to-purple-500/30 px-8 py-3 font-semibold text-white shadow-[0_0_30px_-6px_rgba(56,189,248,.7)]"><Sparkles size={18}/>Play Now</motion.button>
      <button type="button" onClick={onPlay} className="mt-5 text-xs text-slate-500 underline decoration-slate-700 underline-offset-4 hover:text-slate-300">Skip Intro</button>
    </div>
  </motion.div>;
}
