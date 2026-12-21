import { useEffect, useState } from "react";
import PixelIcon, { type PixelIconName } from "../components/ui/PixelIcon";
import SceneDecor from "./SceneDecor";
import { usePrefersReducedMotion } from "../lib/useMediaQuery";
import "./intro.css";

const STEPS: { msg: string; icon: PixelIconName }[] = [
  { msg: "Gathering your stars…", icon: "star" },
  { msg: "Fluffing the clouds…", icon: "cloud" },
  { msg: "Brewing something cozy…", icon: "matcha_latte" },
  { msg: "Warming up your space…", icon: "desk_lamp" },
  { msg: "Almost ready…", icon: "teddy_bear" },
  { msg: "Welcome home", icon: "ui_home" },
];

interface Props {
  onComplete: () => void;
}

const LoadingScreen = ({ onComplete }: Props) => {
  const reduced = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  const duration = reduced ? 600 : 2600;
  const step = Math.max(0, Math.min(STEPS.length - 1, Math.floor((progress / 100) * STEPS.length)));

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const timers: number[] = [];
    const tick = (now: number) => {
      const pct = Math.max(0, Math.min(((now - start) / duration) * 100, 100));
      setProgress(pct);
      if (pct < 100) raf = requestAnimationFrame(tick);
      else timers.push(window.setTimeout(() => { setFadeOut(true); timers.push(window.setTimeout(onComplete, 450)); }, 250));
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }, [onComplete, duration]);

  return (
    <main className="ss-scene" aria-busy="true">
      <SceneDecor />
      <div className="ss-load" style={{ opacity: fadeOut ? 0 : 1 }}>
        <img src="/LumiInProgress.png" alt="" className="ss-lumi" />
        <div className="ss-load__msg" aria-live="polite">{STEPS[step].msg}</div>
        <div className="ss-progress ss-load__bar" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Loading SoftSpace">
          <div className="ss-progress__fill" style={{ width: `${progress}%`, transition: "none", ["--bar" as string]: "var(--ss-pink)" }} />
        </div>
        <div className="ss-load__pct">{Math.round(progress)}%</div>
        <ol className="ss-load__steps" aria-hidden>
          {STEPS.map((s, i) => <li key={s.msg} className={i <= step ? "is-on" : ""}><PixelIcon name={s.icon} size={32} /></li>)}
        </ol>
      </div>
    </main>
  );
};

export default LoadingScreen;
