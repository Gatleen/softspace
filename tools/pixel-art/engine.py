"""
SoftSpace pixel-art engine.

Every icon is drawn on a 32x32 grid from simple shapes ("materials" = 4-tone
colour ramps). The engine then applies the SoftSpace house style
automatically, so every icon shares the same rules:

  * 1px dark-cocoa outline around the outside silhouette
  * inner "sel-out" lines where one shape overlaps another (deepest ramp tone)
  * light from the top-left: 1px highlight rim, 2px shade band bottom-right
  * hand-placed detail pixels (eyes, blush, glints) drawn last, unshaded

Nothing here is a filter over an illustration: every pixel is placed on the
32x32 grid and exported 1:1.
"""
from __future__ import annotations
import math
from PIL import Image

SIZE = 32
OUTLINE = "#3B2A20"

# hi, base, shade, deep
RAMPS = {
    "pink":     ("#FFE6EF", "#F8C8DC", "#E99DBD", "#C4708F"),
    "rose":     ("#FFC0CC", "#F590A8", "#D9637F", "#A8445F"),
    "red":      ("#FFA8A0", "#F07468", "#CC4B45", "#963230"),
    "matcha":   ("#DDF0D6", "#A8D5A2", "#7DB774", "#55894D"),
    "sage":     ("#E4EFDF", "#BFD8B8", "#98BB8F", "#6E8F67"),
    "leaf":     ("#CBE8A6", "#8DC66C", "#62A047", "#3F7231"),
    "yellow":   ("#FFF2BE", "#F6D365", "#E2B13E", "#B4842A"),
    "orange":   ("#FFDCAE", "#F7B26A", "#E08B45", "#B0612E"),
    "cream":    ("#FFFFFF", "#FFF8E7", "#EFDDBC", "#CDB28A"),
    "biscuit":  ("#F6DDB0", "#E4B97E", "#C99256", "#9C6B3A"),
    "cocoa":    ("#D9AE83", "#B9875D", "#956543", "#6E4A31"),
    "choco":    ("#A9785A", "#82583F", "#62402D", "#45291D"),
    "blue":     ("#E6F5FE", "#B8DFF7", "#86C2E8", "#5A98C4"),
    "sky":      ("#C9E9FF", "#8FCBF2", "#5EA9DA", "#3D7FAE"),
    "lavender": ("#F1EAFE", "#D8C7F7", "#B59DE7", "#8B70C4"),
    "purple":   ("#D9C2F5", "#B28EE6", "#8C66C9", "#654596"),
    "white":    ("#FFFFFF", "#FBF6F4", "#E6DCD9", "#C2B4B1"),
    "grey":     ("#E9E4EB", "#C9C1CD", "#A39AA8", "#776F7D"),
    "slate":    ("#9C93A5", "#776E82", "#57506A", "#3D374D"),
    "ink":      ("#6E5F6A", "#4E414B", "#382D36", "#271E25"),
    "glass":    ("#FFFFFF", "#E4F4FB", "#C2E3F1", "#93C4DA"),
    "mint":     ("#D6F5EE", "#A2E0D3", "#71C2B1", "#4A9A8B"),
    "gold":     ("#FFF3B0", "#F8D45C", "#DDA93A", "#A97A25"),
    "peach":    ("#FFE3D2", "#FFC6A5", "#F0A07A", "#C77A58"),
}

def hexrgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


