/**
 * Little Leap — a tiny fixed-timestep platformer engine (60 updates/sec).
 * Pure game state + physics; the React component only feeds input and draws.
 */
import type { LevelDef } from "./platformerLevels";

export const T = 32;                 // tile size (px)
const GRAV = 0.55, MAX_FALL = 11;
const ACCEL = 0.85, AIR_ACCEL = 0.6, FRICTION = 0.78, MAX_RUN = 4.3;
const JUMP_V = -10.6, SPRING_V = -16, STOMP_V = -7.5;
const COYOTE = 6, BUFFER = 7;

export interface Input { left: boolean; right: boolean; jump: boolean }
interface Box { x: number; y: number; w: number; h: number }
export interface Snail extends Box { vx: number; alive: boolean; squish: number }
export interface Berry { x: number; y: number; got: boolean }

export class Level {
  map: string[]; W: number; H: number; name: string; theme: LevelDef["theme"];
  start: { x: number; y: number }; flag: { x: number; y: number };
  berries: Berry[] = []; snails: Snail[] = []; springs: { x: number; y: number; t: number }[] = [];
  p = { x: 0, y: 0, w: 20, h: 26, vx: 0, vy: 0, onGround: false, face: 1, coyote: 0, buffer: 0, jumpHeld: false, runT: 0, landT: 0, launched: false };
  frames = 0; deaths = 0; done = false; deadT = 0; events: string[] = [];

