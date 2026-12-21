import { useCallback, useEffect, useRef, useState } from "react";
import PixelIcon, { type PixelIconName } from "../ui/PixelIcon";
import SoftButton from "../ui/SoftButton";
import { LADDERS, SNAKES, BOARD_ORDER, squareXY, jumpFrom } from "../../lib/snakesLadders";
import { loadJSON, saveJSON } from "../../lib/arcadeStore";
import { recordGameWon } from "../../lib/achievements";
import { useMediaQuery, usePrefersReducedMotion } from "../../lib/useMediaQuery";
import "./arcade.css";

const TOKENS: { icon: PixelIconName; name: string; color: string }[] = [
  { icon: "cat", name: "Kitty", color: "var(--ss-yellow)" },
  { icon: "bunny", name: "Bunny", color: "var(--ss-pink)" },
  { icon: "duck", name: "Ducky", color: "var(--ss-blue)" },
  { icon: "hamster", name: "Hammy", color: "var(--ss-lavender)" },
];
const CELL_TINTS = ["var(--ss-paper)", "var(--ss-pink-50)", "var(--ss-paper)", "var(--ss-matcha-50)", "var(--ss-paper)", "var(--ss-yellow-50)", "var(--ss-paper)", "var(--ss-blue-50)", "var(--ss-paper)", "var(--ss-lavender-50)"];
const SNAKE_COLORS = [["#A8D5A2", "#55894D"], ["#D8C7F7", "#8B70C4"], ["#F8C8DC", "#C4708F"], ["#F6D365", "#B4842A"], ["#B8DFF7", "#5A98C4"]];

interface Player { token: number; cpu: boolean; pos: number }
interface Saved { players: Player[]; turn: number; winner: number | null; log: string[] }
interface Store { setup: { count: number; cpu: boolean[] }; stats: { played: number; youWon: number }; game: Saved | null }
const KEY = "softspace_snakes_ladders_v1";
const DEFAULTS: Store = { setup: { count: 2, cpu: [false, true, true, true] }, stats: { played: 0, youWon: 0 }, game: null };

const Die = ({ value, rolling }: { value: number; rolling: boolean }) => {
  const pips: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  return (
    <div className={`ss-die ${rolling ? "is-rolling" : ""}`} aria-hidden>
      {Array.from({ length: 9 }, (_, i) => <span key={i} className={pips[value]?.includes(i) ? "on" : ""} />)}
    </div>
  );
};

/** SVG ladder between two squares. */
const LadderSvg = ({ from, to }: { from: number; to: number }) => {
  const a = squareXY(from), b = squareXY(to);
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 2.2, ny = (dx / len) * 2.2;
  const rungs = Math.max(2, Math.floor(len / 4));
  return (
    <g>
      {[1, -1].map((s) => (
        <line key={s} x1={a.x + nx * s} y1={a.y + ny * s} x2={b.x + nx * s} y2={b.y + ny * s} stroke="#3B2A20" strokeWidth="1.9" strokeLinecap="round" />
      ))}
      {[1, -1].map((s) => (
        <line key={`i${s}`} x1={a.x + nx * s} y1={a.y + ny * s} x2={b.x + nx * s} y2={b.y + ny * s} stroke="#E4B97E" strokeWidth="1.1" strokeLinecap="round" />
      ))}
      {Array.from({ length: rungs }, (_, k) => {
        const t = (k + 0.5) / rungs;
        const cx = a.x + dx * t, cy = a.y + dy * t;
        return <line key={k} x1={cx - nx} y1={cy - ny} x2={cx + nx} y2={cy + ny} stroke="#956543" strokeWidth="1" />;
      })}
    </g>
  );
};

/** SVG wiggly snake from head (higher square) to tail. */
const SnakeSvg = ({ from, to, idx }: { from: number; to: number; idx: number }) => {
  const a = squareXY(from), b = squareXY(to);
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const waves = Math.max(1, Math.round(len / 18));
  const pts = Array.from({ length: 25 }, (_, k) => {
    const t = k / 24;
    const w = Math.sin(t * Math.PI * 2 * waves) * 2.6 * (1 - t * 0.4);
    return `${(a.x + dx * t + nx * w).toFixed(2)},${(a.y + dy * t + ny * w).toFixed(2)}`;
  });
  const [body, dark] = SNAKE_COLORS[idx % SNAKE_COLORS.length];
  const d = `M ${pts.join(" L ")}`;
  return (
    <g>
      <path d={d} fill="none" stroke="#3B2A20" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={body} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={dark} strokeWidth="0.7" strokeDasharray="0.8 2.2" strokeLinecap="round" />
      <circle cx={a.x} cy={a.y} r="2.9" fill={body} stroke="#3B2A20" strokeWidth="0.8" />
      <circle cx={a.x - 1} cy={a.y - 0.5} r="0.55" fill="#3B2A20" />
      <circle cx={a.x + 1} cy={a.y - 0.5} r="0.55" fill="#3B2A20" />
      <circle cx={a.x - 1.6} cy={a.y + 0.9} r="0.45" fill="#F59AB6" />
      <circle cx={a.x + 1.6} cy={a.y + 0.9} r="0.45" fill="#F59AB6" />
    </g>
  );
};

