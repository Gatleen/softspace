import type { ReactNode } from "react";
import PixelIcon, { type PixelIconName } from "./PixelIcon";
import "./ui.css";

interface EmptyStateProps {
  icon: PixelIconName;
  title: string;
  text?: ReactNode;
  action?: ReactNode;
  size?: number;
}

/** Friendly illustrated empty state — every list in SoftSpace uses this. */
const EmptyState = ({ icon, title, text, action, size = 48 }: EmptyStateProps) => (
  <div className="ss-empty" role="status">
    <span className="ss-empty__art"><PixelIcon name={icon} size={size} /></span>
    <div className="ss-empty__title">{title}</div>
    {text && <div className="ss-empty__text">{text}</div>}
    {action}
  </div>
);
export default EmptyState;
