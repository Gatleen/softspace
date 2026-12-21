/** Board data + geometry for Snakes & Ladders (100 squares, boustrophedon). */
export const LADDERS: Record<number, number> = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
export const SNAKES: Record<number, number> = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };

/** Centre of square n (1–100) as percentages of the board (0,0 = top-left). */
export const squareXY = (n: number) => {
  const i = Math.max(1, Math.min(100, n)) - 1;
  const row = Math.floor(i / 10);              // 0 = bottom row
  const colInRow = i % 10;
  const col = row % 2 === 0 ? colInRow : 9 - colInRow;
  return { x: col * 10 + 5, y: (9 - row) * 10 + 5 };
};

/** Board cells in visual order (top-left → bottom-right). */
export const BOARD_ORDER = Array.from({ length: 100 }, (_, k) => {
  const visualRow = Math.floor(k / 10);
  const row = 9 - visualRow;
  const col = k % 10;
  return row * 10 + (row % 2 === 0 ? col : 9 - col) + 1;
});

export const jumpFrom = (n: number): { to: number; kind: "ladder" | "snake" } | null =>
  LADDERS[n] ? { to: LADDERS[n], kind: "ladder" } : SNAKES[n] ? { to: SNAKES[n], kind: "snake" } : null;
