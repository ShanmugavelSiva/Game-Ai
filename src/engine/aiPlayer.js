import {
  PLAYERS,
  applyMove,
  evaluateBoard,
  getAvailableMoves,
  getOpponent,
} from './gameLogic.js';

/** Computer opponent difficulty presets. */
export const DIFFICULTIES = Object.freeze({
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
});

const CORNER_INDICES = [0, 2, 6, 8];
const EDGE_INDICES = [1, 3, 5, 7];

function pickRandom(items, rng) {
  if (items.length === 0) return null;
  const idx = Math.floor(rng() * items.length);
  return items[Math.min(idx, items.length - 1)];
}

/** Finds a single move that immediately wins for `player`, or null. */
export function findImmediateWinningMove(board, player) {
  const available = getAvailableMoves(board);
  for (const index of available) {
    const next = applyMove(board, index, player);
    if (next && evaluateBoard(next).winner === player) {
      return index;
    }
  }
  return null;
}

function chooseEasyMove(available, rng) {
  return pickRandom(available, rng);
}

function chooseMediumMove(board, available, aiPlayer, rng) {
  const winMove = findImmediateWinningMove(board, aiPlayer);
  if (winMove !== null) return winMove;

  const blockMove = findImmediateWinningMove(board, getOpponent(aiPlayer));
  if (blockMove !== null) return blockMove;

  // Mix positional play with occasional imperfections so medium remains beatable.
  if (rng() < 0.65) {
    if (board[4] === null) return 4;

    const openCorners = CORNER_INDICES.filter((idx) => board[idx] === null);
    if (openCorners.length > 0) {
      return pickRandom(openCorners, rng);
    }

    const openEdges = EDGE_INDICES.filter((idx) => board[idx] === null);
    if (openEdges.length > 0) {
      return pickRandom(openEdges, rng);
    }
  }

  return pickRandom(available, rng);
}

function minimax(board, depth, isMaximizing, alpha, beta, aiPlayer, humanPlayer) {
  const evaluation = evaluateBoard(board);
  if (evaluation.status === 'win') {
    return evaluation.winner === aiPlayer ? 10 - depth : depth - 10;
  }
  if (evaluation.status === 'draw') {
    return 0;
  }

  const available = getAvailableMoves(board);

  if (isMaximizing) {
    let best = -Infinity;
    for (const index of available) {
      const next = applyMove(board, index, aiPlayer);
      const score = minimax(next, depth + 1, false, alpha, beta, aiPlayer, humanPlayer);
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }

  let best = Infinity;
  for (const index of available) {
    const next = applyMove(board, index, humanPlayer);
    const score = minimax(next, depth + 1, true, alpha, beta, aiPlayer, humanPlayer);
    best = Math.min(best, score);
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

function chooseHardMove(board, available, aiPlayer, rng) {
  if (available.length === 9) {
    return pickRandom([4, ...CORNER_INDICES], rng);
  }

  const humanPlayer = getOpponent(aiPlayer);
  let bestScore = -Infinity;
  let bestMoves = [];

  for (const index of available) {
    const next = applyMove(board, index, aiPlayer);
    const score = minimax(next, 1, false, -Infinity, Infinity, aiPlayer, humanPlayer);

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [index];
    } else if (score === bestScore) {
      bestMoves.push(index);
    }
  }

  return pickRandom(bestMoves, rng);
}

/**
 * Selects the computer's next cell index using the requested difficulty strategy.
 * Returns null if the game is already over or no legal moves exist.
 */
export function chooseComputerMove(
  board,
  difficulty = DIFFICULTIES.MEDIUM,
  aiPlayer = PLAYERS.O,
  rng = Math.random
) {
  if (evaluateBoard(board).status !== 'playing') {
    return null;
  }

  const available = getAvailableMoves(board);
  if (available.length === 0) {
    return null;
  }

  switch (difficulty) {
    case DIFFICULTIES.EASY:
      return chooseEasyMove(available, rng);
    case DIFFICULTIES.HARD:
      return chooseHardMove(board, available, aiPlayer, rng);
    case DIFFICULTIES.MEDIUM:
    default:
      return chooseMediumMove(board, available, aiPlayer, rng);
  }
}
