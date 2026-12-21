import math
from engine import Icon
from icons_a import icon, ICONS  # noqa

def star_pts(cx, cy, R, r, n=5, rot=-math.pi / 2):
    return [(cx + (R if k % 2 == 0 else r) * math.cos(rot + k * math.pi / n),
             cy + (R if k % 2 == 0 else r) * math.sin(rot + k * math.pi / n)) for k in range(2 * n)]

# ─────────────────────────── flower garden ───────────────────────────
@icon("rose", "garden")
def _(i):
    i.rect(15, 17, 16, 30, "leaf", shade=False)
    i.ellipse(10, 24, 4.5, 2.2, "leaf").ellipse(21, 21, 4.5, 2.2, "leaf")
    i.circle(16, 11, 9, "rose")
    i.pixels([(x, y) for y in range(32) for x in range(32)
              if 2.2 < math.hypot(x + .5 - 16, y + .5 - 11) < 3.4 or (5.2 < math.hypot(x + .5 - 16.5, y + .5 - 11.5) < 6.2 and x > 14)], "red", shade=False)
    i.glint([(10, 6), (11, 5)])

@icon("daisy", "garden", "spring")
def _(i):
    i.rect(15, 18, 16, 30, "leaf", shade=False); i.ellipse(20, 25, 4, 2, "leaf")
    for k in range(8):
        a = k * math.pi / 4
        i.ellipse(16 + 7 * math.cos(a), 12 + 7 * math.sin(a), 3.6, 3.6, "white")
    i.circle(16, 12, 4.5, "yellow")
    i.eyes(14, 11, 17, 11, h=1); i.blush([(13, 13), (18, 13)])

@icon("watering_can", "garden")
def _(i):
    i.poly([(21, 14), (29, 7), (30, 9), (23, 18)], "sky")
    i.rect(5, 12, 22, 27, "sky", r=3)
    i.pixels([(x, y) for y in range(32) for x in range(32)
              if y < 13 and 4 < math.hypot(x + .5 - 12, y + .5 - 13) <= 6], "sky", shade=False)
    i.rect(5, 18, 22, 20, "blue", shade=False)
    i.dot([(28, 11), (30, 13), (27, 14)], "#86C2E8")
    i.glint([(7, 15), (7, 16)])

@icon("bee", "garden", "spring")
def _(i):
    i.ellipse(12, 8, 5, 4, "blue").ellipse(20, 8, 5, 4, "blue")
    i.ellipse(16, 19, 12, 9, "yellow")
    i.rect(13, 10, 15, 28, "ink", shade=False).rect(20, 11, 22, 27, "ink", shade=False)
    i.poly([(27, 19), (31, 18), (28, 21)], "ink")
    i.eyes(7, 17, 10, 17, h=2); i.blush([(6, 21)])
    i.line(6, 11, 4, 7, "ink"); i.line(9, 11, 9, 7, "ink")

@icon("ladybug", "garden")
def _(i):
    i.ellipse(16, 8, 6, 4.5, "ink")
    i.ellipse(16, 18, 12, 11, "red")
    i.rect(15, 8, 16, 29, "ink", shade=False)
    for p in [(10, 14), (21, 14), (9, 21), (22, 21), (12, 26), (19, 26)]:
        i.circle(p[0] + .5, p[1] + .5, 1.8, "ink", shade=False, line=False)
    i.dot([(13, 7), (18, 7)], "#FFFFFF")
    i.glint([(8, 11), (8, 12)])

@icon("sprout", "garden", "spring")
def _(i):
    i.ellipse(9, 10, 6, 4, "leaf").ellipse(23, 9, 6, 4, "leaf")
    i.line(15, 11, 15, 22, "leaf", w=2)
    i.rect(6, 21, 25, 25, "choco", r=2)
    i.rect(8, 25, 23, 30, "orange", r=1)
    i.eyes(12, 27, 18, 27, h=1)

@icon("cherry_blossom", "spring", "garden")
def _(i):
    for k in range(5):
        a = -math.pi / 2 + k * 2 * math.pi / 5
        i.ellipse(16 + 8 * math.cos(a), 16 + 8 * math.sin(a), 5.6, 5.6, "pink")
    for k in range(5):
        a = -math.pi / 2 + k * 2 * math.pi / 5
        x, y = 16 + 12.5 * math.cos(a), 16 + 12.5 * math.sin(a)
        i.erase([(int(x), int(y)), (int(x) + (1 if math.cos(a) > .1 else 0), int(y))])
    i.circle(16, 16, 3.5, "rose", shade=False)
    i.dot([(16, 12), (20, 15), (12, 15), (14, 20), (18, 20)], "#FFF2BE")

