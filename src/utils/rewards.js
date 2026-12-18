export const REWARDS_STORAGE_KEY = 'tictactoex:rewards';
export const RANKS = [
  { name: 'Bronze', threshold: 0, color: 'from-amber-700 to-orange-400', glow: 'rgba(251, 146, 60, 0.5)' },
  { name: 'Silver', threshold: 5, color: 'from-slate-300 to-slate-100', glow: 'rgba(203, 213, 225, 0.55)' },
  { name: 'Gold', threshold: 12, color: 'from-yellow-500 to-amber-200', glow: 'rgba(250, 204, 21, 0.58)' },
  { name: 'Platinum', threshold: 22, color: 'from-cyan-300 to-blue-100', glow: 'rgba(103, 232, 249, 0.6)' },
];
export const DEFAULT_REWARDS = { stars: 0, awardedRounds: [] };
export function shouldAwardPlayerStar({ mode, status, winner }) {
  return status === 'win' && (mode === 'pvp' || winner === 'X');
}

export function loadRewards(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  try {
    const data = JSON.parse(storage?.getItem(REWARDS_STORAGE_KEY) || 'null');
    return {
      stars: Number.isInteger(data?.stars) && data.stars >= 0 ? data.stars : 0,
      awardedRounds: Array.isArray(data?.awardedRounds) ? data.awardedRounds.filter((id) => typeof id === 'string').slice(-500) : [],
    };
  } catch { return { ...DEFAULT_REWARDS, awardedRounds: [] }; }
}
export function saveRewards(rewards, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  try { storage?.setItem(REWARDS_STORAGE_KEY, JSON.stringify(rewards)); } catch { /* storage can be unavailable */ }
}
export function getRankProgress(stars) {
  let index = 0;
  for (let i = 1; i < RANKS.length; i += 1) if (stars >= RANKS[i].threshold) index = i;
  const rank = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  return { rank, nextRank: next, progress: next ? (stars - rank.threshold) / (next.threshold - rank.threshold) : 1, remaining: next ? next.threshold - stars : 0 };
}
export function rewardRound(rewards, roundId) {
  if (rewards.awardedRounds.includes(roundId)) return { rewards, awarded: false };
  const next = { stars: rewards.stars + 1, awardedRounds: [...rewards.awardedRounds, roundId].slice(-500) };
  return { rewards: next, awarded: true, rankedUp: getRankProgress(next.stars).rank.name !== getRankProgress(rewards.stars).rank.name };
}
