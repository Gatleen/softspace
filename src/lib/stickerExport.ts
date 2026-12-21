import { PIXEL_ICONS, PIXEL_SPRITE, type PixelIconName } from "./pixelIcons.generated";

const loadImage = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
  const img = new Image();
  img.onload = () => res(img);
  img.onerror = rej;
  img.src = src;
});

/**
 * Renders an earned badge as a die-cut sticker PNG (pixel art scaled 8× with
 * nearest-neighbour, so it stays crisp) and downloads it.
 */
export const downloadBadgeSticker = async (opts: { icon: PixelIconName; name: string; desc: string; fileName: string }) => {
  const W = 480, H = 560;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  await document.fonts?.ready;
  const sprite = await loadImage(PIXEL_SPRITE.url);

  // die-cut white outline + cream card
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };
  ctx.fillStyle = "#FFFFFF"; rr(8, 8, W - 16, H - 16, 48); ctx.fill();
  ctx.fillStyle = "#FFF8E7"; rr(28, 28, W - 56, H - 56, 34); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = "#3B2A20"; rr(28, 28, W - 56, H - 56, 34); ctx.stroke();

  // icon medallion
  ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(W / 2, 200, 128, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.stroke();
  const cell = PIXEL_ICONS[opts.icon];
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, cell.col * 32, cell.row * 32, 32, 32, W / 2 - 96, 200 - 96, 192, 192);

  // text
  ctx.fillStyle = "#4A3426"; ctx.textAlign = "center";
  ctx.font = '56px "Jersey 25", sans-serif';
  ctx.fillText(opts.name, W / 2, 392);
  ctx.fillStyle = "#6E5039"; ctx.font = '600 22px "Nunito", sans-serif';
  const words = opts.desc.split(" "); let line = ""; let y = 432;
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > W - 120) { ctx.fillText(line, W / 2, y); line = w; y += 28; } else line = t;
  }
  ctx.fillText(line, W / 2, y);
  ctx.fillStyle = "#A84A72"; ctx.font = '30px "Jersey 25", sans-serif';
  ctx.fillText("SoftSpace", W / 2, H - 52);

  const url = c.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url; a.download = opts.fileName;
  document.body.appendChild(a); a.click(); a.remove();
};
