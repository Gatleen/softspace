import type { ReactNode } from "react";
import PixelIcon, { type PixelIconName } from "./PixelIcon";

interface SectionHeaderProps {
  title: string;
  /** Right-aligned meta text, e.g. "3 entries · saved" */
  meta?: ReactNode;
  icon?: PixelIconName;
}

/** A section sub-heading inside a page: small pixel title + dotted rule + meta. */
const SectionHeader = ({ title, meta, icon }: SectionHeaderProps) => (
  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px", margin: "4px 0 16px" }}>
    {icon && <PixelIcon name={icon} size={24} />}
    <h2 style={{ margin: 0, fontWeight: 400, fontFamily: "var(--ss-font-display)", fontSize: 26, lineHeight: 1, color: "var(--ss-ink)", letterSpacing: ".4px" }}>
      {title}
    </h2>
    <span aria-hidden style={{ flex: 1, minWidth: 40, height: 4, backgroundImage: "linear-gradient(90deg,var(--ss-line-2) 0 8px,transparent 8px 14px)", backgroundSize: "14px 4px", borderRadius: 2 }} />
    {meta && <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ss-ink-3)" }}>{meta}</div>}
  </div>
);

export default SectionHeader;
