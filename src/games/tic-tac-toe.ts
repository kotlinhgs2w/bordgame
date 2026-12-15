export type Mark = 'X' | 'O';
export type Cell = Mark | null;
export type Board = Cell[];

export function getWinner(board: Board): Mark | 'draw' | null {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a,b,c] of lines) {
    if (board[a] && board[a] === board[b] && board[b] === board[c]) return board[a];
  }
  return board.every(Boolean) ? 'draw' : null;
}

export function getLegalMoves(board: Board): number[] {
  return board.flatMap((cell, index) => cell === null ? [index] : []);
}

function minimax(board: Board, turn: Mark, depth: number): number {
  const result = getWinner(board);
  if (result === 'O') return 10 - depth;
  if (result === 'X') return depth - 10;
  if (result === 'draw') return 0;

  const scores = getLegalMoves(board).map((move) => {
    const next = [...board];
    next[move] = turn;
    return minimax(next, turn === 'O' ? 'X' : 'O', depth + 1);
  });
  return turn === 'O' ? Math.max(...scores) : Math.min(...scores);
}

export function chooseBotMove(board: Board): number | null {
  const moves = getLegalMoves(board);
  if (!moves.length || getWinner(board)) return null;
  let bestMove = moves[0];
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const move of moves) {
    const next = [...board];
    next[move] = 'O';
    const score = minimax(next, 'X', 1);
    if (score > bestScore) { bestScore = score; bestMove = move; }
  }
  return bestMove;
}
