import type { ReactNode } from "react";
import PixelIcon, { isPixelIconName, type PixelIconName } from "./PixelIcon";
import "./ui.css";

export type CardTone = "cream" | "pink" | "matcha" | "yellow" | "blue" | "lavender" | "sage";

const TONE_WASH: Record<CardTone, string> = {
  cream: "var(--ss-paper-2)",
  pink: "var(--ss-pink-50)",
  matcha: "var(--ss-matcha-50)",
  yellow: "var(--ss-yellow-50)",
  blue: "var(--ss-blue-50)",
  lavender: "var(--ss-lavender-50)",
  sage: "var(--ss-sage-50)",
};

interface SoftSpaceCardProps {
  /** A PixelIconName (preferred) or an image path for legacy icons */
  icon?: PixelIconName | string;
  title?: string;
  subtitle?: string;
  /** Trailing pill text on the right of the header, e.g. "1 to do" */
  badge?: string;
  /** Custom trailing header content (overrides `badge`) */
  headerRight?: ReactNode;
  tone?: CardTone;
  /** Skip the header entirely */
  headerless?: boolean;
  bodyPadding?: string;
  className?: string;
  children?: ReactNode;
  /** @deprecated kept for backwards compatibility — tones replace free colours */
  borderColor?: string;
  /** @deprecated */
  shadowColor?: string;
  /** @deprecated */
  headerGradient?: string;
}

/** The standard SoftSpace "paper" card with an optional tinted header strip. */
const SoftSpaceCard = ({
  icon, title, subtitle, badge, headerRight, tone = "cream", headerless = false,
  bodyPadding = "16px 18px 20px", className, children,
}: SoftSpaceCardProps) => (
  <section className={`ss-card ${className ?? ""}`}>
    {!headerless && (title || icon) && (
      <header className="ss-card__head" style={{ ["--head-bg" as string]: TONE_WASH[tone] }}>
        {icon && (isPixelIconName(icon)
          ? <PixelIcon name={icon} size={32} />
          : <img src={icon} alt="" width={30} height={30} className="ss-pixel" style={{ objectFit: "contain" }} />)}
        <div style={{ minWidth: 0, flex: 1 }}>
          {title && <h3 className="ss-card__title">{title}</h3>}
          {subtitle && <div className="ss-card__sub">{subtitle}</div>}
        </div>
        {headerRight ?? (badge && <span className="ss-chip ss-card__badge">{badge}</span>)}
      </header>
    )}
    <div style={{ padding: bodyPadding }}>{children}</div>
  </section>
);

export default SoftSpaceCard;