# ─────────────────────────── sweet treats ───────────────────────────
@icon("donut", "sweet", "bakery")
def _(i):
    i.circle(16, 16, 13, "biscuit")
    i.pixels([(x, y) for y in range(32) for x in range(32)
              if math.hypot(x + .5 - 16, y + .5 - 15) <= 11 and not (y > 20 and (x * 7 % 5 == 0))], "pink", shade=True)
    i.erase([(x, y) for y in range(32) for x in range(32) if math.hypot(x + .5 - 16, y + .5 - 16) <= 3.6])
    for p, c in [((10, 9), "#FFF2BE"), ((21, 10), "#A2E0D3"), ((9, 17), "#B59DE7"), ((22, 19), "#FFF2BE"), ((15, 8), "#F590A8"), ((19, 22), "#A2E0D3"), ((12, 21), "#F590A8")]:
        i.dot(p, c)

@icon("ice_cream", "sweet")
def _(i):
    i.poly([(8, 15), (24, 15), (16, 31)], "biscuit")
    i.line(11, 17, 17, 26, "cocoa"); i.line(20, 17, 15, 25, "cocoa"); i.line(15, 16, 19, 22, "cocoa")
    i.circle(16, 13, 7.5, "mint")
    i.circle(16, 7, 6, "pink")
    i.circle(16, 2.8, 2, "red")
    i.glint([(13, 5), (11, 11)])

@icon("lollipop", "sweet", "christmas")
def _(i):
    i.rect(15, 18, 16, 31, "white")
    i.circle(16, 12, 10, "pink")
    sw = set()
    for t in range(400):
        a = t / 400 * 6 * math.pi; r = t / 400 * 9
        sw.add((int(16 + r * math.cos(a)), int(12 + r * math.sin(a))))
    i.pixels(sorted(sw), "rose")
    i.glint([(10, 7), (10, 8), (11, 6)])

@icon("candy", "sweet")
def _(i):
    i.poly([(2, 10), (9, 13), (9, 19), (2, 22)], "yellow")
    i.poly([(30, 10), (23, 13), (23, 19), (30, 22)], "yellow")
    i.ellipse(16, 16, 9, 7, "orange")
    i.line(12, 10, 17, 22, "yellow"); i.line(17, 9, 21, 19, "yellow")
    i.glint([(11, 12), (12, 11)])

@icon("cake_slice", "sweet", "bakery")
def _(i):
    i.poly([(3, 15), (29, 9), (29, 26), (3, 29)], "cream")
    i.poly([(3, 15), (29, 9), (29, 12), (3, 18)], "pink", shade=False)
    i.poly([(3, 21), (29, 17), (29, 19), (3, 23)], "pink", shade=False)
    i.poly([(3, 15), (20, 3), (29, 9)], "pink")
    i.circle(19, 4.5, 3, "red")
    i.dot([(18, 3)], "#FFFFFF")
    i.dot([(10, 11), (14, 9), (8, 13), (22, 7)], "#FFF2BE")

@icon("macaron", "sweet", "cafe")
def _(i):
    i.ellipse(16, 22, 13, 6, "lavender")
    i.rect(4, 15, 28, 18, "cream", r=1, shade=False)
    i.ellipse(16, 11, 13, 6, "lavender")
    i.pixels([(x, 19) for x in range(5, 28, 2)] + [(x, 14) for x in range(5, 28, 2)], "purple")
    i.glint([(8, 8), (9, 8), (10, 7)])

@icon("pudding", "sweet", "cafe")
def _(i):
    i.ellipse(16, 27, 14, 3, "white")
    i.poly([(8, 9), (24, 9), (27, 26), (5, 26)], "yellow")
    i.poly([(8, 9), (24, 9), (25, 14), (21, 15), (18, 13), (14, 15), (11, 13), (7, 15)], "choco")
    i.circle(16, 6, 2.5, "red")
    i.eyes(12, 19, 19, 19, h=2); i.blush([(10, 22), (21, 22)])
    i.dot([(15, 22), (16, 22)], "#3B2A20")

