/** Player mark identifiers. */
export const PLAYERS = Object.freeze({
  X: 'X',
  O: 'O',
});

/** Supported match modes. */
export const GAME_MODES = Object.freeze({
  PVP: 'pvp',
  PVC: 'pvc',
});

/** All 8 winning 3-in-a-row cell triples on a 0..8 board. */
export const WINNING_LINES = Object.freeze([
  [0, 1, 2], // 0: top row
  [3, 4, 5], // 1: middle row
  [6, 7, 8], // 2: bottom row
  [0, 3, 6], // 3: left column
  [1, 4, 7], // 4: middle column
  [2, 5, 8], // 5: right column
  [0, 4, 8], // 6: main diagonal
  [2, 4, 6], // 7: anti-diagonal
]);

/** Creates a fresh empty 3x3 board. */
export function createEmptyBoard() {
  return Array(9).fill(null);
}

/** Returns indices of all currently unoccupied cells. */
export function getAvailableMoves(board) {
  const moves = [];
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) {
      moves.push(i);
    }
  }
  return moves;
}

/** Returns the opposing mark for a given player. */
export function getOpponent(player) {
  return player === PLAYERS.X ? PLAYERS.O : PLAYERS.X;
}

/** Determines whose turn it is based on total moves played (X always starts). */
export function getNextPlayer(moveCount) {
  return moveCount % 2 === 0 ? PLAYERS.X : PLAYERS.O;
}

/**
 * Evaluates the current board state.
 * @param {(string|null)[]} board
 * @returns {{ status: 'playing'|'win'|'draw', winner: 'X'|'O'|null, line: number[]|null, lineIndex: number|null }}
 */
export function evaluateBoard(board) {
  for (let lineIndex = 0; lineIndex < WINNING_LINES.length; lineIndex += 1) {
    const line = WINNING_LINES[lineIndex];
    const [a, b, c] = line;
    const mark = board[a];
    if (mark !== null && mark === board[b] && mark === board[c]) {
      return {
        status: 'win',
        winner: mark,
        line,
        lineIndex,
      };
    }
  }

  if (board.every((cell) => cell !== null)) {
    return {
      status: 'draw',
      winner: null,
      line: null,
      lineIndex: null,
    };
  }

  return {
    status: 'playing',
    winner: null,
    line: null,
    lineIndex: null,
  };
}

/**
 * Returns a new board with the move applied, or null if the move is invalid.
 * @param {(string|null)[]} board
 * @param {number} index
 * @param {'X'|'O'} player
 */
export function applyMove(board, index, player) {
  if (!Number.isInteger(index) || index < 0 || index > 8) {
    return null;
  }
  if (player !== PLAYERS.X && player !== PLAYERS.O) {
    return null;
  }
  if (board[index] !== null) {
    return null;
  }
  if (evaluateBoard(board).status !== 'playing') {
    return null;
  }

  const nextBoard = [...board];
  nextBoard[index] = player;
  return nextBoard;
}

/** Rebuilds a board from an ordered list of `{ index, player }` moves. */
export function reconstructBoard(moves) {
  const board = createEmptyBoard();
  for (const move of moves) {
    if (move && Number.isInteger(move.index) && move.index >= 0 && move.index <= 8) {
      board[move.index] = move.player;
    }
  }
  return board;
}
