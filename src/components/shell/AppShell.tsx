import { useEffect, useState, type ReactNode } from "react";
import PixelIcon from "../ui/PixelIcon";
import { MOBILE_TABS, ROUTES, ROUTE_GROUPS, routeById, type ViewId } from "../../lib/routes";
import { TONE_WASH } from "./tones";
import "./shell.css";

interface AppShellProps {
  view: ViewId;
  onNavigate: (v: ViewId) => void;
  now: Date;
  onSignOut?: () => void;
  children: ReactNode;
}

const Brand = ({ onClick }: { onClick: () => void }) => (
  <button className="ss-brand" onClick={onClick} aria-label="SoftSpace home">
    <img src="/Llama1.png" alt="" className="ss-brand__mark" />
    <span>
      <span className="ss-brand__name">SoftSpace</span>
      <br />
      <span className="ss-brand__tag">digital sanctuary</span>
    </span>
  </button>
);

/** Sidebar on desktop, sticky top bar + floating bottom tab bar on mobile. */
const AppShell = ({ view, onNavigate, now, onSignOut, children }: AppShellProps) => {
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => {
    if (!moreOpen) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [moreOpen]);

  const go = (id: ViewId) => { setMoreOpen(false); onNavigate(id); };
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  const date = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" });
  const moreRoutes = ROUTES.filter((r) => !MOBILE_TABS.includes(r.id));
  const moreActive = !MOBILE_TABS.includes(view);

  return (
    <div className="ss-shell">
      <a href="#ss-main" className="ss-sr-only">Skip to content</a>

      {/* ── Desktop sidebar ── */}
      <nav className="ss-sidebar" aria-label="Main navigation">
        <Brand onClick={() => go("dashboard")} />
        {ROUTE_GROUPS.map((g) => (
          <div key={g.id} className="ss-navgroup">
            {g.label && <div className="ss-navgroup__label">{g.label}</div>}
            {ROUTES.filter((r) => r.group === g.id).map((r) => (
              <button
                key={r.id}
                data-nav={r.label}
                className="ss-navlink"
                aria-current={view === r.id ? "page" : undefined}
                style={{ ["--nav-tint" as string]: TONE_WASH[r.tone] }}
                onClick={() => go(r.id)}
              >
                <PixelIcon name={r.icon} size={32} />
                {r.label}
              </button>
            ))}
          </div>
        ))}
        <div className="ss-sidebar__foot">
          <div className="ss-clockcard" aria-label={`It's ${time}, ${date}`}>
            <div>
              <div className="ss-clockcard__time">{time}</div>
              <div className="ss-clockcard__date">{date}</div>
            </div>
            <PixelIcon name={now.getHours() >= 19 || now.getHours() < 6 ? "crescent_moon" : "ui_weather"} size={32} />
          </div>
          {onSignOut && <button className="ss-signout" onClick={onSignOut}>Sign out</button>}
        </div>
      </nav>

      {/* ── Mobile top bar ── */}
      <header className="ss-topbar">
        <Brand onClick={() => go("dashboard")} />
        <span className="ss-topbar__time" aria-hidden>{time}</span>
      </header>

      <main id="ss-main" className="ss-main">
        {children}
      </main>

      {/* ── Mobile bottom tabs ── */}
      <nav className="ss-bottombar" aria-label="Quick navigation">
        {MOBILE_TABS.map((id) => {
          const r = routeById(id);
          return (
            <button key={id} className="ss-tab" aria-current={view === id ? "page" : undefined}
              style={{ ["--nav-tint" as string]: TONE_WASH[r.tone] }} onClick={() => go(id)}>
              <PixelIcon name={r.icon} size={32} />
              {r.label}
            </button>
          );
        })}
        <button className="ss-tab" aria-expanded={moreOpen} aria-haspopup="true" aria-current={moreActive ? "page" : undefined}
          style={{ ["--nav-tint" as string]: TONE_WASH[routeById(view).tone] }} onClick={() => setMoreOpen((o) => !o)}>
          <PixelIcon name={moreActive ? routeById(view).icon : "sparkle"} size={32} />
          {moreActive ? routeById(view).label : "More"}
        </button>
      </nav>

      {moreOpen && (
        <>
          <div className="ss-sheet-backdrop" onClick={() => setMoreOpen(false)} />
          <div className="ss-sheet" role="menu" aria-label="More pages">
            {moreRoutes.map((r) => (
              <button key={r.id} role="menuitem" className="ss-sheet__item" aria-current={view === r.id ? "page" : undefined}
                style={{ ["--nav-tint" as string]: TONE_WASH[r.tone] }} onClick={() => go(r.id)}>
                <PixelIcon name={r.icon} size={32} />
                {r.label}
              </button>
            ))}
            {onSignOut && (
              <button role="menuitem" className="ss-sheet__item" onClick={() => { setMoreOpen(false); onSignOut(); }}>
                <PixelIcon name="ui_lock" size={32} />
                Sign out
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
export default AppShell;