  constructor(def: LevelDef) {
    this.name = def.name; this.theme = def.theme;
    this.W = Math.max(...def.map.map((r) => r.length)); this.H = def.map.length;
    this.map = def.map.map((r) => r.padEnd(this.W));
    this.start = { x: 0, y: 0 }; this.flag = { x: 0, y: 0 };
    this.map.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === "P") this.start = { x: x * T + 6, y: y * T + 6 };
      if (ch === "F") this.flag = { x: x * T, y: y * T };
      if (ch === "o") this.berries.push({ x: x * T, y: y * T, got: false });
      if (ch === "e") this.snails.push({ x: x * T + 2, y: y * T + 12, w: 28, h: 20, vx: -0.8, alive: true, squish: 0 });
      if (ch === "^") this.springs.push({ x: x * T, y: y * T, t: 0 });
    }));
    this.respawn();
  }

  tile(tx: number, ty: number) { return ty < 0 || ty >= this.H || tx < 0 || tx >= this.W ? (tx < 0 || tx >= this.W ? "#" : " ") : this.map[ty][tx]; }
  solidAt(tx: number, ty: number) { const c = this.tile(tx, ty); return c === "#" || c === "="; }

  respawn() {
    Object.assign(this.p, { x: this.start.x, y: this.start.y, vx: 0, vy: 0, onGround: false, coyote: 0, buffer: 0, face: 1, launched: false });
  }

  private die() {
    if (this.deadT) return;
    this.deaths++; this.deadT = 40; this.events.push("die");
  }

  /** Move the player along one axis and resolve collisions with solid / one-way tiles. */
  private moveX(dx: number) {
    const p = this.p;
    p.x += dx;
    const top = Math.floor(p.y / T), bot = Math.floor((p.y + p.h - 1) / T);
    if (dx > 0) {
      const tx = Math.floor((p.x + p.w - 1) / T);
      for (let ty = top; ty <= bot; ty++) if (this.solidAt(tx, ty)) { p.x = tx * T - p.w; p.vx = 0; break; }
    } else if (dx < 0) {
      const tx = Math.floor(p.x / T);
      for (let ty = top; ty <= bot; ty++) if (this.solidAt(tx, ty)) { p.x = (tx + 1) * T; p.vx = 0; break; }
    }
  }
  private moveY(dy: number) {
    const p = this.p;
    const prevBottom = p.y + p.h;
    p.y += dy;
    const l = Math.floor(p.x / T), r = Math.floor((p.x + p.w - 1) / T);
    p.onGround = false;
    if (dy > 0) {
      const ty = Math.floor((p.y + p.h - 1) / T);
      for (let tx = l; tx <= r; tx++) {
        const c = this.tile(tx, ty);
        const oneWay = c === "-" && prevBottom <= ty * T + 0.01;
        if (this.solidAt(tx, ty) || oneWay) { p.y = ty * T - p.h; p.vy = 0; p.onGround = true; break; }
      }
    } else if (dy < 0) {
      const ty = Math.floor(p.y / T);
      for (let tx = l; tx <= r; tx++) if (this.solidAt(tx, ty)) { p.y = (ty + 1) * T; p.vy = 0; break; }
    }
  }

  update(inp: Input) {
    this.events = [];
    if (this.done) return;
    this.frames++;
    this.springs.forEach((s) => { if (s.t) s.t--; });
    if (this.deadT) { if (--this.deadT === 0) this.respawn(); return; }
    const p = this.p;

    // horizontal
    const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (dir) { p.vx += dir * (p.onGround ? ACCEL : AIR_ACCEL); p.face = dir; }
    else if (p.onGround) p.vx *= FRICTION;
    p.vx = Math.max(-MAX_RUN, Math.min(MAX_RUN, p.vx));
    if (Math.abs(p.vx) < 0.05) p.vx = 0;
    p.runT = p.onGround && Math.abs(p.vx) > 0.5 ? p.runT + 1 : 0;

    // jump with coyote time + buffering + variable height
    p.coyote = p.onGround ? COYOTE : Math.max(0, p.coyote - 1);
    if (inp.jump && !p.jumpHeld) p.buffer = BUFFER; else p.buffer = Math.max(0, p.buffer - 1);
    if (p.buffer && p.coyote) { p.vy = JUMP_V; p.buffer = 0; p.coyote = 0; this.events.push("jump"); }
    // short hop when jump is released early — but never cut a spring/stomp launch
    if (p.vy >= 0) p.launched = false;
    if (!inp.jump && p.vy < -3 && !p.launched) p.vy *= 0.55;
    p.jumpHeld = inp.jump;

    p.vy = Math.min(MAX_FALL, p.vy + GRAV);
    const wasGround = p.onGround;
    this.moveX(p.vx);
    this.moveY(p.vy);
    if (!wasGround && p.onGround) p.landT = 6; else if (p.landT) p.landT--;

    // springs
    for (const s of this.springs) {
      if (p.vy >= 0 && p.x + p.w > s.x + 4 && p.x < s.x + T - 4 && p.y + p.h >= s.y + 14 && p.y + p.h <= s.y + T) {
        p.vy = SPRING_V; p.launched = true; s.t = 12; p.onGround = false; this.events.push("spring");
      }
    }

    // spikes (lower half of tile) and falling out of the world
    const l = Math.floor((p.x + 3) / T), r = Math.floor((p.x + p.w - 4) / T);
    const ty = Math.floor((p.y + p.h - 2) / T);
    for (let tx = l; tx <= r; tx++) if (this.tile(tx, ty) === "s" && p.y + p.h > ty * T + 16) this.die();
    if (p.y > this.H * T + 40) this.die();

    // berries
    for (const b of this.berries) {
      if (!b.got && p.x < b.x + 26 && p.x + p.w > b.x + 6 && p.y < b.y + 26 && p.y + p.h > b.y + 6) { b.got = true; this.events.push("berry"); }
    }

    // snails: patrol, turn at walls and ledges; stomp or get bonked
    for (const s of this.snails) {
      if (!s.alive) { if (s.squish) s.squish--; continue; }
      const nx = s.x + s.vx;
      const frontX = s.vx < 0 ? nx : nx + s.w;
      const tx = Math.floor(frontX / T), tyFeet = Math.floor((s.y + s.h + 1) / T), tyBody = Math.floor((s.y + s.h - 2) / T);
      const ground = this.solidAt(tx, tyFeet) || this.tile(tx, tyFeet) === "-";
      if (this.solidAt(tx, tyBody) || !ground) s.vx = -s.vx; else s.x = nx;
      const hit = p.x < s.x + s.w - 3 && p.x + p.w > s.x + 3 && p.y < s.y + s.h && p.y + p.h > s.y + 2;
      if (hit) {
        if (p.vy > 0.5 && p.y + p.h - p.vy <= s.y + 8) { s.alive = false; s.squish = 30; p.vy = STOMP_V; p.launched = true; this.events.push("stomp"); }
        else this.die();
      }
    }

    // goal
    if (p.x + p.w > this.flag.x + 8 && p.x < this.flag.x + T - 8 && p.y + p.h > this.flag.y && p.y < this.flag.y + T) {
      this.done = true; this.events.push("win");
    }
  }

  get berryCount() { return this.berries.filter((b) => b.got).length; }
  get seconds() { return this.frames / 60; }
}
