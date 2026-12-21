/** Pure Tic-Tac-Toe logic + Lumi's brain (minimax). */
export type Cell = "X" | "O" | null;
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

export const winnerOf = (b: Cell[]): { winner: "X" | "O"; line: number[] } | null => {
  for (const l of LINES) {
    const [a, c, d] = l;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a] as "X" | "O", line: l };
  }
  return null;
};
export const isFull = (b: Cell[]) => b.every(Boolean);

const minimax = (b: Cell[], me: "X" | "O", turn: "X" | "O", depth: number): number => {
  const w = winnerOf(b);
  if (w) return w.winner === me ? 10 - depth : depth - 10;
  if (isFull(b)) return 0;
  const scores = b.map((c, i) => {
    if (c) return null;
    const next = [...b]; next[i] = turn;
    return minimax(next, me, turn === "X" ? "O" : "X", depth + 1);
  }).filter((x): x is number => x !== null);
  return turn === me ? Math.max(...scores) : Math.min(...scores);
};

export type Level = "easy" | "medium" | "hard";

/** Easy: random · Medium: wins/blocks when it can, otherwise 50/50 smart · Hard: perfect play. */
export const lumiMove = (b: Cell[], me: "X" | "O", level: Level, rand: () => number = Math.random): number => {
  const empty = b.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  const opp = me === "X" ? "O" : "X";
  const best = () => {
    let bestScore = -Infinity, bestIdx = empty[0];
    for (const i of empty) {
      const next = [...b]; next[i] = me;
      const s = minimax(next, me, opp, 1);
      if (s > bestScore) { bestScore = s; bestIdx = i; }
    }
    return bestIdx;
  };
  const finishing = (who: "X" | "O") => empty.find((i) => { const n = [...b]; n[i] = who; return winnerOf(n)?.winner === who; });
  if (level === "hard") return best();
  if (level === "medium") {
    const win = finishing(me); if (win !== undefined) return win;
    const block = finishing(opp); if (block !== undefined) return block;
    return rand() < 0.5 ? best() : empty[Math.floor(rand() * empty.length)];
  }
  return empty[Math.floor(rand() * empty.length)];
};
