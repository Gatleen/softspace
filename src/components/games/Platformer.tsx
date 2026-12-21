import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import PixelIcon from "../ui/PixelIcon";
import SoftButton from "../ui/SoftButton";
import { HoldButton } from "./TouchPad";
import { Level, T, type Input } from "../../lib/platformer";
import { LEVELS } from "../../lib/platformerLevels";
import { loadSprites, drawIcon } from "../../lib/spriteSheet";
import { loadJSON, saveJSON } from "../../lib/arcadeStore";
import { recordGameWon } from "../../lib/achievements";
import { formatTime } from "../../lib/memoryGame";
import { PIXEL_ICONS } from "../../lib/pixelIcons.generated";
import "./arcade.css";

const VW = 768, VH = 544; // logical canvas (24×17 tiles)
const THEMES = {
  meadow: { sky: ["#CDEBFA", "#FFF8E7"], hill: "#BFD8B8", hill2: "#A8D5A2", deco: "cloud" as const },
  garden: { sky: ["#FBD9E6", "#FFF3E0"], hill: "#F3C6D8", hill2: "#BFD8B8", deco: "cherry_blossom" as const },
  night:  { sky: ["#BDB1EA", "#EDE6FB"], hill: "#9C8FD1", hill2: "#8A7BC4", deco: "star" as const },
};

interface Store { unlocked: number; best: Record<number, { time: number; berries: number }> }
const KEY = "softspace_little_leap_v1";
const DEFAULTS: Store = { unlocked: 1, best: {} };
type Phase = "menu" | "playing" | "paused" | "clear";

