import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import PixelIcon, { type PixelIconName } from "./PixelIcon";
import "./ui.css";

export type ButtonVariant = "primary" | "matcha" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface SoftButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: PixelIconName;
  /** Any node (e.g. a lucide icon) rendered after the label */
  trailing?: ReactNode;
  loading?: boolean;
  block?: boolean;
}

/**
 * The SoftSpace button: chunky, sticker-like, presses down on click.
 * Every state (hover / active / focus-visible / disabled / loading) is styled in ui.css.
 */
export const SoftButton = forwardRef<HTMLButtonElement, SoftButtonProps>(
  ({ variant = "primary", size = "md", icon, trailing, loading, block, className, children, disabled, type = "button", ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      className={`ss-btn ss-btn--${variant} ss-btn--${size} ${block ? "ss-btn--block" : ""} ${className ?? ""}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="ss-btn__spinner" aria-hidden /> : icon ? <PixelIcon name={icon} size={size === "lg" ? 32 : 24} /> : null}
      {children && <span className="ss-btn__label">{children}</span>}
      {trailing}
    </button>
  ),
);
SoftButton.displayName = "SoftButton";
export default SoftButton;