export default function SnakesLadders() {
  const [store, setStore] = useState<Store>(() => loadJSON(KEY, DEFAULTS));
  const [game, setGame] = useState<Saved | null>(store.game);
  const [rolling, setRolling] = useState(false);
  const [busy, setBusy] = useState(false);
  const [die, setDie] = useState(1);
  const reduced = usePrefersReducedMotion();
  const narrow = useMediaQuery("(max-width: 560px)");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const persist = useCallback((g: Saved | null, statsFn?: (s: Store["stats"]) => Store["stats"]) => {
    setStore((prev) => { const n = { ...prev, game: g, stats: statsFn ? statsFn(prev.stats) : prev.stats }; saveJSON(KEY, n); return n; });
  }, []);

  const start = () => {
    const { count, cpu } = store.setup;
    const players = Array.from({ length: count }, (_, i) => ({ token: i, cpu: i === 0 ? false : cpu[i], pos: 0 }));
    const g: Saved = { players, turn: 0, winner: null, log: ["Everyone starts off the board. First to square 100 wins!"] };
    setGame(g);
    persist(g, (s) => ({ ...s, played: s.played + 1 }));
  };

  const setPos = (g: Saved, p: number, pos: number): Saved => ({ ...g, players: g.players.map((pl, i) => (i === p ? { ...pl, pos } : pl)) });

  const takeTurn = useCallback(async () => {
    if (!game || busy || game.winner !== null) return;
    const wait = (ms: number) => new Promise<void>((r) => timers.current.push(window.setTimeout(r, reduced ? Math.min(ms, 30) : ms)));
    setBusy(true);
    setRolling(true);
    let face = 1;
    for (let k = 0; k < (reduced ? 1 : 8); k++) { face = 1 + Math.floor(Math.random() * 6); setDie(face); await wait(70); }
    setRolling(false);
    const p = game.turn;
    const me = game.players[p];
    const t = TOKENS[me.token];
    let g = game;
    const log = (msg: string) => { g = { ...g, log: [msg, ...g.log].slice(0, 6) }; setGame(g); };

    if (me.pos + face > 100) {
      log(`${t.name} rolled ${face}, but needs exactly ${100 - me.pos} to finish.`);
    } else {
      for (let s = 1; s <= face; s++) { g = setPos(g, p, me.pos + s); setGame(g); await wait(190); }
      let pos = me.pos + face;
      log(`${t.name} rolled ${face} and hopped to ${pos}.`);
      const j = jumpFrom(pos);
      if (j) {
        await wait(260);
        pos = j.to;
        g = setPos(g, p, pos); setGame(g);
        log(j.kind === "ladder" ? `Yay! ${t.name} climbed a ladder up to ${pos}!` : `Oh no! A snake slid ${t.name} down to ${pos}.`);
        await wait(650);
      }
      if (pos === 100) {
        g = { ...g, winner: p };
        log(`${t.name} reached 100 and wins!`);
        const humanWon = !me.cpu && p === 0;
        persist(g, (st) => ({ ...st, youWon: st.youWon + (humanWon ? 1 : 0) }));
        if (!me.cpu) recordGameWon("snakes-ladders");
        setBusy(false);
        return;
      }
    }
    const again = face === 6 && me.pos + face <= 100;
    if (again) log(`A six! ${t.name} rolls again.`);
    g = { ...g, turn: again ? p : (p + 1) % g.players.length };
    setGame(g);
    persist(g);
    setBusy(false);
  }, [game, busy, reduced, persist]);

  // Lumi plays the CPU tokens automatically
  useEffect(() => {
    if (!game || busy || game.winner !== null || !game.players[game.turn].cpu) return;
    const id = window.setTimeout(() => { takeTurn(); }, reduced ? 50 : 750);
    return () => clearTimeout(id);
  }, [game, busy, takeTurn, reduced]);

  // ── setup ──────────────────────────────────────────────────────────────
  if (!game) {
    const { count, cpu } = store.setup;
    const setSetup = (s: Store["setup"]) => setStore((prev) => { const n = { ...prev, setup: s }; saveJSON(KEY, n); return n; });
    return (
      <div className="ss-snl-setup">
        <div className="ss-label">Players</div>
        <div className="ss-snl-players">
          {TOKENS.map((t, i) => {
            const active = i < count;
            return (
              <div key={t.name} className={`ss-snl-player ${active ? "" : "is-off"}`} style={{ ["--tok" as string]: t.color }}>
                <PixelIcon name={t.icon} size={48} />
                <b>{t.name}</b>
                {i === 0 ? <span className="ss-chip">You</span> : active ? (
                  <button className="ss-chip ss-chip--btn" onClick={() => { const c = [...cpu]; c[i] = !c[i]; setSetup({ count, cpu: c }); }}
                    aria-label={`${t.name} is ${cpu[i] ? "played by Lumi" : "a person"}. Click to switch.`}>
                    {cpu[i] ? "Lumi plays" : "Friend plays"}
                  </button>
                ) : <span className="ss-chip">Not playing</span>}
              </div>
            );
          })}
        </div>
        <div className="ss-arc-controls" style={{ marginTop: 14 }}>
          <SoftButton variant="secondary" size="sm" disabled={count <= 2} onClick={() => setSetup({ count: count - 1, cpu })}>− Player</SoftButton>
          <span className="ss-snl-count">{count} players</span>
          <SoftButton variant="secondary" size="sm" disabled={count >= 4} onClick={() => setSetup({ count: count + 1, cpu })}>+ Player</SoftButton>
        </div>
        <ul className="ss-snl-rules">
          <li><PixelIcon name="ladder" size={24} /> Land on a ladder's foot to climb up</li>
          <li><PixelIcon name="snake" size={24} /> Land on a snake's head to slide down</li>
          <li><PixelIcon name="ui_dice" size={24} /> Roll a 6 to go again · finish on exactly 100</li>
        </ul>
        <div className="ss-arc-actions">
          <SoftButton size="lg" icon="ui_dice" onClick={start}>Start game</SoftButton>
        </div>
        <div className="ss-mm-stats"><span><PixelIcon name="ui_games" size={24} /> {store.stats.played} played</span><span><PixelIcon name="ui_trophy" size={24} /> {store.stats.youWon} won by you</span></div>
      </div>
    );
  }

  // ── board ──────────────────────────────────────────────────────────────
  const cur = game.players[game.turn];
  const curT = TOKENS[cur.token];
  const winnerT = game.winner !== null ? TOKENS[game.players[game.winner].token] : null;

  return (
    <div className="ss-snl">
      <div className="ss-snl__board-wrap">
        <div className="ss-snl__board" role="img" aria-label={`Snakes and ladders board. ${game.players.map((p) => `${TOKENS[p.token].name} on ${p.pos || "start"}`).join(", ")}.`}>
          {BOARD_ORDER.map((n, k) => (
            <div key={n} className="ss-snl__cell" style={{ background: CELL_TINTS[(Math.floor(k / 10) + k) % CELL_TINTS.length] }}>
              <span>{n}</span>
              {n === 100 && <PixelIcon name="flag" size={24} className="ss-snl__goal" />}
            </div>
          ))}
          <svg className="ss-snl__svg" viewBox="0 0 100 100" aria-hidden>
            {Object.entries(LADDERS).map(([f, t]) => <LadderSvg key={`l${f}`} from={+f} to={t} />)}
            {Object.entries(SNAKES).map(([f, t], i) => <SnakeSvg key={`s${f}`} from={+f} to={t} idx={i} />)}
          </svg>
          {game.players.map((p, i) => {
            if (p.pos === 0) return null; // waiting at the start mat (shown in the side panel)
            const at = squareXY(p.pos);
            const same = game.players.filter((q, j) => q.pos === p.pos && j < i).length;
            return (
              <span key={i} className={`ss-snl__token ${game.turn === i && game.winner === null ? "is-turn" : ""}`}
                style={{ left: `${at.x + same * 2.2}%`, top: `${at.y - same * 2.2}%`, ["--tok" as string]: TOKENS[p.token].color }}>
                <PixelIcon name={TOKENS[p.token].icon} size={narrow ? 24 : 32} />
              </span>
            );
          })}
        </div>
      </div>

      <aside className="ss-snl__side">
        {winnerT ? (
          <div className="ss-snl__win">
            <PixelIcon name={winnerT.icon} size={64} />
            <h3>{winnerT.name} wins!</h3>
            <SoftButton variant="matcha" onClick={start}>Play again</SoftButton>
          </div>
        ) : (
          <div className="ss-snl__turn" style={{ ["--tok" as string]: curT.color }}>
            <div className="ss-snl__who"><PixelIcon name={curT.icon} size={32} /> {curT.name}'s turn {cur.cpu && <small>(Lumi)</small>}</div>
            <Die value={die} rolling={rolling} />
            <SoftButton size="lg" icon="ui_dice" onClick={takeTurn} disabled={busy || cur.cpu}>{cur.cpu ? "Lumi is rolling…" : "Roll"}</SoftButton>
          </div>
        )}
        <ol className="ss-snl__players">
          {game.players.map((p, i) => (
            <li key={i} className={game.turn === i ? "is-turn" : ""}>
              <PixelIcon name={TOKENS[p.token].icon} size={24} /> {TOKENS[p.token].name}{p.cpu ? " (Lumi)" : i === 0 ? " (You)" : ""}<b>{p.pos || "Start"}</b>
            </li>
          ))}
        </ol>
        <ul className="ss-snl__log" aria-live="polite">
          {game.log.map((l, i) => <li key={`${i}-${l}`} style={{ opacity: 1 - i * 0.14 }}>{l}</li>)}
        </ul>
        <SoftButton variant="ghost" size="sm" onClick={() => { setGame(null); persist(null); }}>End game</SoftButton>
      </aside>
    </div>
  );
}
