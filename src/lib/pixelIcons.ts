import { PIXEL_ICONS, type PixelIconName } from "./pixelIcons.generated";

export { PIXEL_ICONS, PIXEL_SPRITE } from "./pixelIcons.generated";
export type { PixelIconName };

/** Type guard: is this string one of the generated pixel icon names? */
export const isPixelIconName = (v: unknown): v is PixelIconName => typeof v === "string" && v in PIXEL_ICONS;
