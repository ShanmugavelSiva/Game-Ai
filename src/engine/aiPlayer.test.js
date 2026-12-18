import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, chooseComputerMove } from './aiPlayer.js';
import {
  PLAYERS,
  applyMove,
  createEmptyBoard,
  evaluateBoard,
  getAvailableMoves,
} from './gameLogic.js';

describe('aiPlayer', () => {
  it('returns null when the board is already terminal', () => {
    const won = ['X', 'X', 'X', 'O', 'O', null, null, null, null];
    expect(chooseComputerMove(won, DIFFICULTIES.HARD, PLAYERS.O)).toBeNull();
  });

  it('easy mode always returns a legal open square', () => {
    const board = ['X', null, 'O', null, 'X', null, null, null, 'O'];
    const move = chooseComputerMove(board, DIFFICULTIES.EASY, PLAYERS.O, () => 0.4);
    expect(getAvailableMoves(board)).toContain(move);
  });

  it('medium mode takes immediate winning moves and blocks immediate threats', () => {
    const winOpportunity = ['O', 'O', null, 'X', 'X', null, null, null, null];
    expect(chooseComputerMove(winOpportunity, DIFFICULTIES.MEDIUM, PLAYERS.O)).toBe(2);

    const mustBlock = ['X', 'X', null, 'O', null, null, null, null, null];
    expect(chooseComputerMove(mustBlock, DIFFICULTIES.MEDIUM, PLAYERS.O)).toBe(2);
  });

  it('hard mode (minimax) takes immediate wins and blocks threats', () => {
    const winBoard = ['O', null, 'O', 'X', 'X', null, null, null, null];
    expect(chooseComputerMove(winBoard, DIFFICULTIES.HARD, PLAYERS.O)).toBe(1);

    const threatBoard = ['X', null, null, null, 'X', null, 'O', null, null];
    expect(chooseComputerMove(threatBoard, DIFFICULTIES.HARD, PLAYERS.O)).toBe(8);
  });

  it('hard mode is unbeatable across all possible human move paths (human X vs AI O)', () => {
    let aiLosses = 0;

    function exploreAllHumanReplies(board, isHumanTurn) {
      const state = evaluateBoard(board);
      if (state.status === 'win') {
        if (state.winner === PLAYERS.X) {
          aiLosses += 1;
        }
        return;
      }
      if (state.status === 'draw') {
        return;
      }

      if (isHumanTurn) {
        for (const move of getAvailableMoves(board)) {
          exploreAllHumanReplies(applyMove(board, move, PLAYERS.X), false);
        }
      } else {
        // Test deterministic first optimal choice to cover the full game tree efficiently.
        const aiMove = chooseComputerMove(board, DIFFICULTIES.HARD, PLAYERS.O, () => 0);
        exploreAllHumanReplies(applyMove(board, aiMove, PLAYERS.O), true);
      }
    }

    exploreAllHumanReplies(createEmptyBoard(), true);
    expect(aiLosses).toBe(0);
  });
});
