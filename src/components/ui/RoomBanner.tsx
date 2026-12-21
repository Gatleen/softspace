import type { ReactNode } from "react";
import PixelIcon from "./PixelIcon";
import "./roomBanner.css";

const FLAG_COLORS = ["var(--ss-pink)", "var(--ss-yellow)", "var(--ss-matcha)", "var(--ss-blue)", "var(--ss-lavender)"];
const FLAGS = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  const sag = Math.sin(t * Math.PI);
  return { key: i, color: FLAG_COLORS[i % FLAG_COLORS.length], top: 4 + sag * 18, delay: (i * 0.17).toFixed(2) };
});

/** The decorated "room window": bunting, clouds/stars and a little shelf of collectibles. */
const RoomBanner = ({ children, night = false }: { children?: ReactNode; night?: boolean }) => (
  <section className={`ss-room ${night ? "ss-room--night" : ""}`}>
    <svg className="ss-room__string" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden>
      <path d="M0 4 Q 500 52 1000 4" fill="none" stroke="var(--ss-cocoa)" strokeWidth="2.5" strokeDasharray="1 0" />
    </svg>
    <div className="ss-room__flags" aria-hidden>
      {FLAGS.map((f) => (
        <span key={f.key} className="ss-room__flag" style={{ background: f.color, marginTop: f.top, animationDelay: `${f.delay}s` }} />
      ))}
    </div>
    <span className="ss-room__deco ss-room__deco--a" aria-hidden><PixelIcon name={night ? "star" : "cloud"} size={48} /></span>
    <span className="ss-room__deco ss-room__deco--b" aria-hidden><PixelIcon name={night ? "sparkle" : "cloud"} size={32} /></span>
    <div className="ss-room__inner">{children}</div>
    <div className="ss-room__shelf" aria-hidden>
      {(["potted_plant", "matcha_latte", "closed_journal", "teddy_bear", "desk_lamp"] as const).map((n) => (
        <PixelIcon key={n} name={n} size={32} />
      ))}
    </div>
  </section>
);

export default RoomBanner;
