import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowLeft, Volume2, VolumeX, Maximize2, Minimize2, RotateCcw, Play, Pause } from "lucide-react";
import SoftButton from "./ui/SoftButton";
import Segmented from "./ui/Segmented";
import PixelIcon, { type PixelIconName } from "./ui/PixelIcon";
import { recordFocusSessionCompleted, recordBreakModeUsed } from "../lib/achievements";
import { playAmbient, type AmbientKind } from "../lib/ambient";
import { notify } from "../lib/toast";
import "./focus.css";

// ─── Scenes ──────────────────────────────────────────────────────────────────
const THEMES = {
  forest: { name: "Mystic Meadows", image: "/Mystic Meadows.png" },
  ocean:  { name: "Under the Sea",  image: "/Under the Sea.png" },
  sunset: { name: "Autumn Forest",  image: "/Autumn Forest.png" },
  berry:  { name: "Out in Space",   image: "/Out in Space.png" },
};
type ThemeKey = keyof typeof THEMES;

// ─── Ambient tracks ──────────────────────────────────────────────────────────
const TRACKS: Record<AmbientKind, { label: string; icon: PixelIconName }> = {
  meadows: { label: "Mystic Meadows", icon: "sprout" },
  ocean:   { label: "Under the Sea",  icon: "cloud" },
  forest:  { label: "Autumn Forest",  icon: "mushroom" },
  space:   { label: "Out in Space",   icon: "planet" },
  rain:    { label: "Rainy Day",      icon: "umbrella" },
  cafe:    { label: "Café Vibes",     icon: "coffee_mug" },
  lofi:    { label: "Lo-fi Beats",    icon: "ui_music" },
};

// ─── Modes ───────────────────────────────────────────────────────────────────
type TimerMode = "focus" | "short" | "long";
const MODES: Record<TimerMode, { label: string; defaultMins: number; icon: PixelIconName }> = {
  focus: { label: "Focus", defaultMins: 25, icon: "open_book" },
  short: { label: "Short break", defaultMins: 5, icon: "teacup" },
  long:  { label: "Long break", defaultMins: 15, icon: "teddy_bear" },
};