class Icon:
    def __init__(self, name: str, tags=()):
        self.name = name
        self.tags = list(tags)
        self.mat = [[None] * SIZE for _ in range(SIZE)]   # material per pixel
        self.reg = [[-1] * SIZE for _ in range(SIZE)]     # region id per pixel
        self.opts = []                                    # per region: (shade, line)
        self.details = {}                                  # (x,y) -> hex

    # ── internal ──────────────────────────────────────────────────────────
    def _new_region(self, shade=True, line=True):
        self.opts.append((shade, line))
        return len(self.opts) - 1

    def _put(self, x, y, mat, rid):
        if 0 <= x < SIZE and 0 <= y < SIZE:
            self.mat[y][x] = mat
            self.reg[y][x] = rid

    # ── primitives (coordinates are pixel units, centres at +.5) ─────────
    def ellipse(self, cx, cy, rx, ry, mat, shade=True, line=True):
        rid = self._new_region(shade, line)
        for y in range(SIZE):
            for x in range(SIZE):
                dx = (x + 0.5 - cx) / rx
                dy = (y + 0.5 - cy) / ry
                if dx * dx + dy * dy <= 1.0:
                    self._put(x, y, mat, rid)
        return self

    def circle(self, cx, cy, r, mat, **k):
        return self.ellipse(cx, cy, r, r, mat, **k)

    def rect(self, x0, y0, x1, y1, mat, r=0, shade=True, line=True):
        """Inclusive pixel rect with optional rounded corners of radius r."""
        rid = self._new_region(shade, line)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if r:
                    cx = min(max(x, x0 + r), x1 - r)
                    cy = min(max(y, y0 + r), y1 - r)
                    if (x - cx) ** 2 + (y - cy) ** 2 > r * r + 0.5:
                        continue
                self._put(x, y, mat, rid)
        return self

    def poly(self, pts, mat, shade=True, line=True):
        rid = self._new_region(shade, line)
        n = len(pts)
        for y in range(SIZE):
            for x in range(SIZE):
                px, py = x + 0.5, y + 0.5
                inside = False
                j = n - 1
                for i in range(n):
                    xi, yi = pts[i]; xj, yj = pts[j]
                    if (yi > py) != (yj > py) and px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi:
                        inside = not inside
                    j = i
                if inside:
                    self._put(x, y, mat, rid)
        return self

    def line(self, x0, y0, x1, y1, mat, w=1, shade=False, line=False):
        rid = self._new_region(shade, line)
        steps = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        for s in range(steps + 1):
            t = s / steps
            x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
            for oy in range(w):
                for ox in range(w):
                    self._put(int(round(x)) + ox, int(round(y)) + oy, mat, rid)
        return self

    def pixels(self, pts, mat, shade=False, line=False):
        rid = self._new_region(shade, line)
        for (x, y) in pts:
            self._put(x, y, mat, rid)
        return self

    def erase(self, pts):
        for (x, y) in pts:
            if 0 <= x < SIZE and 0 <= y < SIZE:
                self.mat[y][x] = None; self.reg[y][x] = -1
        return self

    def erase_rect(self, x0, y0, x1, y1):
        return self.erase([(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)])

    def dot(self, pts, color):
        """Detail pixels: drawn last, unshaded, raw hex (eyes, blush, glints)."""
        if isinstance(pts, tuple):
            pts = [pts]
        for p in pts:
            self.details[p] = color
        return self

    def eyes(self, x0, y0, x1, y1, h=2):
        for (x, y) in ((x0, y0), (x1, y1)):
            for k in range(h):
                self.details[(x, y + k)] = OUTLINE
        return self

    def blush(self, pts):
        return self.dot(pts, "#F59AB6")

    def glint(self, pts):
        return self.dot(pts, "#FFFFFF")

    # ── render ───────────────────────────────────────────────────────────
    def render(self) -> Image.Image:
        img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
        P = img.load()
        mat, reg = self.mat, self.reg
        inside = lambda x, y: 0 <= x < SIZE and 0 <= y < SIZE and mat[y][x] is not None
        # shading follows the *material* silhouette so overlapping shapes of the
        # same colour merge into one seamless form
        same = lambda x, y, r: 0 <= x < SIZE and 0 <= y < SIZE and mat[y][x] == mat_of[r] and (self.opts[reg[y][x]][0] or reg[y][x] == r)
        mat_of = {}
        for yy in range(SIZE):
            for xx in range(SIZE):
                if reg[yy][xx] >= 0:
                    mat_of[reg[yy][xx]] = mat[yy][xx]

        for y in range(SIZE):
            for x in range(SIZE):
                m = mat[y][x]
                if m is None:
                    continue
                r = reg[y][x]
                hi, base, sh, deep = RAMPS[m]
                shade, line = self.opts[r]
                col = base
                if shade:
                    if not same(x + 1, y + 2, r) or not same(x + 2, y + 1, r) or not same(x + 1, y + 1, r):
                        col = sh
                    elif (not same(x - 1, y - 1, r)) and (not same(x - 1, y, r) or not same(x, y - 1, r)):
                        col = hi
                if line:
                    # inner line where this region borders a *different*, earlier region
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if inside(nx, ny) and mat[ny][nx] != m and reg[ny][nx] < r:
                            col = deep
                            break
                P[x, y] = hexrgb(col)

        # outer outline: transparent pixels 4-adjacent to the silhouette
        out = []
        for y in range(SIZE):
            for x in range(SIZE):
                if mat[y][x] is None and any(inside(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    out.append((x, y))
        for (x, y) in out:
            P[x, y] = hexrgb(OUTLINE)

        for (x, y), c in self.details.items():
            if 0 <= x < SIZE and 0 <= y < SIZE:
                P[x, y] = hexrgb(c)
        return img
