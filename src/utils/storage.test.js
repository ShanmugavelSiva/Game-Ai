import { describe, expect, it } from 'vitest';
import { GAME_MODES, PLAYERS } from '../engine/gameLogic.js';
import { DIFFICULTIES } from '../engine/aiPlayer.js';
import {
  DEFAULT_SETTINGS,
  DEFAULT_STATS,
  MAX_HISTORY_ITEMS,
  STORAGE_KEYS,
  clearStoredHistory,
  loadHistory,
  loadSettings,
  loadStats,
  recordRoundResult,
  saveHistory,
  saveSettings,
  saveStats,
} from './storage.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

describe('storage utilities', () => {
  it('returns safe defaults when storage is empty or malformed', () => {
    const store = createMemoryStorage();
    expect(loadStats(store)).toEqual(DEFAULT_STATS);
    expect(loadHistory(store)).toEqual([]);
    expect(loadSettings(store)).toEqual(DEFAULT_SETTINGS);

    store.setItem(STORAGE_KEYS.STATS, '{not-valid-json');
    store.setItem(STORAGE_KEYS.HISTORY, '{"bad":true}');
    store.setItem(STORAGE_KEYS.SETTINGS, '{"mode":"unknown","soundEnabled":"yes"}');

    expect(loadStats(store)).toEqual(DEFAULT_STATS);
    expect(loadHistory(store)).toEqual([]);
    expect(loadSettings(store)).toEqual(DEFAULT_SETTINGS);
  });

  it('persists stats, history, and settings cleanly', () => {
    const store = createMemoryStorage();
    const stats = { xWins: 2, oWins: 1, computerWins: 3, draws: 4 };
    const settings = { mode: GAME_MODES.PVP, difficulty: DIFFICULTIES.HARD, soundEnabled: false };

    saveStats(stats, store);
    saveSettings(settings, store);
    expect(loadStats(store)).toEqual(stats);
    expect(loadSettings(store)).toEqual(settings);

    saveHistory([{ id: '1', board: Array(9).fill(null) }], store);
    expect(loadHistory(store)).toHaveLength(1);
    clearStoredHistory(store);
    expect(loadHistory(store)).toEqual([]);
  });

  it('increments X, O, Computer, and Draw stats properly and caps history', () => {
    let stats = { ...DEFAULT_STATS };
    let history = [];

    ({ nextStats: stats, nextHistory: history } = recordRoundResult(stats, history, {
      mode: GAME_MODES.PVC,
      difficulty: DIFFICULTIES.HARD,
      status: 'win',
      winner: PLAYERS.X,
      movesCount: 5,
      board: Array(9).fill(null),
    }));
    expect(stats.xWins).toBe(1);

    ({ nextStats: stats, nextHistory: history } = recordRoundResult(stats, history, {
      mode: GAME_MODES.PVC,
      difficulty: DIFFICULTIES.HARD,
      status: 'win',
      winner: PLAYERS.O,
      movesCount: 6,
      board: Array(9).fill(null),
    }));
    expect(stats.computerWins).toBe(1);
    expect(stats.oWins).toBe(0);

    ({ nextStats: stats, nextHistory: history } = recordRoundResult(stats, history, {
      mode: GAME_MODES.PVP,
      difficulty: DIFFICULTIES.MEDIUM,
      status: 'win',
      winner: PLAYERS.O,
      movesCount: 6,
      board: Array(9).fill(null),
    }));
    expect(stats.oWins).toBe(1);

    ({ nextStats: stats, nextHistory: history } = recordRoundResult(stats, history, {
      mode: GAME_MODES.PVP,
      difficulty: DIFFICULTIES.MEDIUM,
      status: 'draw',
      winner: null,
      movesCount: 9,
      board: Array(9).fill(null),
    }));
    expect(stats.draws).toBe(1);
    expect(history).toHaveLength(4);

    // Cap test
    for (let i = 0; i < MAX_HISTORY_ITEMS + 10; i += 1) {
      ({ nextStats: stats, nextHistory: history } = recordRoundResult(stats, history, {
        mode: GAME_MODES.PVP,
        difficulty: DIFFICULTIES.EASY,
        status: 'draw',
        winner: null,
        movesCount: 9,
        board: Array(9).fill(null),
      }));
    }
    expect(history).toHaveLength(MAX_HISTORY_ITEMS);
  });
});