const PREFS_KEY = "softspace_focus_prefs_v1";
const loadPrefs = (): { focusMins: number; theme: ThemeKey; track: AmbientKind; volume: number } => {
  try { return { focusMins: 25, theme: "berry", track: "meadows", volume: 0.4, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") }; }
  catch { return { focusMins: 25, theme: "berry", track: "meadows", volume: 0.4 }; }
};

interface Props { onExit: () => void }

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

// ─── Hourglass ───────────────────────────────────────────────────────────────
const sandColor = (pct: number) => (pct > 0.5 ? "var(--ss-matcha-deep)" : pct > 0.25 ? "var(--ss-yellow)" : pct > 0.1 ? "var(--ss-yellow-deep)" : "var(--ss-danger)");
const Hourglass = ({ pct, running }: { pct: number; running: boolean }) => {
  const col = sandColor(pct);
  const spent = 1 - pct;
  const topPath = "M 14,12 L 66,12 C 70,52 44,74 40,78 C 36,74 10,52 14,12 Z";
  const botPath = "M 40,82 C 44,86 70,108 66,148 L 14,148 C 10,108 36,86 40,82 Z";
  const topFillY = 12 + spent * 66;
  return (
    <svg viewBox="0 0 80 162" width="96" height="194" aria-hidden style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="hg-top"><path d={topPath} /></clipPath>
        <clipPath id="hg-bot"><path d={botPath} /></clipPath>
      </defs>
      <path d={topPath} fill="var(--ss-glass, #E4F4FB)" />
      <path d={botPath} fill="var(--ss-glass, #E4F4FB)" />
      {78 - topFillY > 0.5 && <rect x="0" y={topFillY} width="80" height={78 - topFillY} fill={col} clipPath="url(#hg-top)" />}
      {spent * 66 > 0.5 && <rect x="0" y={148 - spent * 66} width="80" height={spent * 66} fill={col} clipPath="url(#hg-bot)" />}
      {running && pct > 0.01 && pct < 0.99 && <rect x="39" y="78" width="2" height={148 - spent * 66 - 78} fill={col} opacity=".8" />}
      <path d="M 19,16 C 17,44 26,64 36,72" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <path d={topPath} fill="none" stroke="var(--ss-line-ink)" strokeWidth="2.5" />
      <path d={botPath} fill="none" stroke="var(--ss-line-ink)" strokeWidth="2.5" />
      <rect x="8" y="3" width="64" height="10" rx="3" fill="var(--ss-cocoa)" stroke="var(--ss-line-ink)" strokeWidth="2.5" />
      <rect x="8" y="148" width="64" height="10" rx="3" fill="var(--ss-cocoa)" stroke="var(--ss-line-ink)" strokeWidth="2.5" />
    </svg>
  );
};

// ─── Main ────────────────────────────────────────────────────────────────────
const PomodoroTimer = ({ onExit }: Props) => {
  const prefs = useRef(loadPrefs()).current;
  const [themeKey, setThemeKey] = useState<ThemeKey>(prefs.theme);
  const [mode, setMode] = useState<TimerMode>("focus");
  const [focusMins, setFocusMins] = useState(prefs.focusMins);
  const [totalSecs, setTotalSecs] = useState(prefs.focusMins * 60);
  const [timeLeft, setTimeLeft] = useState(prefs.focusMins * 60);
  const [running, setRunning] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [trackKey, setTrackKey] = useState<AmbientKind>(prefs.track);
  const [volume, setVolume] = useState(prefs.volume);
  const [sessions, setSessions] = useState(0);
  const [sceneFullscreen, setSceneFullscreen] = useState(false);
  const endAt = useRef<number | null>(null);
  const audio = useRef<Awaited<ReturnType<typeof playAmbient>> | null>(null);
  const pct = totalSecs > 0 ? timeLeft / totalSecs : 0;

  useEffect(() => {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify({ focusMins, theme: themeKey, track: trackKey, volume })); } catch { /* ignore */ }
  }, [focusMins, themeKey, trackKey, volume]);

  // ── Accurate countdown: compares against a wall-clock end time, so it stays
  //    correct even when the browser throttles timers in background tabs.
  useEffect(() => {
    if (!running) return;
    endAt.current ??= Date.now() + timeLeft * 1000;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.round((endAt.current! - Date.now()) / 1000));
      setTimeLeft(left);
    }, 250);
    return () => clearInterval(id);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Completion
  useEffect(() => {
    if (!running || timeLeft > 0) return;
    setRunning(false);
    endAt.current = null;
    if (mode === "focus") {
      setSessions((s) => s + 1);
      recordFocusSessionCompleted();
      notify({ kicker: "Focus complete", title: "Lovely work!", body: "Time for a little break. You earned it.", icon: "teacup", tone: "matcha", duration: 9000 });
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
        try { new Notification("Focus session done!", { body: "Time for a break. You earned it!", icon: "/Favicon.png" }); } catch { /* ignore */ }
      }
    } else {
      notify({ kicker: "Break's over", title: "Ready when you are", body: "Start another focus session whenever you like.", icon: "open_book", tone: "lavender" });
    }
  }, [timeLeft, running, mode]);

  // ── Ambient sound follows (musicOn && running)
  useEffect(() => {
    let cancelled = false;
    if (musicOn && running) {
      playAmbient(trackKey, volume).then((h) => { if (cancelled) h.stop(); else audio.current = h; });
    }
    return () => { cancelled = true; audio.current?.stop(); audio.current = null; };
  }, [musicOn, running, trackKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { audio.current?.setVolume(volume); }, [volume]);

  const setDuration = useCallback((mins: number) => {
    setRunning(false);
    endAt.current = null;
    setTotalSecs(mins * 60);
    setTimeLeft(mins * 60);
  }, []);

  const switchMode = (m: TimerMode) => {
    setMode(m);
    if (m !== "focus") recordBreakModeUsed();
    setDuration(m === "focus" ? focusMins : MODES[m].defaultMins);
  };
  const reset = useCallback(() => setDuration(mode === "focus" ? focusMins : MODES[mode].defaultMins), [mode, focusMins, setDuration]);
  const toggle = useCallback(() => {
    if (typeof Notification !== "undefined" && Notification.permission === "default") Notification.requestPermission();
    setRunning((r) => {
      if (r) endAt.current = null; // pausing: endAt recomputed from timeLeft on resume
      return !r;
    });
  }, []);
  const onFocusMinsChange = (v: string) => {
    const n = Math.min(180, Math.max(1, parseInt(v, 10) || 0));
    if (!n) return;
    setFocusMins(n);
    if (mode === "focus") setDuration(n);
  };

  // ── Keyboard: Space start/pause · R reset · F fullscreen · Esc leave
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === " " && (e.target as HTMLElement)?.tagName !== "BUTTON") { e.preventDefault(); toggle(); }
      else if (e.key.toLowerCase() === "r") reset();
      else if (e.key.toLowerCase() === "f") setSceneFullscreen((f) => !f);
      else if (e.key === "Escape") { if (sceneFullscreen) setSceneFullscreen(false); else onExit(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [toggle, reset, sceneFullscreen, onExit]);

  useEffect(() => { document.title = running ? `${fmt(timeLeft)} · ${MODES[mode].label} · SoftSpace` : "SoftSpace"; return () => { document.title = "SoftSpace"; }; }, [running, timeLeft, mode]);

  const theme = THEMES[themeKey];

  const timerCore = (big = false) => (
    <div className={`ss-timer ${big ? "ss-timer--big" : ""}`}>
      <div className="ss-timer__glass"><Hourglass pct={pct} running={running} /></div>
      <div className="ss-timer__time" role="timer" aria-live="off" aria-label={`${fmt(timeLeft)} remaining`}>{fmt(timeLeft)}</div>
      <div className="ss-timer__label">
        <PixelIcon name={MODES[mode].icon} size={24} /> {MODES[mode].label}{sessions > 0 ? ` · ${sessions} done today` : ""}
      </div>
      <div className="ss-timer__btns">
        <SoftButton size={big ? "lg" : "md"} variant={running ? "secondary" : "primary"} onClick={toggle} trailing={running ? <Pause size={18} /> : <Play size={18} />}>
          {running ? "Pause" : timeLeft < totalSecs ? "Resume" : "Start"}
        </SoftButton>
        <SoftButton size={big ? "lg" : "md"} variant="secondary" onClick={reset} trailing={<RotateCcw size={18} />}>Reset</SoftButton>
      </div>
    </div>
  );

  // ── Immersive scene
  if (sceneFullscreen) {
    return (
      <div className="ss-scenefs">
        <img src={theme.image} alt="" className="ss-scenefs__img" />
        <div className="ss-scenefs__veil" />
        <div className="ss-scenefs__top">
          <span className="ss-chip ss-scenefs__chip"><PixelIcon name="sparkle" size={16} /> {theme.name}</span>
          <SoftButton size="sm" variant="secondary" onClick={() => setSceneFullscreen(false)} trailing={<Minimize2 size={16} />}>Exit full screen</SoftButton>
        </div>
        <div className="ss-scenefs__card">{timerCore(true)}</div>
        <div className="ss-scenefs__bottom">
          <button className="ss-chip ss-scenefs__chip ss-chip--btn" onClick={() => setMusicOn((m) => !m)} aria-pressed={musicOn}>
            {musicOn ? <Volume2 size={14} /> : <VolumeX size={14} />} {TRACKS[trackKey].label}
          </button>
          <div style={{ display: "flex", gap: 8 }}>
            {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
              <button key={k} className="ss-scenefs__thumb" aria-pressed={themeKey === k} aria-label={THEMES[k].name} onClick={() => setThemeKey(k)}>
                <img src={THEMES[k].image} alt="" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Focus page
  return (
    <div className="ss-focus">
      <header className="ss-focus__bar">
        <SoftButton variant="secondary" size="sm" onClick={onExit} trailing={null} icon={undefined}><ArrowLeft size={16} /> Back to my room</SoftButton>
        <h1 className="ss-focus__title"><PixelIcon name="ui_focus" size={32} /> Focus Mode</h1>
        <span className="ss-focus__keys" aria-hidden>Space start · R reset · F full screen</span>
      </header>

      <div className="ss-focus__grid">
        <section className="ss-card ss-focus__main">
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Segmented label="Timer mode" value={mode} onChange={switchMode}
              options={(Object.keys(MODES) as TimerMode[]).map((m) => ({ value: m, label: <><PixelIcon name={MODES[m].icon} size={16} /> {MODES[m].label} · {m === "focus" ? focusMins : MODES[m].defaultMins}</> }))} />
          </div>
          {timerCore(false)}
          {mode === "focus" && (
            <label className="ss-focus__mins">
              Focus length
              <input type="number" min={1} max={180} className="ss-input" value={focusMins} onChange={(e) => onFocusMinsChange(e.target.value)} />
              minutes
            </label>
          )}
        </section>

        <aside className="ss-focus__side">
          <section className="ss-card ss-focus__panel">
            <div className="ss-focus__panelhead"><span className="ss-label" style={{ margin: 0 }}>Scene</span><span className="ss-focus__hint">Tap for full screen</span></div>
            <div className="ss-scenes">
              {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
                <button key={k} className="ss-scenebtn" aria-pressed={themeKey === k} onClick={() => { setThemeKey(k); setSceneFullscreen(true); }}>
                  <img src={THEMES[k].image} alt="" />
                  <span>{THEMES[k].name}</span>
                  <Maximize2 size={14} className="ss-scenebtn__fs" aria-hidden />
                </button>
              ))}
            </div>
          </section>

          <section className="ss-card ss-focus__panel">
            <div className="ss-focus__panelhead">
              <span className="ss-label" style={{ margin: 0 }}>Ambient sound</span>
              <button className={`ss-iconbtn ${musicOn ? "is-on" : ""}`} aria-pressed={musicOn} aria-label={musicOn ? "Turn ambient sound off" : "Turn ambient sound on"} onClick={() => setMusicOn((m) => !m)}>
                {musicOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
            </div>
            <div className="ss-tracks" role="radiogroup" aria-label="Soundscape">
              {(Object.keys(TRACKS) as AmbientKind[]).map((k) => (
                <button key={k} role="radio" aria-checked={trackKey === k} className="ss-track" onClick={() => { setTrackKey(k); setMusicOn(true); }}>
                  <PixelIcon name={TRACKS[k].icon} size={24} /> {TRACKS[k].label}
                </button>
              ))}
            </div>
            <label className="ss-volume">
              <VolumeX size={14} aria-hidden />
              <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} aria-label="Volume" />
              <Volume2 size={14} aria-hidden />
            </label>
            <p className="ss-focus__hint" style={{ margin: "8px 0 0" }}>{musicOn ? (running ? "Playing while the timer runs." : "Starts when you press Start.") : "Sound is off."}</p>
          </section>

          <section className="ss-card ss-focus__panel" style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <img src="/Llama1.png" alt="" width={52} height={52} style={{ objectFit: "contain", animation: "ss-float 5s ease-in-out infinite" }} />
            <p style={{ margin: 0, fontWeight: 700, fontStyle: "italic", color: "var(--ss-ink-2)", fontSize: 14 }}>“Every focused minute blooms into progress.”</p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default PomodoroTimer;
