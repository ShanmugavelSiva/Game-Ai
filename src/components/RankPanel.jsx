import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Award, ChevronDown, LockKeyhole, Star } from 'lucide-react';
import { getRankProgress, RANKS } from '../utils/rewards.js';

export default function RankPanel({ rewards, celebration }) {
  const reduced = useReducedMotion();
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const roadmapStarControls = useAnimationControls();
  const starCounterRef = useRef(null);
  const [starTarget, setStarTarget] = useState({ x: 0, y: 0 });
  const [hintSeen, setHintSeen] = useState(() => {
    try { return localStorage.getItem('tictactoex:rank-hint') === '1'; } catch { return false; }
  });
  const { rank, nextRank, progress, remaining } = getRankProgress(rewards.stars);
  const nextTarget = nextRank?.threshold ?? rank.threshold;
  const isPremiumUnlock = celebration?.rank === 'Gold' || celebration?.rank === 'Platinum';
  const unlockPalette = celebration?.rank === 'Platinum'
    ? { edge: 'border-cyan-200/60', glow: 'rgba(34, 211, 238, .7)', text: 'text-cyan-100', from: 'from-cyan-200', to: 'to-blue-500', particle: 'bg-cyan-100' }
    : { edge: 'border-amber-200/60', glow: 'rgba(250, 204, 21, .75)', text: 'text-amber-100', from: 'from-yellow-200', to: 'to-amber-600', particle: 'bg-yellow-100' };

  useLayoutEffect(() => {
    if (!celebration || !starCounterRef.current) return;
    const rect = starCounterRef.current.getBoundingClientRect();
    setStarTarget({ x: rect.left + rect.width / 2 - window.innerWidth / 2, y: rect.top + rect.height / 2 - window.innerHeight / 2 });
  }, [celebration?.id]);

  useEffect(() => {
    const pulse = () => roadmapStarControls.start({
      scale: [1, 1.08, 1],
      filter: ['drop-shadow(0 0 2px rgba(250,204,21,.35))', 'drop-shadow(0 0 9px rgba(250,204,21,.8))', 'drop-shadow(0 0 2px rgba(250,204,21,.35))'],
      transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
    });
    if (reduced) {
      roadmapStarControls.set({ scale: 1, rotate: 0, filter: 'none' });
      return undefined;
    }
    if (!celebration?.id) {
      pulse();
      return undefined;
    }
    roadmapStarControls.stop();
    roadmapStarControls.start({
      scale: [0.55, 1.55, 0.92, 1.18, 1],
      rotate: [0, -24, 28, -8, 0],
      filter: ['drop-shadow(0 0 0 rgba(250,204,21,0))', 'drop-shadow(0 0 18px rgba(250,204,21,1))', 'drop-shadow(0 0 5px rgba(250,204,21,.6))'],
      transition: { duration: 0.82, times: [0, 0.35, 0.62, 0.82, 1], ease: 'easeOut' },
    }).then(pulse);
    return () => roadmapStarControls.stop();
  }, [celebration?.id, reduced, roadmapStarControls]);

  const dismissHint = () => {
    setHintSeen(true);
    try { localStorage.setItem('tictactoex:rank-hint', '1'); } catch { /* storage may be disabled */ }
  };

  return (
    <>
      <section className="neon-panel overflow-hidden rounded-2xl border border-amber-300/15 p-4 sm:p-5" aria-label="Your rank and star progress">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-200/75">Player progression</p>
            <h2 className="mt-1 font-display text-lg font-bold text-white">Your Rank</h2>
          </div>
          <motion.div ref={starCounterRef} key={rewards.stars} initial={reduced ? false : { y: -8, scale: 0.75 }} animate={{ y: 0, scale: 1 }} className="flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1.5 font-mono text-lg font-bold tabular-nums text-amber-200">
            <Star className="h-4 w-4 fill-amber-300 text-amber-300" />{rewards.stars}
          </motion.div>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/5 bg-slate-950/35 p-3">
          <motion.div key={rank.name} initial={reduced ? false : { scale: 0.72, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }} className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/25 bg-gradient-to-br ${rank.color} text-slate-950`} style={{ boxShadow: `0 0 24px ${rank.glow}` }}>
            <Award size={28} />
          </motion.div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <h3 className="font-display text-xl font-bold">{rank.name}</h3>
              <span className="text-xs text-slate-400">{nextRank ? `${remaining} star${remaining === 1 ? '' : 's'} to ${nextRank.name}` : 'Top rank reached'}</span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-label={`Progress to ${nextRank?.name ?? 'maximum rank'}`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progress * 100)}>
              <motion.div className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-300" initial={false} animate={{ width: `${progress * 100}%` }} transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 85, damping: 19 }} />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">{rewards.stars} / {nextTarget} stars{nextRank ? ` · next: ${nextRank.name}` : ' · maximum rank'}</p>
          </div>
        </div>

        {!hintSeen && <div className="mt-3 flex items-start justify-between gap-2 rounded-lg border border-sky-400/15 bg-sky-400/[0.06] px-3 py-2 text-xs text-sky-100/80"><p>Win eligible matches to earn stars and unlock higher ranks.</p><button type="button" onClick={dismissHint} aria-label="Dismiss rank hint" className="text-sky-200/60 hover:text-white">×</button></div>}
        {nextRank && <p className="mt-3 text-xs text-slate-300">{remaining === 1 ? 'Win 1 more match' : `Win ${remaining} more matches`} to unlock <span className="font-semibold text-amber-200">{nextRank.name}</span>!</p>}

        <button type="button" aria-expanded={roadmapOpen} onClick={() => setRoadmapOpen((open) => !open)} className="mt-4 flex w-full items-center justify-between border-t border-white/10 pt-3 text-left text-xs font-semibold text-slate-300 hover:text-white">
          <span className="flex items-center gap-2"><motion.span animate={roadmapStarControls} className="inline-flex text-amber-300"><Star size={15} className="fill-current" /></motion.span>Rank roadmap</span><ChevronDown size={16} className={`transition-transform ${roadmapOpen ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence initial={false}>
          {roadmapOpen && <motion.div initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid grid-cols-2 gap-2 pt-3">
              {RANKS.map((item, index) => {
                const unlocked = rewards.stars >= item.threshold;
                const current = item.name === rank.name;
                const isNext = item.name === nextRank?.name;
                return <div key={item.name} className={`flex items-center gap-2 rounded-xl border p-2.5 ${current ? 'border-amber-300/40 bg-amber-300/[0.09]' : isNext ? 'border-sky-300/30 bg-sky-300/[0.05]' : unlocked ? 'border-white/10 bg-white/[0.03]' : 'border-slate-700/50 bg-slate-950/35 opacity-65'}`}>
                  <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${item.color} ${unlocked ? 'text-slate-950' : 'grayscale opacity-60'}`}>{unlocked ? <Award size={19}/> : <LockKeyhole size={16} className="text-slate-300"/>}</div>
                  <div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-100">{item.name}{current ? ' · Current' : isNext ? ' · Next' : ''}</p><p className="text-[10px] text-slate-400">{item.threshold} stars · {unlocked ? 'Unlocked' : 'Locked'}</p></div>
                </div>;
              })}
            </div>
          </motion.div>}
        </AnimatePresence>
      </section>

      <AnimatePresence>
        {celebration && <motion.div key={`reward-${celebration.id}`} className="pointer-events-none fixed inset-0 z-[55]" aria-live="polite">
          <motion.div initial={reduced ? false : { opacity: 0, y: 10, scale: 0.8 }} animate={{ opacity: [0, 1, 1, 0], y: [10, 0, -14, -34], scale: [0.8, 1, 1, 0.8] }} transition={{ duration: 1.45, times: [0, 0.15, 0.72, 1] }} className="absolute left-1/2 top-[43%] -translate-x-1/2 rounded-full border border-amber-300/40 bg-slate-950/90 px-4 py-2 font-mono text-sm font-bold tracking-wider text-amber-200 shadow-[0_0_24px_rgba(250,204,21,.4)]">+1 STAR</motion.div>
          <motion.div initial={reduced ? false : { x: 0, y: 28, scale: 0.45, opacity: 0 }} animate={{ x: starTarget.x, y: starTarget.y, scale: 0.55, opacity: 1 }} transition={reduced ? { duration: 0 } : { duration: 0.95, delay: 0.12, ease: [0.22, 1, 0.36, 1] }} className="fixed left-1/2 top-1/2 text-amber-300 drop-shadow-[0_0_18px_rgba(250,204,21,.95)]"><Star className="fill-current" size={34}/></motion.div>
        </motion.div>}
      </AnimatePresence>

      <AnimatePresence>
        {celebration?.rankedUp && <motion.div key={celebration.id} initial={reduced ? false : { opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 px-4" aria-live="polite">
          <motion.div initial={reduced ? false : { y: 28, scale: 0.88 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 17 }} className={`relative overflow-hidden rounded-3xl border ${unlockPalette.edge} bg-slate-950/95 px-9 py-8 text-center`} style={{ boxShadow: `0 0 85px -12px ${unlockPalette.glow}` }}>
            {!reduced && <>
              {[0, 1, 2].map((ring) => <motion.span key={`ring-${ring}`} className={`pointer-events-none absolute left-1/2 top-[42%] h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border ${unlockPalette.edge}`} initial={{ scale: 0.35, opacity: 0 }} animate={{ scale: [0.35, 2.3 + ring * 0.65], opacity: [0, 0.75, 0] }} transition={{ duration: 1.05, delay: ring * 0.12, ease: 'easeOut' }} />)}
              {Array.from({ length: isPremiumUnlock ? 20 : 12 }, (_, i) => <motion.i key={i} className={`pointer-events-none absolute left-1/2 top-[42%] h-1.5 w-1.5 rounded-full ${unlockPalette.particle}`} style={{ boxShadow: `0 0 10px ${unlockPalette.glow}` }} initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }} animate={{ x: Math.cos(i * Math.PI * 2 / (isPremiumUnlock ? 20 : 12)) * (isPremiumUnlock ? 150 : 115), y: Math.sin(i * Math.PI * 2 / (isPremiumUnlock ? 20 : 12)) * (isPremiumUnlock ? 120 : 95), opacity: [0, 1, 0], scale: [0.3, 1.3, 0] }} transition={{ duration: isPremiumUnlock ? 1.35 : 1.1, ease: 'easeOut' }} />)}
              <motion.span className={`pointer-events-none absolute left-1/2 top-[42%] h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl ${celebration.rank === 'Platinum' ? 'bg-cyan-300/25' : 'bg-amber-300/25'}`} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: [0.3, 2.1, 1.4], opacity: [0, 0.8, 0] }} transition={{ duration: 1.1 }} />
            </>}
            <motion.div key={`badge-${celebration.id}`} initial={reduced ? false : { scale: 0.35, rotate: -22, y: 16 }} animate={reduced ? { scale: 1, rotate: 0, y: 0 } : { scale: [0.35, 1.24, 0.94, 1.05, 1], rotate: [-22, 8, -3, 0], y: [16, -10, 3, 0] }} transition={reduced ? { duration: 0 } : { duration: 1.05, times: [0, 0.48, 0.72, 0.88, 1], ease: 'easeOut' }} className={`relative z-10 mx-auto mb-4 grid h-24 w-24 place-items-center rounded-3xl border border-white/30 bg-gradient-to-br ${unlockPalette.from} ${unlockPalette.to} text-slate-950`} style={{ boxShadow: `0 0 18px ${unlockPalette.glow}` }}><Award size={48}/></motion.div>
            <motion.p initial={reduced ? false : { opacity: 0, y: 16, scale: 0.75 }} animate={reduced ? { opacity: 1, y: 0, scale: 1 } : { opacity: [0, 1], y: [16, 0], scale: [0.75, 1] }} transition={{ delay: reduced ? 0 : 0.38, duration: 0.55 }} className={`relative z-10 font-mono text-xs font-bold uppercase tracking-[.3em] ${unlockPalette.text}`}>{celebration.rank} RANK UNLOCKED!</motion.p>
            <p className="relative z-10 mt-2 font-display text-2xl font-bold text-white">{celebration.rank} Rank</p><p className="relative z-10 mt-2 text-sm text-slate-300">Your next tier is within reach.</p>
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </>
  );
}
