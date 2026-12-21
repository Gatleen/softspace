import { useCallback, useEffect, useRef, useState } from "react";
import PixelIcon from "./PixelIcon";
import { TOAST_EVENT, type ToastInput, type ToastTone } from "../../lib/toast";
import { TOAST_KEY } from "../../lib/reminderSignals";
import { BADGE_TOAST_KEY, badgePixelIcon } from "../../lib/achievements";
import "./ui.css";

const TONES: Record<ToastTone, { wash: string; ink: string }> = {
  yellow: { wash: "var(--ss-yellow-50)", ink: "var(--ss-yellow-ink)" },
  pink: { wash: "var(--ss-pink-50)", ink: "var(--ss-pink-ink)" },
  matcha: { wash: "var(--ss-matcha-50)", ink: "var(--ss-matcha-ink)" },
  lavender: { wash: "var(--ss-lavender-50)", ink: "var(--ss-lavender-ink)" },
  blue: { wash: "var(--ss-blue-50)", ink: "var(--ss-blue-ink)" },
  danger: { wash: "var(--ss-danger-50)", ink: "var(--ss-danger-ink)" },
};

type Item = ToastInput & { id: number };

/**
 * Global toast stack. Listens for `notify()` events, and also bridges the
 * legacy localStorage signals written by Reminders (and the service worker
 * flow) and the achievements module, so nothing that already fires toasts
 * needed to change.
 */
const ToastHost = () => {
  const [items, setItems] = useState<Item[]>([]);
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), []);

  const push = useCallback((t: ToastInput) => {
    const id = ++seq.current;
    setItems((xs) => [...xs.slice(-3), { ...t, id }]);
    const d = t.duration ?? 6000;
    if (d > 0) setTimeout(() => dismiss(id), d);
  }, [dismiss]);

  useEffect(() => {
    const onEvt = (e: Event) => push((e as CustomEvent<ToastInput>).detail);
    window.addEventListener(TOAST_EVENT, onEvt);

    // legacy localStorage bridges (written from other tabs / timers)
    const drain = () => {
      try {
        const r = localStorage.getItem(TOAST_KEY);
        if (r) {
          localStorage.removeItem(TOAST_KEY);
          const d = JSON.parse(r);
          push({ kicker: "Reminder", title: d.title, body: d.note, icon: "ui_alarm", tone: "yellow", duration: 10000 });
        }
        const b = localStorage.getItem(BADGE_TOAST_KEY);
        if (b) {
          localStorage.removeItem(BADGE_TOAST_KEY);
          const d = JSON.parse(b);
          push({ kicker: "Badge unlocked", title: d.name, icon: badgePixelIcon(d.id), tone: "lavender", duration: 7000 });
        }
      } catch {
        localStorage.removeItem(TOAST_KEY);
        localStorage.removeItem(BADGE_TOAST_KEY);
      }
    };
    drain();
    const iv = setInterval(drain, 2000);
    const onStorage = (e: StorageEvent) => { if (e.key === TOAST_KEY || e.key === BADGE_TOAST_KEY) drain(); };
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener(TOAST_EVENT, onEvt); window.removeEventListener("storage", onStorage); clearInterval(iv); };
  }, [push]);

  return (
    <div className="ss-toasts" role="region" aria-label="Notifications" aria-live="polite">
      {items.map((t) => {
        const tone = TONES[t.tone ?? "yellow"];
        return (
          <div key={t.id} className="ss-toast" style={{ ["--toast-wash" as string]: tone.wash, ["--toast-ink" as string]: tone.ink }}>
            <div className="ss-toast__icon"><PixelIcon name={t.icon ?? "sparkle"} size={32} /></div>
            <div style={{ minWidth: 0, flex: 1 }}>
              {t.kicker && <div className="ss-toast__kicker">{t.kicker}</div>}
              <div className="ss-toast__title">{t.title}</div>
              {t.body && <div className="ss-toast__body">{t.body}</div>}
            </div>
            <button className="ss-toast__close" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}>×</button>
          </div>
        );
      })}
    </div>
  );
};
export default ToastHost;