# ─────────────────────────── café ───────────────────────────
@icon("teapot", "cafe", "cozy")
def _(i):
    i.poly([(23, 15), (29, 10), (30, 12), (26, 20)], "mint")
    i.ellipse(6, 18, 4, 5, "mint").erase([(x, y) for y in range(15, 22) for x in range(5, 8)])
    i.ellipse(16, 19, 11, 9, "mint")
    i.ellipse(16, 10, 6, 2, "mint")
    i.circle(16, 7, 2, "pink")
    i.rect(6, 19, 26, 21, "white", shade=False)
    i.dot([(13, 20), (16, 20), (19, 20)], "#F590A8")
    i.glint([(9, 14), (10, 13)])

@icon("dango", "cafe", "sweet")
def _(i):
    i.line(3, 30, 29, 2, "biscuit", w=2)
    i.circle(10, 22, 5.2, "pink").circle(16, 16, 5.2, "white").circle(22, 10, 5.2, "matcha")
    i.eyes(8, 21, 11, 21, h=1); i.eyes(14, 15, 17, 15, h=1); i.eyes(20, 9, 23, 9, h=1)
    i.blush([(7, 23), (13, 17), (19, 11)])

@icon("onigiri", "cafe")
def _(i):
    i.poly([(16, 3), (29, 25), (26, 29), (6, 29), (3, 25)], "white")
    i.rect(10, 20, 22, 29, "ink", shade=False)
    i.eyes(12, 15, 19, 15, h=2); i.blush([(10, 18), (21, 18)])
    i.dot([(15, 17), (16, 17)], "#3B2A20")

@icon("matcha_whisk", "cafe")
def _(i):
    i.rect(13, 2, 18, 12, "biscuit", r=1)
    i.poly([(12, 12), (19, 12), (25, 28), (6, 28)], "cream")
    for x in range(8, 25, 3):
        i.line(15.5, 13, x, 27, "biscuit")
    i.ellipse(15.5, 28, 9.5, 2, "matcha", shade=False)

@icon("matcha_leaf", "cafe", "garden")
def _(i):
    i.poly([(4, 27), (7, 14), (16, 5), (28, 3), (26, 15), (18, 24)], "leaf")
    i.line(5, 27, 22, 9, "matcha")
    for k in range(3):
        i.line(10 + k * 4, 21 - k * 4, 10 + k * 4, 14 - k * 4, "matcha")
    i.glint([(8, 16), (9, 15)])

@icon("boba_tea", "cafe")
def _(i):
    i.poly([(8, 9), (24, 9), (22, 30), (10, 30)], "glass")
    i.poly([(8.6, 13), (23.4, 13), (22.1, 29), (9.9, 29)], "peach")
    i.rect(18, 1, 20, 12, "rose", shade=False)
    i.ellipse(16, 9, 9, 3, "pink")
    for p in [(12, 25), (15, 27), (18, 25), (20, 27), (13, 28), (17, 23)]:
        i.circle(p[0] + .5, p[1] + .5, 1.2, "choco", shade=False, line=False)
    i.glint([(10, 15), (10, 16), (11, 18)])

# ─────────────────────────── magical nights ───────────────────────────
@icon("crystal_ball", "magic", "night")
def _(i):
    i.poly([(6, 24), (26, 24), (28, 30), (4, 30)], "purple")
    i.circle(16, 14, 11, "lavender")
    i.circle(16, 14, 11, "lavender", shade=True)
    i.pixels([(14, 12), (18, 15), (12, 16), (19, 10)], "white")
    i.dot([(16, 13), (15, 14), (17, 14), (16, 15)], "#FFF2BE")
    i.glint([(10, 8), (10, 9), (11, 7)])

@icon("potion", "magic", "night")
def _(i):
    i.rect(13, 2, 18, 5, "cocoa", r=1)
    i.rect(12, 5, 19, 11, "glass")
    i.circle(16, 20, 10, "glass")
    i.pixels([(x, y) for y in range(32) for x in range(32)
              if math.hypot(x + .5 - 16, y + .5 - 20) <= 9 and y >= 17], "mint", shade=True)
    i.dot([(13, 22), (18, 24), (16, 20)], "#FFFFFF")
    i.glint([(10, 15), (10, 16), (11, 14)])

@icon("magic_wand", "magic")
def _(i):
    i.line(4, 28, 17, 15, "ink", w=2)
    i.poly(star_pts(21, 11, 9, 4.2), "gold")
    i.dot([(7, 5), (28, 22), (27, 3)], "#F6D365")
    i.dot([(6, 5), (8, 5), (7, 4), (7, 6)], "#F6D365")
    i.glint([(19, 6), (19, 7)])

