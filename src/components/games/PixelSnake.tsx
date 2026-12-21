import { useCallback, useEffect, useRef, useState } from "react";
import PixelIcon, { type PixelIconName } from "../ui/PixelIcon";
import SoftButton from "../ui/SoftButton";
import Segmented from "../ui/Segmented";
import { DPad } from "./TouchPad";
import { loadSprites, drawIcon } from "../../lib/spriteSheet";
import { loadJSON, saveJSON } from "../../lib/arcadeStore";
import { recordGameWon } from "../../lib/achievements";
import "./arcade.css";

const N = 18;          // grid cells per side
const C = 32;          // px per cell (logical canvas = 576×576)
const SPEEDS = { chill: 150, normal: 105, zoomy: 70 } as const;
type Speed = keyof typeof SPEEDS;
const FOODS: PixelIconName[] = ["apple", "strawberry", "cookie", "cupcake", "donut", "macaron", "dango", "ice_cream"];
type Pt = { x: number; y: number };
type Dir = "up" | "down" | "left" | "right";
const VEC: Record<Dir, Pt> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPP: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };

interface Store { speed: Speed; walls: boolean; best: Record<string, number> }
const KEY = "softspace_snake_v1";
const DEFAULTS: Store = { speed: "normal", walls: true, best: {} };

type Phase = "ready" | "playing" | "paused" | "over";

