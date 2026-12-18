import { GAME_MODES, PLAYERS } from '../engine/gameLogic.js';
import { DIFFICULTIES } from '../engine/aiPlayer.js';

export const STORAGE_KEYS = Object.freeze({
  STATS: 'tictactoex:stats',
  HISTORY: 'tictactoex:history',
  SETTINGS: 'tictactoex:settings',
});

export const MAX_HISTORY_ITEMS = 50;

export const DEFAULT_STATS = Object.freeze({
  xWins: 0,
  oWins: 0,
  computerWins: 0,
  draws: 0,
});

export const DEFAULT_SETTINGS = Object.freeze({
  mode: GAME_MODES.PVC,
  difficulty: DIFFICULTIES.MEDIUM,
  soundEnabled: true,
});

function getStorage(storageArg) {
  if (storageArg) return storageArg;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function readJson(key, fallback, storageArg) {
  const storage = getStorage(storageArg);
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value, storageArg) {
  const storage = getStorage(storageArg);
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-mode write failures.
  }
}

function toNonNegativeInt(val) {
  return Number.isInteger(val) && val >= 0 ? val : 0;
}

export function loadStats(storageArg) {
  const parsed = readJson(STORAGE_KEYS.STATS, null, storageArg);
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_STATS };
  }
  return {
    xWins: toNonNegativeInt(parsed.xWins),
    oWins: toNonNegativeInt(parsed.oWins),
    computerWins: toNonNegativeInt(parsed.computerWins),
    draws: toNonNegativeInt(parsed.draws),
  };
}

export function saveStats(stats, storageArg) {
  writeJson(STORAGE_KEYS.STATS, stats, storageArg);
}

export function loadHistory(storageArg) {
  const parsed = readJson(STORAGE_KEYS.HISTORY, [], storageArg);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((entry) => entry && typeof entry === 'object' && Array.isArray(entry.board))
    .slice(0, MAX_HISTORY_ITEMS);
}

export function saveHistory(history, storageArg) {
  writeJson(STORAGE_KEYS.HISTORY, history.slice(0, MAX_HISTORY_ITEMS), storageArg);
}

export function loadSettings(storageArg) {
  const parsed = readJson(STORAGE_KEYS.SETTINGS, null, storageArg);
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  const validModes = Object.values(GAME_MODES);
  const validDifficulties = Object.values(DIFFICULTIES);

  return {
    mode: validModes.includes(parsed.mode) ? parsed.mode : DEFAULT_SETTINGS.mode,
    difficulty: validDifficulties.includes(parsed.difficulty)
      ? parsed.difficulty
      : DEFAULT_SETTINGS.difficulty,
    soundEnabled:
      typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
  };
}

export function saveSettings(settings, storageArg) {
  writeJson(STORAGE_KEYS.SETTINGS, settings, storageArg);
}

/**
 * Computes updated scoreboard stats and prepends the completed round to history.
 */
export function recordRoundResult(currentStats, currentHistory, roundData) {
  const nextStats = { ...currentStats };
  const { mode, difficulty, status, winner, movesCount, board } = roundData;

  let outcomeLabel = 'Draw';
  if (status === 'win') {
    if (winner === PLAYERS.X) {
      nextStats.xWins += 1;
      outcomeLabel = 'X Won';
    } else if (mode === GAME_MODES.PVC) {
      nextStats.computerWins += 1;
      outcomeLabel = 'Computer Won';
    } else {
      nextStats.oWins += 1;
      outcomeLabel = 'O Won';
    }
  } else {
    nextStats.draws += 1;
  }

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    mode,
    difficulty: mode === GAME_MODES.PVC ? difficulty : null,
    status,
    winner: winner ?? null,
    outcomeLabel,
    movesCount,
    board: [...board],
  };

  const nextHistory = [entry, ...currentHistory].slice(0, MAX_HISTORY_ITEMS);
  return { nextStats, nextHistory, entry };
}

export function clearStoredHistory(storageArg) {
  saveHistory([], storageArg);
}