export default function Platformer() {
  const [store, setStore] = useState<Store>(() => loadJSON(KEY, DEFAULTS));
  const [phase, setPhase] = useState<Phase>("menu");
  const [levelIdx, setLevelIdx] = useState(0);
  const [hud, setHud] = useState({ berries: 0, total: 0, time: 0, deaths: 0 });
  const [result, setResult] = useState<{ time: number; berries: number; total: number; deaths: number; newBest: boolean } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLImageElement | null>(null);
  const level = useRef<Level | null>(null);
  const input = useRef<Input>({ left: false, right: false, jump: false });
  const cam = useRef(0);
  const particles = useRef<{ x: number; y: number; vx: number; vy: number; life: number; c: string }[]>([]);

  const save = (fn: (s: Store) => Store) => setStore((prev) => { const n = fn(prev); saveJSON(KEY, n); return n; });

  // ── rendering ──────────────────────────────────────────────────────────
  const draw = useCallback(() => {
    const cv = canvas.current, ctx = cv?.getContext("2d"), L = level.current;
    if (!cv || !ctx || !L) return;
    ctx.imageSmoothingEnabled = false;
    const th = THEMES[L.theme];
    const p = L.p;
    const maxCam = Math.max(0, L.W * T - VW);
    const target = Math.max(0, Math.min(maxCam, p.x + p.w / 2 - VW * 0.42));
    cam.current += (target - cam.current) * 0.15;
    const cx = Math.round(cam.current);

    // sky + parallax hills
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    const hills = (color: string, factor: number, base: number, amp: number, w: number) => {
      ctx.fillStyle = color;
      for (let x = 0; x < VW + 32; x += 8) {
        const wx = x + cx * factor;
        const h = base + Math.round((Math.sin(wx / w) * amp + Math.sin(wx / (w * 0.37)) * amp * 0.35) / 4) * 4;
        ctx.fillRect(x, VH - h, 8, h);
      }
    };
    hills(th.hill, 0.2, 170, 40, 160);
    hills(th.hill2, 0.4, 110, 30, 110);
    if (sheet.current) {
      for (let k = 0; k < 7; k++) {
        const x = ((k * 230 - cx * 0.15) % (VW + 200) + VW + 200) % (VW + 200) - 100;
        drawIcon(ctx, sheet.current, th.deco, x, 40 + (k * 53) % 140, L.theme === "night" ? 32 : 64);
      }
      if (L.theme === "night") drawIcon(ctx, sheet.current, "crescent_moon", VW - 140, 40, 96);
    }

    // tiles
    const x0 = Math.floor(cx / T), x1 = Math.min(L.W - 1, x0 + Math.ceil(VW / T) + 1);
    for (let ty = 0; ty < L.H; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = L.map[ty][tx]; const X = tx * T - cx, Y = ty * T;
      if (c === "#") {
        const top = L.tile(tx, ty - 1) !== "#";
        ctx.fillStyle = "#3B2A20"; ctx.fillRect(X, Y, T, T);
        ctx.fillStyle = L.theme === "night" ? "#8C6A86" : "#C9966B"; ctx.fillRect(X + (L.tile(tx - 1, ty) === "#" ? 0 : 2), Y + (top ? 2 : 0), T - (L.tile(tx - 1, ty) === "#" ? 0 : 2) - (L.tile(tx + 1, ty) === "#" ? 0 : 2), T - (top ? 2 : 0));
        ctx.fillStyle = L.theme === "night" ? "#77587A" : "#B07D56";
        ctx.fillRect(X + ((tx * 7 + ty * 3) % 20) + 4, Y + ((tx * 5 + ty * 11) % 18) + 8, 4, 4);
        if (top) {
          ctx.fillStyle = L.theme === "night" ? "#A28BE0" : L.theme === "garden" ? "#F0A2C2" : "#8DC66C";
          ctx.fillRect(X, Y + 2, T, 10);
          ctx.fillStyle = L.theme === "night" ? "#C9B8F5" : L.theme === "garden" ? "#F8C8DC" : "#B5DE96";
          ctx.fillRect(X, Y + 2, T, 3);
          ctx.fillStyle = "#3B2A20"; ctx.fillRect(X, Y + 12, T, 2);
        }
      } else if (c === "=") {
        ctx.fillStyle = "#3B2A20"; ctx.fillRect(X, Y, T, T);
        ctx.fillStyle = "#E4B97E"; ctx.fillRect(X + 2, Y + 2, T - 4, T - 4);
        ctx.fillStyle = "#C99256"; ctx.fillRect(X + 2, Y + 15, T - 4, 2); ctx.fillRect(X + (ty % 2 ? 10 : 22), Y + 2, 2, 13); ctx.fillRect(X + (ty % 2 ? 22 : 10), Y + 17, 2, 13);
        ctx.fillStyle = "#F6DDB0"; ctx.fillRect(X + 4, Y + 4, 8, 3);
      } else if (c === "-") {
        ctx.fillStyle = "#3B2A20"; ctx.fillRect(X, Y, T, 14);
        ctx.fillStyle = "#FFFFFF"; ctx.fillRect(X + (L.tile(tx - 1, ty) === "-" ? 0 : 2), Y + 2, T - (L.tile(tx - 1, ty) === "-" ? 0 : 2) - (L.tile(tx + 1, ty) === "-" ? 0 : 2), 10);
        ctx.fillStyle = "#E6DCD9"; ctx.fillRect(X, Y + 9, T, 3);
      } else if (c === "s" && sheet.current) {
        drawIcon(ctx, sheet.current, "spike", X, Y, T);
      }
    }
    if (!sheet.current) return;
    const S = sheet.current;
    const bob = Math.sin(L.frames / 10) * 3;
    for (const s of L.springs) drawIcon(ctx, S, "mushroom", s.x - cx, s.y + (s.t ? 6 : 0), T);
    for (const b of L.berries) if (!b.got) drawIcon(ctx, S, "strawberry", b.x - cx, b.y + bob, T);
    drawIcon(ctx, S, "flag", L.flag.x - cx, L.flag.y, T);
    for (const s of L.snails) {
      if (s.alive) drawIcon(ctx, S, "snail", s.x - 2 - cx, s.y - 12, T, s.vx > 0);
      else if (s.squish) { ctx.globalAlpha = s.squish / 30; drawIcon(ctx, S, "snail", s.x - 2 - cx, s.y + 2, T); ctx.globalAlpha = 1; }
    }
    // particles
    particles.current = particles.current.filter((q) => q.life > 0);
    for (const q of particles.current) { q.x += q.vx; q.y += q.vy; q.vy += 0.2; q.life--; ctx.fillStyle = q.c; ctx.fillRect(Math.round(q.x - cx), Math.round(q.y), 4, 4); }
    // player (chick) — blinks while respawning, little bounce when running
    if (!(L.deadT && Math.floor(L.deadT / 4) % 2)) {
      const run = p.runT ? (Math.floor(p.runT / 6) % 2) * 2 : 0;
      const squash = p.landT ? 2 : 0;
      ctx.save();
      const px = Math.round(p.x - 6 - cx), py = Math.round(p.y - 6 - run + squash);
      if (p.face < 0) { ctx.translate(px + T, py); ctx.scale(-1, 1); } else ctx.translate(px, py);
      ctx.drawImage(S, ...spriteRect("chick"), 0, 0, T, T);
      ctx.restore();
    }
  }, []);

  const burst = (x: number, y: number, c: string) => {
    for (let k = 0; k < 10; k++) particles.current.push({ x, y, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 4 - 1, life: 24, c });
  };

  const finish = (L: Level) => {
    const time = L.seconds, berries = L.berryCount;
    const prev = store.best[levelIdx];
    const newBest = !prev || time < prev.time;
    save((s) => ({
      unlocked: Math.max(s.unlocked, Math.min(LEVELS.length, levelIdx + 2)),
      best: { ...s.best, [levelIdx]: { time: newBest ? time : prev!.time, berries: Math.max(berries, prev?.berries ?? 0) } },
    }));
    setResult({ time, berries, total: L.berries.length, deaths: L.deaths, newBest });
    setPhase("clear");
    // Level 3 only unlocks after 1 and 2, so finishing it means every level is done
    const allDone = levelIdx === LEVELS.length - 1 || Object.keys({ ...store.best, [levelIdx]: 1 }).length >= LEVELS.length;
    recordGameWon("platformer", { allLevels: allDone });
  };

  // ── game loop (fixed 60 Hz updates) ────────────────────────────────────
  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0, last = performance.now(), acc = 0;
    const loop = (t: number) => {
      acc += Math.min(100, t - last); last = t;
      const L = level.current!;
      while (acc >= 1000 / 60) {
        acc -= 1000 / 60;
        L.update(input.current);
        for (const e of L.events) {
          if (e === "berry") burst(L.p.x + 10, L.p.y, "#F07468");
          if (e === "stomp") burst(L.p.x + 10, L.p.y + 26, "#D8C7F7");
          if (e === "die") burst(L.p.x + 10, L.p.y + 10, "#F6D365");
          if (e === "win") { finish(L); draw(); return; }
        }
      }
      draw();
      if (L.frames % 10 === 0) setHud({ berries: L.berryCount, total: L.berries.length, time: L.seconds, deaths: L.deaths });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onVis = () => { if (document.hidden) setPhase("paused"); };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", onVis); };
  }, [phase, draw]); // eslint-disable-line react-hooks/exhaustive-deps

  const startLevel = (i: number) => {
    level.current = new Level(LEVELS[i]);
    cam.current = 0; particles.current = [];
    input.current = { left: false, right: false, jump: false };
    setLevelIdx(i);
    setHud({ berries: 0, total: level.current.berries.length, time: 0, deaths: 0 });
    setResult(null);
    setPhase("playing");
    setTimeout(() => canvas.current?.focus(), 0);
  };

  useEffect(() => {
    loadSprites().then((im) => { sheet.current = im; if (!level.current) level.current = new Level(LEVELS[0]); draw(); }).catch(() => {});
  }, [draw]);

  // keyboard
  useEffect(() => {
    const set = (e: KeyboardEvent, down: boolean) => {
      if (phase !== "playing" && phase !== "paused") return;
      const k = e.key.toLowerCase();
      const map: Record<string, keyof Input> = { arrowleft: "left", a: "left", arrowright: "right", d: "right", arrowup: "jump", w: "jump", " ": "jump", z: "jump" };
      if (map[k]) { e.preventDefault(); input.current[map[k]] = down; if (down && phase === "paused") setPhase("playing"); }
      if (down && (k === "p" || k === "escape")) { e.preventDefault(); setPhase((p) => (p === "playing" ? "paused" : "playing")); }
    };
    const d = (e: KeyboardEvent) => set(e, true), u = (e: KeyboardEvent) => set(e, false);
    window.addEventListener("keydown", d); window.addEventListener("keyup", u);
    return () => { window.removeEventListener("keydown", d); window.removeEventListener("keyup", u); };
  }, [phase]);

  return (
    <div className="ss-leap">
      <div className="ss-mm-hud">
        <div className="ss-mm-hud__deck"><PixelIcon name="chick" size={32} /><span>Little Leap<small>{phase === "menu" ? "Pick a level" : LEVELS[levelIdx].name}</small></span></div>
        <div className="ss-hud-stat"><small>Berries</small><b>{hud.berries}/{hud.total}</b></div>
        <div className="ss-hud-stat"><small>Time</small><b>{formatTime(Math.floor(hud.time))}</b></div>
        <div className="ss-hud-stat"><small>Oopsies</small><b>{hud.deaths}</b></div>
      </div>

      <div className="ss-leap__stage">
        <canvas ref={canvas} width={VW} height={VH} className="ss-leap__canvas ss-pixel" tabIndex={0}
          aria-label="Little Leap platformer. Arrow keys or A and D to move, Space or Up to jump, P to pause." />

        {phase === "menu" && (
          <div className="ss-snake__overlay ss-leap__menu">
            <PixelIcon name="chick" size={64} />
            <h3>Little Leap</h3>
            <p>Help Chickpea hop home! Collect strawberries, bounce on mushrooms, stomp snails and dodge the spikes.</p>
            <div className="ss-leap__levels">
              {LEVELS.map((lv, i) => {
                const locked = i + 1 > store.unlocked;
                const b = store.best[i];
                return (
                  <button key={lv.name} className="ss-leap__level" disabled={locked} onClick={() => startLevel(i)}>
                    <PixelIcon name={locked ? "ui_lock" : THEMES[lv.theme].deco} size={32} />
                    <b>{i + 1}. {lv.name}</b>
                    <small>{locked ? "Finish the level before" : b ? `Best ${formatTime(Math.floor(b.time))} · ${b.berries} berries` : "Not played yet"}</small>
                  </button>
                );
              })}
            </div>
            <small className="ss-snake__keys">← → / A D to move · Space / ↑ to jump · P to pause</small>
          </div>
        )}
        {phase === "paused" && (
          <div className="ss-snake__overlay">
            <PixelIcon name="teacup" size={64} />
            <h3>Paused</h3>
            <div className="ss-arc-actions" style={{ marginTop: 0 }}>
              <SoftButton onClick={() => { setPhase("playing"); canvas.current?.focus(); }} autoFocus>Resume</SoftButton>
              <SoftButton variant="secondary" onClick={() => startLevel(levelIdx)}>Restart level</SoftButton>
              <SoftButton variant="ghost" onClick={() => setPhase("menu")}>Levels</SoftButton>
            </div>
          </div>
        )}
        {phase === "clear" && result && (
          <div className="ss-snake__overlay">
            <PixelIcon name="flag" size={64} />
            <h3>{levelIdx === LEVELS.length - 1 ? "You made it home!" : "Level clear!"}</h3>
            <p>
              <b>{formatTime(Math.floor(result.time))}</b>{result.newBest ? " · new best!" : ""} · {result.berries}/{result.total} strawberries · {result.deaths} {result.deaths === 1 ? "oopsie" : "oopsies"}
            </p>
            <div className="ss-arc-actions" style={{ marginTop: 0 }}>
              {levelIdx < LEVELS.length - 1 && <SoftButton variant="matcha" onClick={() => startLevel(levelIdx + 1)} autoFocus>Next level</SoftButton>}
              <SoftButton variant="secondary" onClick={() => startLevel(levelIdx)}>Play again</SoftButton>
              <SoftButton variant="ghost" onClick={() => setPhase("menu")}>Levels</SoftButton>
            </div>
          </div>
        )}
      </div>

      <div className="ss-leap__touch">
        <div style={{ display: "flex", gap: 10 }}>
          <HoldButton label="Move left" onChange={(d) => { input.current.left = d; }}><ArrowLeft size={26} /></HoldButton>
          <HoldButton label="Move right" onChange={(d) => { input.current.right = d; }}><ArrowRight size={26} /></HoldButton>
        </div>
        {phase === "playing" && <SoftButton size="sm" variant="ghost" onClick={() => setPhase("paused")}>Pause</SoftButton>}
        <HoldButton label="Jump" className="ss-holdbtn--jump" onChange={(d) => { input.current.jump = d; }}><ArrowUp size={26} /> Jump</HoldButton>
      </div>
    </div>
  );
}

// sprite source rect helper
function spriteRect(name: keyof typeof PIXEL_ICONS): [number, number, number, number] {
  const c = PIXEL_ICONS[name];
  return [c.col * 32, c.row * 32, 32, 32];
}
