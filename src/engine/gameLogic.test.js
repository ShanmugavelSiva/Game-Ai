import { describe, expect, it } from 'vitest';
import {
  PLAYERS,
  WINNING_LINES,
  applyMove,
  createEmptyBoard,
  evaluateBoard,
  getAvailableMoves,
  getNextPlayer,
  getOpponent,
  reconstructBoard,
} from './gameLogic.js';

describe('gameLogic', () => {
  it('creates an empty 9-cell board', () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(9);
    expect(board.every((c) => c === null)).toBe(true);
    expect(getAvailableMoves(board)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('alternates turns and computes opponents', () => {
    expect(getNextPlayer(0)).toBe(PLAYERS.X);
    expect(getNextPlayer(1)).toBe(PLAYERS.O);
    expect(getNextPlayer(4)).toBe(PLAYERS.X);
    expect(getOpponent(PLAYERS.X)).toBe(PLAYERS.O);
    expect(getOpponent(PLAYERS.O)).toBe(PLAYERS.X);
  });

  it('detects all 8 winning lines for both X and O', () => {
    for (const player of [PLAYERS.X, PLAYERS.O]) {
      WINNING_LINES.forEach((line, expectedIndex) => {
        const board = createEmptyBoard();
        for (const cell of line) {
          board[cell] = player;
        }
        const result = evaluateBoard(board);
        expect(result).toEqual({
          status: 'win',
          winner: player,
          line,
          lineIndex: expectedIndex,
        });
      });
    }
  });

  it('detects a draw when the board is full with no winner', () => {
    const drawBoard = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(evaluateBoard(drawBoard)).toEqual({
      status: 'draw',
      winner: null,
      line: null,
      lineIndex: null,
    });
  });

  it('rejects out-of-bounds, occupied, invalid-player, and post-game moves', () => {
    const empty = createEmptyBoard();
    expect(applyMove(empty, -1, PLAYERS.X)).toBeNull();
    expect(applyMove(empty, 9, PLAYERS.X)).toBeNull();
    expect(applyMove(empty, 0, 'Z')).toBeNull();

    const afterOne = applyMove(empty, 4, PLAYERS.X);
    expect(afterOne[4]).toBe(PLAYERS.X);
    expect(applyMove(afterOne, 4, PLAYERS.O)).toBeNull();

    const wonBoard = ['X', 'X', 'X', 'O', 'O', null, null, null, null];
    expect(applyMove(wonBoard, 5, PLAYERS.O)).toBeNull();
  });

  it('reconstructs boards accurately from move history', () => {
    const board = reconstructBoard([
      { index: 4, player: 'X' },
      { index: 0, player: 'O' },
      { index: 8, player: 'X' },
    ]);
    expect(board[4]).toBe('X');
    expect(board[0]).toBe('O');
    expect(board[8]).toBe('X');
    expect(getAvailableMoves(board)).toEqual([1, 2, 3, 5, 6, 7]);
  });
});
