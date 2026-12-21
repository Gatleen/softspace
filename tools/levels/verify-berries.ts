import { Level } from "../../src/lib/platformer";
import { LEVELS } from "../../src/lib/platformerLevels";
type Inp = { left: boolean; right: boolean; jump: boolean };
const ACTIONS: { inp: Inp; frames: number }[] = [];
for (const dir of ["R", "L", "N"]) for (const j of [0, 1]) for (const f of [4, 8, 16]) ACTIONS.push({ frames: f, inp: { left: dir === "L", right: dir === "R", jump: !!j } });
const clone = (L: Level): Level => { const c = Object.create(Level.prototype) as Level; Object.assign(c, L); c.p = { ...L.p }; c.snails = L.snails.map((s) => ({ ...s })); c.berries = L.berries.map((b) => ({ ...b })); c.springs = L.springs.map((s) => ({ ...s })); c.events = []; return c; };
for (const def of LEVELS) {
  const base = new Level(def);
  const missing: string[] = [];
  base.berries.forEach((target, bi) => {
    let beam = [base]; const seen = new Set<string>(); let ok = false;
    for (let d = 0; d < 200 && !ok && beam.length; d++) {
      const next: { L: Level; s: number }[] = [];
      for (const n of beam) for (const a of ACTIONS) {
        const L = clone(n); let dead = false;
        for (let f = 0; f < a.frames; f++) { L.update({ ...a.inp, jump: a.inp.jump && f < a.frames - 2 }); if (L.events.includes("die")) { dead = true; break; } if (L.berries[bi].got) { ok = true; break; } }
        if (ok) break; if (dead) continue;
        const k = `${Math.round(L.p.x / 6)},${Math.round(L.p.y / 6)},${Math.round(L.p.vy / 3)}`; if (seen.has(k)) continue; seen.add(k);
        next.push({ L, s: -Math.hypot(target.x - L.p.x, (target.y - L.p.y) * 0.8) });
      }
      next.sort((a, b) => b.s - a.s); beam = next.slice(0, 400).map((x) => x.L);
    }
    if (!ok) missing.push(`#${bi} at tile (${target.x / 32},${target.y / 32})`);
  });
  console.log(`${def.name}: ${base.berries.length - missing.length}/${base.berries.length} strawberries collectable${missing.length ? " — unreachable: " + missing.join(", ") : ""}`);
}
