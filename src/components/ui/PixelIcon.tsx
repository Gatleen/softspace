import type { CSSProperties } from "react";
import { PIXEL_ICONS, PIXEL_SPRITE, type PixelIconName } from "../../lib/pixelIcons.generated";

export type { PixelIconName };
// eslint-disable-next-line react-refresh/only-export-components
export { isPixelIconName } from "../../lib/pixelIcons";

interface PixelIconProps {
  name: PixelIconName;
  /** Rendered size in px. Multiples of 16 keep every pixel perfectly square. */
  size?: number;
  /** Accessible label. Omit for decorative icons (they're hidden from screen readers). */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Renders one icon from the SoftSpace pixel-art sprite sheet.
 * Uses a single cached image + nearest-neighbour scaling, so icons stay
 * razor sharp at any size and cost one network request for the whole set.
 */
export const PixelIcon = ({ name, size = 32, label, className, style }: PixelIconProps) => {
  const cell = PIXEL_ICONS[name];
  const scale = size / PIXEL_SPRITE.cell;
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`ss-pixel ${className ?? ""}`}
      style={{
        display: "inline-block",
        flexShrink: 0,
        width: size,
        height: size,
        backgroundImage: `url(${PIXEL_SPRITE.url})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${PIXEL_SPRITE.cols * size}px ${PIXEL_SPRITE.rows * size}px`,
        backgroundPosition: `-${cell.col * PIXEL_SPRITE.cell * scale}px -${cell.row * PIXEL_SPRITE.cell * scale}px`,
        ...style,
      }}
    />
  );
};

export default PixelIcon;
