import { describe, expect, it } from 'vitest';
import { chooseBotMove, getLegalMoves, getWinner, type Board } from './tic-tac-toe';

describe('tic-tac-toe rules', () => {
  it('detects a row winner', () => {
    expect(getWinner(['X','X','X','O',null,'O',null,null,null])).toBe('X');
  });
  it('detects a draw', () => {
    const board: Board = ['X','O','X','X','O','O','O','X','X'];
    expect(getWinner(board)).toBe('draw');
  });
  it('returns only empty cells as legal moves', () => {
    expect(getLegalMoves(['X',null,'O',null,'X',null,'O',null,'X'])).toEqual([1,3,5,7]);
  });
  it('bot takes a winning move', () => {
    expect(chooseBotMove(['O','O',null,'X','X',null,null,null,null])).toBe(2);
  });
  it('bot blocks an immediate loss', () => {
    expect(chooseBotMove(['X','X',null,'O',null,null,null,null,null])).toBe(2);
  });
});
