import { Level, T } from "../../src/lib/platformer";
import { LEVELS } from "../../src/lib/platformerLevels";

type Inp = { left: boolean; right: boolean; jump: boolean };
const ACTIONS: { inp: Inp; frames: number; name: string }[] = [];
for (const dir of ["R", "L", "N"]) for (const j of [0, 1]) for (const f of [4, 8, 16]) {
  ACTIONS.push({ name: dir + (j ? "J" : "") + f, frames: f, inp: { left: dir === "L", right: dir === "R", jump: !!j } });
}
// jump-release variants (short hops) handled by holding jump only for first half
const clone = (L: Level): Level => {
  const c = Object.create(Level.prototype) as Level;
  Object.assign(c, L);
  c.p = { ...L.p };
  c.snails = L.snails.map((s) => ({ ...s }));
  c.berries = L.berries.map((b) => ({ ...b }));
  c.springs = L.springs.map((s) => ({ ...s }));
  c.events = [];
  return c;
};

for (const def of LEVELS) {
  const start = new Level(def);
  let beam: { L: Level; path: string[] }[] = [{ L: start, path: [] }];
  const seen = new Set<string>();
  let solved: { L: Level; path: string[] } | null = null;
  let bestX = 0;
  for (let depth = 0; depth < 260 && !solved; depth++) {
    const next: { L: Level; path: string[]; score: number }[] = [];
    for (const node of beam) {
      for (const a of ACTIONS) {
        const L = clone(node.L);
        let died = false;
        for (let f = 0; f < a.frames; f++) {
          // release jump after 2/3 of the action so the next jump can trigger
          L.update({ ...a.inp, jump: a.inp.jump && f < a.frames - 2 });
          if (L.events.includes("die")) { died = true; break; }
          if (L.done) break;
        }
        if (died) continue;
        if (L.done) { solved = { L, path: [...node.path, a.name] }; break; }
        const key = `${Math.round(L.p.x / 6)},${Math.round(L.p.y / 6)},${Math.round(L.p.vy / 3)},${L.snails.filter((s) => s.alive).length}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const dist = Math.hypot(L.flag.x - L.p.x, (L.flag.y - L.p.y) * 0.6);
        next.push({ L, path: [...node.path, a.name], score: -dist + (L.p.onGround ? 20 : 0) });
        bestX = Math.max(bestX, L.p.x);
      }
      if (solved) break;
    }
    next.sort((a, b) => b.score - a.score);
    beam = next.slice(0, 700);
    if (!beam.length) break;
  }
  if (solved) {
    console.log(`${def.name}: SOLVED in ${(solved.L.frames / 60).toFixed(1)}s of game time, ${solved.path.length} moves, berries ${solved.L.berryCount}/${solved.L.berries.length}, snails stomped ${solved.L.snails.filter((s) => !s.alive).length}`);
  } else {
    console.log(`${def.name}: NOT solved — furthest x tile ${Math.floor(bestX / T)} of ${start.W} (flag at ${Math.floor(start.flag.x / T)})`);
  }
}