@icon("sparkle", "magic", "night", "cozy")
def _(i):
    i.poly([(16, 1), (19, 13), (31, 16), (19, 19), (16, 31), (13, 19), (1, 16), (13, 13)], "lavender")
    i.poly([(26, 3), (27, 6), (30, 7), (27, 8), (26, 11), (25, 8), (22, 7), (25, 6)], "pink")
    i.glint([(15, 10), (15, 11)])

@icon("planet", "magic", "night")
def _(i):
    i.circle(16, 16, 9.5, "peach")
    i.pixels([(x, y) for y in range(32) for x in range(32)
              if abs((x - 16) * 0.35 + (y - 16) * 1.0) < 1.6 and abs(x - 16) < 15 and not (math.hypot(x + .5 - 16, y + .5 - 16) < 9.5 and (y - 16) * 1 + (x - 16) * .35 < 0 and False)], "lavender", shade=False)
    i.rect(10, 12, 13, 13, "orange", shade=False).rect(18, 19, 21, 20, "orange", shade=False)
    i.glint([(11, 9), (12, 8)])

@icon("shooting_star", "magic", "night")
def _(i):
    i.line(3, 28, 13, 18, "pink", w=2); i.line(6, 30, 15, 21, "lavender", w=2); i.line(2, 24, 11, 15, "sky", w=1)
    i.poly(star_pts(20, 12, 10, 4.6), "gold")
    i.eyes(18, 11, 22, 11, h=1); i.blush([(17, 13), (23, 13)])

# ─────────────────────────── little bakery ───────────────────────────
@icon("croissant", "bakery", "cafe")
def _(i):
    i.ellipse(16, 18, 7, 8, "biscuit")
    i.ellipse(9, 19, 6, 6, "biscuit").ellipse(23, 19, 6, 6, "biscuit")
    i.ellipse(4.5, 22, 3.5, 3.5, "biscuit").ellipse(27.5, 22, 3.5, 3.5, "biscuit")
    i.line(12, 11, 13, 25, "cocoa"); i.line(20, 11, 19, 25, "cocoa"); i.line(7, 15, 8, 24, "cocoa"); i.line(25, 15, 24, 24, "cocoa")
    i.glint([(14, 12), (15, 11)])

@icon("cookie", "bakery", "sweet", "cafe")
def _(i):
    i.circle(16, 16, 13, "biscuit")
    i.erase([(27, 9), (28, 9), (28, 10), (27, 10), (28, 11), (26, 8)])
    for p in [(10, 10), (18, 8), (21, 15), (12, 19), (17, 24), (23, 22), (8, 15)]:
        i.rect(p[0], p[1], p[0] + 1, p[1] + 1, "choco", shade=False)
    i.glint([(9, 6)])

@icon("bread_loaf", "bakery")
def _(i):
    i.rect(4, 14, 28, 28, "biscuit", r=2)
    i.ellipse(16, 13, 13, 8, "biscuit")
    for x in (10, 16, 22):
        i.line(x - 1, 8, x + 2, 13, "cream", w=1)
    i.eyes(11, 19, 20, 19, h=2); i.blush([(9, 22), (22, 22)])
    i.dot([(15, 22), (16, 22)], "#3B2A20")

@icon("pie", "bakery", "christmas")
def _(i):
    i.ellipse(16, 22, 14, 7, "biscuit")
    i.ellipse(16, 18, 13, 7, "biscuit")
    i.ellipse(16, 18, 10, 5, "red", shade=False)
    for k in range(-2, 3):
        i.line(16 + k * 4 - 3, 13, 16 + k * 4 + 3, 23, "biscuit")
    i.glint([(8, 15)])

@icon("rolling_pin", "bakery")
def _(i):
    i.poly([(4, 20), (20, 4), (27, 11), (11, 27)], "cream")
    i.line(2, 28, 6, 24, "cocoa", w=2); i.line(25, 6, 29, 2, "cocoa", w=2)
    i.circle(3, 29, 2, "cocoa").circle(29, 3, 2, "cocoa")
    i.glint([(10, 15), (11, 14)])

