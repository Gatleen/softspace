import { PIXEL_ICONS, PIXEL_SPRITE, type PixelIconName } from "./pixelIcons.generated";

let img: HTMLImageElement | null = null;
let ready: Promise<HTMLImageElement> | null = null;

/** Loads the pixel sprite sheet once for canvas games. */
export const loadSprites = () => {
  ready ??= new Promise((res, rej) => {
    img = new Image();
    img.onload = () => res(img!);
    img.onerror = rej;
    img.src = PIXEL_SPRITE.url;
  });
  return ready;
};

/** Draw one 32×32 icon onto a canvas (call ctx.imageSmoothingEnabled = false first). */
export const drawIcon = (ctx: CanvasRenderingContext2D, sheet: HTMLImageElement, name: PixelIconName, x: number, y: number, size = 32, flip = false) => {
  const c = PIXEL_ICONS[name];
  if (flip) {
    ctx.save();
    ctx.translate(x + size, y);
    ctx.scale(-1, 1);
    ctx.drawImage(sheet, c.col * 32, c.row * 32, 32, 32, 0, 0, size, size);
    ctx.restore();
  } else {
    ctx.drawImage(sheet, c.col * 32, c.row * 32, 32, 32, x, y, size, size);
  }
};
