// Shared puzzle solvability utilities (exported for both UI & automated verification)

export const PUZZLE_SIZE = 4;
export const TOTAL_TILES = PUZZLE_SIZE * PUZZLE_SIZE; // 16
export const EMPTY_TILE = TOTAL_TILES - 1; // 15

export function isSolvedBoard(board) {
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== i) return false;
  }
  return true;
}

export function countInversions(board) {
  let inv = 0;
  for (let i = 0; i < board.length; i++) {
    if (board[i] === EMPTY_TILE) continue;
    for (let j = i + 1; j < board.length; j++) {
      if (board[j] === EMPTY_TILE) continue;
      if (board[i] > board[j]) inv++;
    }
  }
  return inv;
}

/**
 * For a 4x4 sliding puzzle (even width):
 * Solvable iff:
 * - blank row from bottom (1..4) is odd AND inversions is even, OR
 * - blank row from bottom (1..4) is even AND inversions is odd.
 */
export function isSolvable4x4(board) {
  if (!Array.isArray(board) || board.length !== TOTAL_TILES) return false;
  const blankIdx = board.indexOf(EMPTY_TILE);
  if (blankIdx === -1) return false;
  const blankRowFromTop = Math.floor(blankIdx / PUZZLE_SIZE);
  const blankRowFromBottom = PUZZLE_SIZE - blankRowFromTop;
  const inversions = countInversions(board);

  return blankRowFromBottom % 2 === 1 ? inversions % 2 === 0 : inversions % 2 === 1;
}

export function createSolvable4x4Board() {
  const board = Array.from({ length: TOTAL_TILES }, (_, i) => i);
  // Fisher-Yates shuffle
  for (let i = board.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [board[i], board[j]] = [board[j], board[i]];
  }
  // If unsolvable, swap two non-empty tiles (flips inversion parity by 1)
  if (!isSolvable4x4(board)) {
    const a = board[0] === EMPTY_TILE ? 1 : 0;
    const b = board[2] === EMPTY_TILE ? 3 : 2;
    [board[a], board[b]] = [board[b], board[a]];
  }
  // Never return an already-solved board
  if (isSolvedBoard(board)) {
    return createSolvable4x4Board();
  }
  return board;
}