@icon("muffin", "bakery", "sweet")
def _(i):
    i.poly([(7, 17), (25, 17), (23, 29), (9, 29)], "sky")
    for x in (11, 14, 17, 20):
        i.line(x, 18, x + 0.4, 28, "blue")
    i.ellipse(16, 13, 12, 8, "choco")
    for p in [(10, 11), (18, 8), (22, 13), (14, 14), (12, 7)]:
        i.dot([p, (p[0] + 1, p[1])], "#5A98C4")
    i.glint([(9, 8), (10, 7)])

@icon("pretzel", "bakery")
def _(i):
    ring = lambda cx, cy, rx, ry, w: [(x, y) for y in range(32) for x in range(32)
        if 1 - w <= ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1]
    pts = set(ring(10.5, 13, 8, 8.5, .62)) | set(ring(21.5, 13, 8, 8.5, .62))
    pts |= {(x, y) for y in range(19, 29) for x in range(32) if abs(x + .5 - (16 - (y - 19) * .7)) < 1.6 or abs(x + .5 - (16 + (y - 19) * .7)) < 1.6}
    i.pixels(sorted(pts), "cocoa", shade=True)
    i.dot([(8, 6), (23, 6), (4, 13), (27, 14), (14, 23), (19, 25)], "#FFFFFF")

@icon("baguette", "bakery")
def _(i):
    i.poly([(3, 25), (23, 5), (28, 4), (29, 9), (9, 29), (4, 29)], "biscuit")
    for k in range(4):
        i.line(9 + k * 5, 21 - k * 5, 12 + k * 5, 22 - k * 5, "cream")
    i.glint([(8, 22)])

# ─────────────────────────── christmas ───────────────────────────
@icon("christmas_tree", "christmas")
def _(i):
    i.rect(13, 25, 18, 30, "cocoa")
    i.poly([(16, 5), (25, 14), (7, 14)], "leaf").poly([(16, 9), (27, 20), (5, 20)], "leaf").poly([(16, 13), (29, 26), (3, 26)], "leaf")
    i.poly(star_pts(16, 5, 5, 2.2), "gold")
    for p, c in [((12, 15), "red"), ((20, 19), "sky"), ((10, 22), "gold"), ((18, 23), "red"), ((22, 24), "gold"), ((15, 18), "pink")]:
        i.circle(p[0] + .5, p[1] + .5, 1.2, c, shade=False, line=False)

@icon("snowman", "christmas")
def _(i):
    i.circle(16, 22, 8.5, "white").circle(16, 11, 6.5, "white")
    i.rect(9, 3, 23, 5, "ink").rect(11, 0, 21, 4, "ink")
    i.rect(9, 15, 23, 17, "red", shade=False)
    i.rect(19, 15, 21, 21, "red", shade=False)
    i.eyes(13, 9, 18, 9, h=2)
    i.dot([(16, 12), (17, 12), (18, 12)], "#F7B26A")
    i.dot([(16, 21), (16, 24), (16, 27)], "#4E414B")
    i.blush([(12, 12), (20, 12)])

@icon("candy_cane", "christmas", "sweet")
def _(i):
    pts = [(x, y) for y in range(32) for x in range(32)
           if (12 <= x <= 15 and 10 <= y <= 30)
           or (y < 11 and 4.5 <= math.hypot(x + .5 - 18.5, y + .5 - 10) <= 8 and x < 28)]
    pts = [p for p in pts if not (p[1] > 10 and p[0] > 16)]
    i.pixels([p for p in pts], "white", shade=True)
    i.pixels([p for p in pts if (p[0] + p[1]) % 6 < 2], "red", shade=False)

@icon("gingerbread", "christmas", "bakery")
def _(i):
    i.circle(16, 8, 6, "cocoa")
    i.rect(10, 13, 21, 25, "cocoa", r=2)
    i.ellipse(6, 17, 5, 3, "cocoa").ellipse(26, 17, 5, 3, "cocoa")
    i.ellipse(11, 27, 3.5, 4, "cocoa").ellipse(21, 27, 3.5, 4, "cocoa")
    i.eyes(14, 7, 18, 7, h=1)
    i.dot([(14, 10), (15, 11), (16, 11), (17, 10)], "#FFFFFF")
    i.dot([(16, 16), (16, 19), (16, 22)], "#F590A8")
    i.dot([(3, 16), (3, 18), (29, 16), (29, 18)], "#FFFFFF")

@icon("stocking", "christmas")
def _(i):
    i.poly([(10, 8), (22, 8), (22, 20), (16, 28), (6, 28), (4, 23), (10, 19)], "red")
    i.rect(8, 3, 24, 9, "white", r=2)
    i.rect(5, 23, 10, 28, "white", r=2, shade=False)
    i.dot([(14, 14), (17, 17), (13, 20)], "#FFF2BE")