export default function PixelSnake() {
  const [store, setStore] = useState<Store>(() => loadJSON(KEY, DEFAULTS));
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLImageElement | null>(null);
  const st = useRef({ snake: [] as Pt[], dir: "right" as Dir, queue: [] as Dir[], food: { x: 0, y: 0 } as Pt, foodIcon: "apple" as PixelIconName, grow: 0, acc: 0, last: 0, score: 0, ate: 0 });
  const bestKey = `${store.speed}:${store.walls ? "walls" : "wrap"}`;
  const best = store.best[bestKey] ?? 0;

  const placeFood = () => {
    const s = st.current;
    let p: Pt;
    do { p = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; } while (s.snake.some((q) => q.x === p.x && q.y === p.y));
    s.food = p;
    s.foodIcon = FOODS[Math.floor(Math.random() * FOODS.length)];
  };

  const reset = useCallback(() => {
    const s = st.current;
    s.snake = [{ x: 6, y: 9 }, { x: 5, y: 9 }, { x: 4, y: 9 }];
    s.dir = "right"; s.queue = []; s.grow = 0; s.acc = 0; s.score = 0; s.ate = 0;
    placeFood();
    setScore(0); setNewBest(false);
  }, []);

  // ── drawing ─────────────────────────────────────────────────────────────
  const draw = useCallback(() => {
    const cv = canvas.current; const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    ctx.imageSmoothingEnabled = false;
    // checkerboard lawn
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      ctx.fillStyle = (x + y) % 2 ? "#EEF7EA" : "#E2F1DC";
      ctx.fillRect(x * C, y * C, C, C);
    }
    const s = st.current;
    if (sheet.current) drawIcon(ctx, sheet.current, s.foodIcon, s.food.x * C, s.food.y * C, C);
    // body (tail → head so the head is on top)
    for (let i = s.snake.length - 1; i >= 0; i--) {
      const p = s.snake[i];
      const x = p.x * C, y = p.y * C;
      ctx.fillStyle = "#3B2A20"; ctx.fillRect(x + 2, y + 2, C - 4, C - 4);
      ctx.fillStyle = i === 0 ? "#8DC66C" : i % 2 ? "#A8D5A2" : "#97C98F"; ctx.fillRect(x + 4, y + 4, C - 8, C - 8);
      ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(x + 6, y + 6, 6, 4);
      if (i === 0) {
        const d = VEC[s.dir];
        const ex = (k: number) => x + C / 2 + d.x * 5 + (d.y ? (k ? 6 : -6) : 0) - 2;
        const ey = (k: number) => y + C / 2 + d.y * 5 + (d.x ? (k ? 6 : -6) : 0) - 2;
        ctx.fillStyle = "#3B2A20"; ctx.fillRect(ex(0), ey(0), 4, 4); ctx.fillRect(ex(1), ey(1), 4, 4);
        ctx.fillStyle = "#F59AB6"; ctx.fillRect(x + C / 2 - 2 + d.x * 12, y + C / 2 - 2 + d.y * 12, 4, 4);
      }
    }
  }, []);

  // ── one movement step ──────────────────────────────────────────────────
  const step = useCallback(() => {
    const s = st.current;
    while (s.queue.length) {
      const nd = s.queue.shift()!;
      if (nd !== s.dir && nd !== OPP[s.dir]) { s.dir = nd; break; }
    }
    const v = VEC[s.dir];
    let head = { x: s.snake[0].x + v.x, y: s.snake[0].y + v.y };
    const walls = store.walls;
    if (!walls) head = { x: (head.x + N) % N, y: (head.y + N) % N };
    const hitWall = head.x < 0 || head.y < 0 || head.x >= N || head.y >= N;
    const body = s.grow > 0 ? s.snake : s.snake.slice(0, -1);
    const hitSelf = body.some((q) => q.x === head.x && q.y === head.y);
    if (hitWall || hitSelf) return false;
    s.snake = [head, ...s.snake];
    if (s.grow > 0) s.grow--; else s.snake.pop();
    if (head.x === s.food.x && head.y === s.food.y) {
      s.score += 1; s.ate += 1; s.grow += 1;
      setScore(s.score);
      placeFood();
    }
    return true;
  }, [store.walls]);

  const gameOver = useCallback(() => {
    setPhase("over");
    const sc = st.current.score;
    if (sc > best) {
      setNewBest(true);
      setStore((prev) => { const n = { ...prev, best: { ...prev.best, [bestKey]: sc } }; saveJSON(KEY, n); return n; });
    }
    recordGameWon("snake", { score: sc });
  }, [best, bestKey]);

  // ── game loop ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    const tickMs = SPEEDS[store.speed];
    st.current.last = performance.now(); st.current.acc = 0;
    const loop = (t: number) => {
      const s = st.current;
      s.acc += Math.min(250, t - s.last); s.last = t;
      while (s.acc >= tickMs) {
        s.acc -= tickMs;
        if (!step()) { draw(); gameOver(); return; }
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onVis = () => { if (document.hidden) setPhase("paused"); };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", onVis); };
  }, [phase, store.speed, step, draw, gameOver]);

  useEffect(() => { loadSprites().then((im) => { sheet.current = im; reset(); draw(); }).catch(() => { reset(); draw(); }); }, [reset, draw]);

  const turn = useCallback((d: Dir) => {
    const q = st.current.queue;
    if (q.length < 3) q.push(d);
    setPhase((p) => (p === "ready" ? "playing" : p));
  }, []);

  const startOrResume = () => {
    if (phase === "over") { reset(); draw(); }
    setPhase("playing");
    canvas.current?.focus();
  };

  // keyboard (only while the game area has focus or is playing)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
      const active = document.activeElement === canvas.current || phase === "playing";
      if (!active) return;
      if (map[e.key]) { e.preventDefault(); if (phase === "over") return; turn(map[e.key]); }
      else if (e.key === " " || e.key === "p" || e.key === "P") {
        e.preventDefault();
        setPhase((p) => (p === "playing" ? "paused" : p === "paused" || p === "ready" ? "playing" : p));
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [phase, turn]);

  // swipe
  const touch = useRef<Pt | null>(null);
  const onPointerDown = (e: React.PointerEvent) => { touch.current = { x: e.clientX, y: e.clientY }; };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!touch.current) return;
    const dx = e.clientX - touch.current.x, dy = e.clientY - touch.current.y;
    touch.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { if (phase !== "playing") startOrResume(); return; }
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  };

  const setOpt = (fn: (s: Store) => Store) => { setStore((prev) => { const n = fn(prev); saveJSON(KEY, n); return n; }); setPhase("ready"); reset(); setTimeout(draw, 0); };

  return (
    <div className="ss-snake">
      <div className="ss-arc-controls">
        <Segmented label="Speed" value={store.speed} onChange={(v) => setOpt((s) => ({ ...s, speed: v }))}
          options={[{ value: "chill", label: "Chill" }, { value: "normal", label: "Normal" }, { value: "zoomy", label: "Zoomy" }]} />
        <Segmented label="Edges" value={store.walls ? "walls" : "wrap"} onChange={(v) => setOpt((s) => ({ ...s, walls: v === "walls" }))}
          options={[{ value: "walls", label: "Fence" }, { value: "wrap", label: "Wrap-around" }]} />
      </div>

      <div className="ss-mm-hud">
        <div className="ss-mm-hud__deck"><PixelIcon name="snake" size={32} /><span>Pixel Snake<small>{store.speed} · {store.walls ? "fence" : "wrap"}</small></span></div>
        <div className="ss-hud-stat"><small>Score</small><b>{score}</b></div>
        <div className="ss-hud-stat"><small>Best</small><b>{Math.max(best, newBest ? score : 0)}</b></div>
      </div>

      <div className="ss-snake__stage">
        <canvas ref={canvas} width={N * C} height={N * C} className="ss-snake__canvas ss-pixel" tabIndex={0}
          aria-label={`Snake game. Score ${score}. Use the arrow keys or swipe to steer, space to pause.`}
          onPointerDown={onPointerDown} onPointerUp={onPointerUp} />
        {phase !== "playing" && (
          <div className="ss-snake__overlay">
            {phase === "over" ? (
              <>
                <PixelIcon name="snake" size={64} />
                <h3>{newBest ? "New best!" : "Oops, bonk!"}</h3>
                <p>You ate <b>{score}</b> {score === 1 ? "snack" : "snacks"}.{best && !newBest ? ` Best: ${best}.` : ""}</p>
                <SoftButton variant="matcha" onClick={startOrResume} autoFocus>Play again</SoftButton>
              </>
            ) : (
              <>
                <PixelIcon name={phase === "paused" ? "teacup" : "apple"} size={64} />
                <h3>{phase === "paused" ? "Paused" : "Hungry snake!"}</h3>
                <p>{phase === "paused" ? "Take a breather." : "Eat snacks, grow longer, don't bonk your tail."}</p>
                <SoftButton onClick={startOrResume} autoFocus>{phase === "paused" ? "Resume" : "Start"}</SoftButton>
                <small className="ss-snake__keys">Arrow keys / WASD or swipe · Space to pause</small>
              </>
            )}
          </div>
        )}
      </div>

      <div className="ss-snake__pad">
        <DPad onDir={turn} />
        {phase === "playing" && <SoftButton variant="secondary" size="sm" onClick={() => setPhase("paused")}>Pause</SoftButton>}
      </div>
    </div>
  );
}
