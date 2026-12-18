import { describe, expect, it } from 'vitest';
import { getRankProgress, loadRewards, REWARDS_STORAGE_KEY, rewardRound, saveRewards, shouldAwardPlayerStar } from './rewards.js';
import { evaluateBoard } from '../engine/gameLogic.js';

function memoryStorage() {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)) };
}

describe('star rewards and ranks', () => {
  it('persists star totals and awarded round IDs through storage reload', () => {
    const storage = memoryStorage();
    const start = loadRewards(storage);
    const awarded = rewardRound(start, 'round-1');
    saveRewards(awarded.rewards, storage);
    expect(storage.getItem(REWARDS_STORAGE_KEY)).toBeTruthy();
    expect(loadRewards(storage)).toEqual({ stars: 1, awardedRounds: ['round-1'] });
  });

  it('awards an eligible round exactly once', () => {
    const first = rewardRound({ stars: 2, awardedRounds: [] }, 'same-round');
    const duplicate = rewardRound(first.rewards, 'same-round');
    expect(first.awarded).toBe(true);
    expect(first.rewards.stars).toBe(3);
    expect(duplicate.awarded).toBe(false);
    expect(duplicate.rewards.stars).toBe(3);
  });

  it('awards PvC human X and either PvP winner, but never computer wins or draws', () => {
    expect(shouldAwardPlayerStar({ mode: 'pvc', status: 'win', winner: 'X' })).toBe(true);
    expect(shouldAwardPlayerStar({ mode: 'pvc', status: 'win', winner: 'O' })).toBe(false);
    expect(shouldAwardPlayerStar({ mode: 'pvc', status: 'draw', winner: null })).toBe(false);
    expect(shouldAwardPlayerStar({ mode: 'pvp', status: 'win', winner: 'X' })).toBe(true);
    expect(shouldAwardPlayerStar({ mode: 'pvp', status: 'win', winner: 'O' })).toBe(true);
    expect(shouldAwardPlayerStar({ mode: 'pvp', status: 'draw', winner: null })).toBe(false);
  });

  it('connects detected win and draw outcomes to reward eligibility', () => {
    const xWin = evaluateBoard(['X', 'X', 'X', 'O', 'O', null, null, null, null]);
    const oWin = evaluateBoard(['O', 'O', 'O', 'X', 'X', null, null, null, null]);
    const draw = evaluateBoard(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']);
    expect(shouldAwardPlayerStar({ mode: 'pvc', ...xWin })).toBe(true);
    expect(shouldAwardPlayerStar({ mode: 'pvc', ...oWin })).toBe(false);
    expect(shouldAwardPlayerStar({ mode: 'pvp', ...oWin })).toBe(true);
    expect(shouldAwardPlayerStar({ mode: 'pvp', ...draw })).toBe(false);
  });

  it('uses Bronze, Silver, Gold and Platinum thresholds with correct progress', () => {
    expect(getRankProgress(0)).toMatchObject({ rank: { name: 'Bronze' }, nextRank: { name: 'Silver' }, remaining: 5, progress: 0 });
    expect(getRankProgress(4)).toMatchObject({ rank: { name: 'Bronze' }, remaining: 1, progress: 0.8 });
    expect(getRankProgress(5)).toMatchObject({ rank: { name: 'Silver' }, nextRank: { name: 'Gold' }, remaining: 7, progress: 0 });
    expect(getRankProgress(12)).toMatchObject({ rank: { name: 'Gold' }, nextRank: { name: 'Platinum' }, remaining: 10, progress: 0 });
    expect(getRankProgress(22)).toMatchObject({ rank: { name: 'Platinum' }, nextRank: null, remaining: 0, progress: 1 });
    expect(rewardRound({ stars: 4, awardedRounds: [] }, 'rank-up').rankedUp).toBe(true);
  });

  it('detects the Gold unlock event at 12 stars only', () => {
    const unlock = rewardRound({ stars: 11, awardedRounds: [] }, 'gold-unlock');
    expect(unlock.awarded).toBe(true);
    expect(unlock.rankedUp).toBe(true);
    expect(getRankProgress(unlock.rewards.stars).rank.name).toBe('Gold');
    expect(rewardRound({ stars: 10, awardedRounds: [] }, 'not-gold-yet').rankedUp).toBe(false);
  });

  it('detects the Platinum unlock event at 22 stars only', () => {
    const unlock = rewardRound({ stars: 21, awardedRounds: [] }, 'platinum-unlock');
    expect(unlock.awarded).toBe(true);
    expect(unlock.rankedUp).toBe(true);
    expect(getRankProgress(unlock.rewards.stars).rank.name).toBe('Platinum');
    expect(rewardRound({ stars: 20, awardedRounds: [] }, 'not-platinum-yet').rankedUp).toBe(false);
  });

  it('keeps awarding stars at Platinum without generating another rank unlock event', () => {
    const first = rewardRound({ stars: 22, awardedRounds: [] }, 'platinum-win-1');
    const second = rewardRound(first.rewards, 'platinum-win-2');
    expect(first.awarded).toBe(true);
    expect(second.awarded).toBe(true);
    expect(second.rewards.stars).toBe(24);
    expect(first.rankedUp).toBe(false);
    expect(second.rankedUp).toBe(false);
    expect(getRankProgress(second.rewards.stars).rank.name).toBe('Platinum');
  });
});