@icon("bell", "christmas")
def _(i):
    i.poly([(16, 4), (24, 10), (25, 22), (28, 25), (4, 25), (7, 22), (8, 10)], "gold")
    i.circle(16, 27, 2.5, "cocoa")
    i.ellipse(11, 5, 4, 2, "leaf").ellipse(21, 5, 4, 2, "leaf")
    i.circle(16, 5, 2, "red")
    i.glint([(10, 12), (10, 13), (10, 14)])

@icon("snowflake", "christmas")
def _(i):
    for k in range(6):
        a = k * math.pi / 3
        x1, y1 = 16 + 13 * math.cos(a), 16 + 13 * math.sin(a)
        i.line(16, 16, x1, y1, "sky", w=2, shade=False)
        for s in (0.55,):
            bx, by = 16 + 13 * s * math.cos(a), 16 + 13 * s * math.sin(a)
            for da in (-0.7, 0.7):
                i.line(bx, by, bx + 4 * math.cos(a + da), by + 4 * math.sin(a + da), "sky")
    i.circle(16, 16, 2.6, "white")

@icon("ornament", "christmas")
def _(i):
    i.rect(13, 3, 18, 7, "gold", r=1)
    i.circle(16, 18, 11, "sky")
    i.rect(5, 15, 27, 17, "white", shade=False)
    i.pixels([(x, 21) for x in range(7, 26) if x % 3 == 0], "pink")
    i.glint([(10, 11), (10, 12), (11, 10)])

@icon("mitten", "christmas")
def _(i):
    i.ellipse(7, 15, 4, 5, "lavender")
    i.rect(8, 4, 24, 24, "lavender", r=7)
    i.rect(7, 22, 25, 29, "white", r=2)
    i.dot([(13, 12), (17, 12), (21, 12), (15, 16), (19, 16)], "#FFFFFF")

# ─────────────────────────── springtime ───────────────────────────
@icon("umbrella", "spring")
def _(i):
    i.pixels([(x, y) for y in range(32) for x in range(32)
              if y <= 15 and math.hypot(x + .5 - 16, y + .5 - 16) <= 14
              and not (y > 12 and any(abs(x + .5 - cx) < 3.2 and y > 15 - (3.2 - abs(x + .5 - cx)) for cx in (6.7, 16, 25.3)))], "pink", shade=True)
    i.pixels([(x, y) for y in range(2, 16) for x in range(32) if abs(x + .5 - 16) < 1 and math.hypot(x + .5 - 16, y + .5 - 16) <= 14], "rose", shade=False)
    i.line(16, 14, 16, 27, "cocoa", w=1)
    i.pixels([(17, 28), (18, 28), (19, 27), (19, 26)], "cocoa")
    i.rect(15, 0, 16, 2, "cocoa", shade=False)

@icon("egg", "spring")
def _(i):
    i.ellipse(16, 17, 10, 13, "yellow")
    i.pixels([(x, y) for y in range(10, 14) for x in range(32) if (x + (y % 2)) % 4 in (0, 1)], "sky", shade=False)
    i.erase([(x, y) for y in range(32) for x in range(32) if not ((x + .5 - 16) ** 2 / 100 + (y + .5 - 17) ** 2 / 169 <= 1)])
    i.pixels([(x, y) for y in range(19, 23) for x in range(32) if (x + .5 - 16) ** 2 / 100 + (y + .5 - 17) ** 2 / 169 <= 1 and (x // 2 + y) % 3 == 0], "pink", shade=False)
    i.glint([(10, 8), (10, 9)])

@icon("snail", "garden", "spring")
def _(i):
    i.poly([(3, 26), (28, 26), (30, 29), (3, 29)], "peach")
    i.ellipse(7, 19, 4, 7, "peach")
    i.circle(18, 17, 9, "lavender")
    sw = set()
    for t in range(300):
        a = t / 300 * 4 * math.pi; r = 1 + t / 300 * 6.5
        sw.add((int(18 + r * math.cos(a)), int(17 + r * math.sin(a))))
    i.pixels(sorted(sw), "purple")
    i.line(6, 12, 5, 8, "peach"); i.line(9, 12, 10, 8, "peach")
    i.eyes(6, 17, 6, 17, h=2); i.blush([(8, 20)])
