import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import PixelIcon, { type PixelIconName } from "../ui/PixelIcon";
import SoftButton from "../ui/SoftButton";
import Segmented from "../ui/Segmented";
import { winnerOf, isFull, lumiMove, type Cell, type Level } from "../../lib/ticTacToe";
import { loadJSON, saveJSON } from "../../lib/arcadeStore";
import { recordGameWon } from "../../lib/achievements";
import { useMediaQuery } from "../../lib/useMediaQuery";
import "./arcade.css";

const PIECE_SETS: { id: string; label: string; x: PixelIconName; o: PixelIconName }[] = [
  { id: "sweet", label: "Strawberry vs Matcha", x: "strawberry", o: "matcha_latte" },
  { id: "pets", label: "Cat vs Bunny", x: "cat", o: "bunny" },
  { id: "sky", label: "Star vs Moon", x: "star", o: "crescent_moon" },
  { id: "bloom", label: "Tulip vs Sunflower", x: "tulip", o: "sunflower" },
];

type Mode = "lumi" | "friend";
interface Store { mode: Mode; level: Level; set: string; score: { you: number; lumi: number; draw: number; p1: number; p2: number } }
const KEY = "softspace_tictactoe_v1";
const DEFAULTS: Store = { mode: "lumi", level: "medium", set: "sweet", score: { you: 0, lumi: 0, draw: 0, p1: 0, p2: 0 } };

export default function TicTacToe() {
  const [store, setStore] = useState<Store>(() => loadJSON(KEY, DEFAULTS));
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [starter, setStarter] = useState<"X" | "O">("X");
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const small = useMediaQuery("(max-width: 420px)");
  const set = PIECE_SETS.find((s) => s.id === store.set) ?? PIECE_SETS[0];
  const result = winnerOf(board);
  const draw = !result && isFull(board);
  const over = !!result || draw;
  const vsLumi = store.mode === "lumi";

  const update = (fn: (s: Store) => Store) => setStore((prev) => { const n = fn(prev); saveJSON(KEY, n); return n; });

  /** Apply a move, then record the result if the game just ended. */
  const applyMove = (b: Cell[], i: number, who: "X" | "O") => {
    const n = [...b]; n[i] = who;
    setBoard(n);
    setTurn(who === "X" ? "O" : "X");
    const w = winnerOf(n);
    if (w || isFull(n)) {
      update((s) => {
        const sc = { ...s.score };
        if (!w) sc.draw++;
        else if (s.mode === "lumi") { if (w.winner === "X") sc.you++; else sc.lumi++; }
        else { if (w.winner === "X") sc.p1++; else sc.p2++; }
        return { ...s, score: sc };
      });
      if (vsLumi && w?.winner === "X") recordGameWon("tictactoe", { difficulty: store.level });
    }
  };

  // Lumi plays O (a short "thinking" pause, then moves)
  const thinking = vsLumi && !over && turn === "O";
  useEffect(() => {
    if (!thinking) return;
    const t = setTimeout(() => applyMove(board, lumiMove(board, "O", store.level), "O"), 520);
    return () => clearTimeout(t);
  }, [thinking, board]); // eslint-disable-line react-hooks/exhaustive-deps

  const play = (i: number) => {
    if (board[i] || over || thinking) return;
    applyMove(board, i, turn);
  };

  const newRound = (alternate = true) => {
    const next = alternate ? (starter === "X" ? "O" : "X") : "X";
    setBoard(Array(9).fill(null));
    setStarter(next);
    setTurn(next);
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const d: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 };
    if (e.key in d) { e.preventDefault(); const n = i + d[e.key]; if (n >= 0 && n < 9) cellRefs.current[n]?.focus(); }
  };

  const nameOf = (p: "X" | "O") => (vsLumi ? (p === "X" ? "You" : "Lumi") : p === "X" ? "Player 1" : "Player 2");
  const turnLabel = vsLumi && turn === "X" ? "Your turn" : `${nameOf(turn)}'s turn`;
  const status = result ? (vsLumi && result.winner === "X" ? "You win!" : `${nameOf(result.winner)} wins!`) : draw ? "It's a draw!" : thinking ? "Lumi is thinking…" : turnLabel;

  return (
    <div className="ss-ttt">
      <div className="ss-arc-controls">
        <Segmented label="Opponent" value={store.mode} onChange={(m) => { update((s) => ({ ...s, mode: m })); newRound(false); }}
          options={[{ value: "lumi", label: "vs Lumi" }, { value: "friend", label: "2 players" }]} />
        {vsLumi && (
          <Segmented label="Lumi's level" value={store.level} onChange={(l) => { update((s) => ({ ...s, level: l })); newRound(false); }}
            options={[{ value: "easy", label: "Easy" }, { value: "medium", label: "Medium" }, { value: "hard", label: "Hard" }]} />
        )}
      </div>

      <div className="ss-ttt__sets" role="radiogroup" aria-label="Pieces">
        {PIECE_SETS.map((p) => (
          <button key={p.id} role="radio" aria-checked={p.id === set.id} className="ss-ttt__set" title={p.label} aria-label={p.label}
            onClick={() => update((s) => ({ ...s, set: p.id }))}>
            <PixelIcon name={p.x} size={24} /><span aria-hidden>vs</span><PixelIcon name={p.o} size={24} />
          </button>
        ))}
      </div>

      <div className="ss-ttt__score" aria-label="Scoreboard">
        <div className={turn === "X" && !over ? "is-turn" : ""}><PixelIcon name={set.x} size={32} /><span>{nameOf("X")}</span><b>{vsLumi ? store.score.you : store.score.p1}</b></div>
        <div><PixelIcon name="heart" size={24} /><span>Draws</span><b>{store.score.draw}</b></div>
        <div className={turn === "O" && !over ? "is-turn" : ""}>{vsLumi ? <img src="/Llama1.png" alt="" width={32} height={32} /> : <PixelIcon name={set.o} size={32} />}<span>{nameOf("O")}</span><b>{vsLumi ? store.score.lumi : store.score.p2}</b></div>
      </div>

      <div className="ss-ttt__status" aria-live="polite">{status}</div>

      <div className="ss-ttt__board" role="grid" aria-label="Tic-tac-toe board">
        {board.map((c, i) => {
          const win = result?.line.includes(i);
          return (
            <button key={i} ref={(el) => { cellRefs.current[i] = el; }} role="gridcell"
              className={`ss-ttt__cell ${c ? "is-filled" : ""} ${win ? "is-win" : ""}`}
              aria-label={`Square ${i + 1}: ${c ? nameOf(c) : "empty"}`}
              onClick={() => play(i)} onKeyDown={(e) => onKey(e, i)} disabled={!!c || over}>
              {c && <PixelIcon name={c === "X" ? set.x : set.o} size={small ? 48 : 64} />}
            </button>
          );
        })}
      </div>

      <div className="ss-arc-actions">
        <SoftButton variant={over ? "matcha" : "secondary"} onClick={() => newRound()}>{over ? "Play again" : "Restart round"}</SoftButton>
        <SoftButton variant="ghost" size="sm" onClick={() => { update((s) => ({ ...s, score: DEFAULTS.score })); newRound(false); }}>Reset scores</SoftButton>
      </div>
    </div>
  );
}
