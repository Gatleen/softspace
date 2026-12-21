import math
from engine import Icon
from icons_a import icon, ICONS  # noqa: F401  (shared registry)

# ─────────────────────────── cozy objects (cont.) ───────────────────────────
@icon("teddy_bear", "cozy", "animals")
def _(i):
    i.circle(8, 7, 4, "cocoa").circle(24, 7, 4, "cocoa")
    i.ellipse(16, 23, 9, 7.5, "cocoa")
    i.circle(7, 22, 3.5, "cocoa").circle(25, 22, 3.5, "cocoa")
    i.circle(11, 28, 3, "cocoa").circle(21, 28, 3, "cocoa")
    i.ellipse(16, 12, 10, 8.5, "cocoa")
    i.circle(8, 7, 1.8, "biscuit", shade=False, line=False).circle(24, 7, 1.8, "biscuit", shade=False, line=False)
    i.ellipse(16, 15, 4, 3, "biscuit", shade=False)
    i.ellipse(16, 24, 5, 4, "biscuit", shade=False)
    i.eyes(12, 11, 19, 11, h=2)
    i.dot([(15, 14), (16, 14), (17, 14), (16, 15)], "#3B2A20")
    i.blush([(10, 15), (22, 15)])
    i.rect(13, 19, 19, 20, "rose", shade=False)

@icon("open_book", "desk", "stationery", "cozy")
def _(i):
    i.poly([(2, 9), (15, 11), (15, 28), (2, 26)], "rose")
    i.poly([(30, 9), (17, 11), (17, 28), (30, 26)], "rose")
    i.poly([(3, 6), (15, 9), (15, 26), (3, 23)], "cream")
    i.poly([(29, 6), (17, 9), (17, 26), (29, 23)], "cream")
    i.rect(15, 9, 16, 27, "biscuit", shade=False)
    for y in (12, 15, 18):
        i.line(5, y - 1, 12, y + 1, "grey"); i.line(19, y + 1, 26, y - 1, "grey")
    i.dot([(21, 19), (23, 19), (21, 20), (22, 20), (23, 20), (22, 21)], "#F590A8")

@icon("closed_journal", "desk", "stationery", "cozy")
def _(i):
    i.rect(7, 4, 26, 28, "cream", r=1)
    i.rect(5, 3, 24, 28, "matcha", r=2)
    i.rect(5, 3, 8, 28, "sage", shade=False)
    i.rect(12, 9, 21, 15, "cream", r=1, shade=False)
    i.line(14, 11, 19, 11, "grey"); i.line(14, 13, 18, 13, "grey")
    i.rect(18, 22, 20, 30, "rose", shade=False)
    i.erase([(19, 30)])
    i.glint([(10, 5), (10, 6)])

@icon("potted_plant", "garden", "desk", "cozy")
def _(i):
    i.ellipse(10, 11, 5, 3, "leaf").ellipse(22, 9, 5, 3, "leaf")
    i.ellipse(16, 6, 3, 5, "leaf").ellipse(9, 16, 4, 2.5, "leaf").ellipse(23, 15, 4, 2.5, "leaf")
    i.line(16, 8, 16, 19, "leaf"); i.line(11, 12, 15, 17, "leaf"); i.line(21, 10, 17, 17, "leaf")
    i.poly([(7, 18), (25, 18), (23, 30), (9, 30)], "orange")
    i.rect(6, 17, 26, 20, "orange", r=1)
    i.dot([(12, 24), (13, 25), (19, 24), (20, 25)], "#3B2A20"); i.dot([(15, 26), (16, 26)], "#3B2A20")
    i.blush([(10, 26), (22, 26)])

@icon("mushroom", "garden", "magic")
def _(i):
    i.rect(11, 16, 21, 29, "cream", r=3)
    i.ellipse(16, 13, 14, 9, "red")
    i.erase_rect(0, 17, 31, 31) if False else None
    i.rect(2, 15, 30, 16, "red", shade=False)
    i.erase([(x, y) for y in range(17, 23) for x in range(32) if not (11 <= x <= 21)])
    i.circle(10, 10, 2.4, "white", shade=False, line=False).circle(20, 7, 2, "white", shade=False, line=False)
    i.circle(24, 12, 1.6, "white", shade=False, line=False).circle(15, 13, 1.4, "white", shade=False, line=False)
    i.eyes(14, 21, 18, 21, h=2); i.blush([(12, 24), (20, 24)])

@icon("tulip", "garden", "spring")
def _(i):
    i.rect(15, 17, 16, 30, "leaf", shade=False)
    i.poly([(16, 29), (8, 20), (9, 17), (15, 25)], "leaf")
    i.poly([(16, 27), (24, 18), (23, 15), (17, 23)], "leaf")
    i.poly([(8, 6), (12, 9), (16, 4), (20, 9), (24, 6), (24, 13), (20, 18), (12, 18), (8, 13)], "rose")
    i.poly([(13, 10), (16, 5), (19, 10), (18, 16), (14, 16)], "pink", shade=False)
    i.glint([(10, 9), (10, 10)])

@icon("butterfly", "garden", "spring")
def _(i):
    i.ellipse(9, 10, 7, 7, "lavender").ellipse(23, 10, 7, 7, "lavender")
    i.ellipse(10, 21, 5.5, 5, "pink").ellipse(22, 21, 5.5, 5, "pink")
    i.circle(8, 10, 2.6, "pink", shade=False, line=False).circle(24, 10, 2.6, "pink", shade=False, line=False)
    i.circle(10, 22, 1.6, "lavender", shade=False, line=False).circle(22, 22, 1.6, "lavender", shade=False, line=False)
    i.rect(15, 7, 16, 26, "choco", r=0)
    i.line(15, 6, 12, 2, "choco"); i.line(16, 6, 19, 2, "choco")
    i.glint([(6, 6), (7, 6)])

@icon("cloud", "night", "spring", "cozy")
def _(i):
    i.circle(10, 18, 6, "white").circle(17, 13, 8, "white").circle(24, 18, 6, "white")
    i.rect(5, 18, 28, 24, "white", r=4)
    i.eyes(13, 16, 20, 16, h=2); i.blush([(11, 19), (22, 19)])
    i.dot([(16, 19), (17, 19)], "#3B2A20")

@icon("rainbow", "spring", "magic")
def _(i):
    rings = [("rose", 14), ("orange", 12), ("yellow", 10), ("matcha", 8), ("sky", 6), ("lavender", 4)]
    for mat, r in rings:
        i.pixels([(x, y) for y in range(32) for x in range(32)
                  if y <= 22 and r - 2 < math.hypot(x + .5 - 16, y + .5 - 22) <= r], mat, shade=False)
    i.circle(6, 23, 4, "white").circle(10, 25, 3.5, "white").circle(3.5, 25.5, 2.5, "white")
    i.circle(26, 23, 4, "white").circle(22, 25, 3.5, "white").circle(28.5, 25.5, 2.5, "white")

# ─────────────────────────── stationery & desk ───────────────────────────
@icon("pencil", "desk", "stationery")
def _(i):
    i.poly([(4, 28), (6, 21), (21, 6), (26, 11), (11, 26)], "yellow")
    i.poly([(21, 6), (24, 3), (29, 8), (26, 11)], "pink")
    i.poly([(20, 7), (22, 5), (27, 10), (25, 12)], "grey", shade=False)
    i.poly([(4, 28), (6, 21), (11, 26)], "biscuit", shade=False)
    i.pixels([(4, 27), (5, 27), (4, 26), (5, 28)], "ink")
    i.line(9, 21, 20, 10, "gold")

@icon("fountain_pen", "desk", "stationery")
def _(i):
    i.poly([(13, 17), (21, 9), (28, 2), (30, 4), (23, 11), (15, 19)], "purple")
    i.poly([(11, 15), (15, 19), (12, 22), (8, 18)], "gold")
    i.poly([(8, 18), (12, 22), (3, 29), (2, 28)], "grey")
    i.line(4, 27, 8, 23, "ink")
    i.line(19, 9, 25, 3, "lavender")

@icon("notebook", "desk", "stationery")
def _(i):
    i.rect(6, 3, 27, 29, "sky", r=2)
    i.rect(10, 7, 24, 25, "white", shade=False)
    for y in (10, 13, 16, 19, 22):
        i.line(12, y, 22, y, "blue")
    i.line(13, 8, 13, 24, "rose")
    for y in (6, 11, 16, 21, 26):
        i.rect(4, y, 7, y + 1, "grey", shade=False)

@icon("envelope", "stationery", "cozy")
def _(i):
    i.rect(3, 8, 28, 25, "cream", r=1)
    i.poly([(4, 9), (27, 9), (15.5, 18)], "biscuit")
    i.line(4, 24, 13, 16, "biscuit"); i.line(27, 24, 18, 16, "biscuit")
    i.circle(15.5, 17, 3.3, "rose")
    i.dot([(14, 16), (16, 16), (14, 17), (15, 17), (16, 17), (15, 18)], "#FFE6EF")

@icon("laptop", "desk")
def _(i):
    i.rect(6, 6, 25, 21, "grey", r=1)
    i.rect(8, 8, 23, 19, "lavender", shade=False)
    i.poly([(2, 23), (29, 23), (27, 27), (4, 27)], "grey")
    i.rect(13, 23, 18, 24, "slate", shade=False)
    i.eyes(12, 12, 18, 12, h=2); i.dot([(14, 15), (15, 16), (16, 16), (17, 15)], "#3B2A20")
    i.blush([(10, 15), (20, 15)])

@icon("desk_lamp", "desk", "cozy")
def _(i):
    i.ellipse(11, 28, 7, 2.5, "mint")
    i.line(11, 27, 8, 18, "mint", w=2); i.line(8, 18, 16, 10, "mint", w=2)
    i.poly([(13, 6), (22, 3), (28, 13), (19, 16)], "mint")
    i.ellipse(23.5, 14.5, 5, 2, "yellow", shade=False)
    i.pixels([(25, 18), (27, 20), (23, 20), (29, 17)], "yellow")
    i.circle(8, 18, 1.6, "slate", shade=False)

@icon("camera", "desk", "cozy")
def _(i):
    i.rect(9, 6, 15, 9, "slate", r=1)
    i.rect(3, 9, 28, 26, "pink", r=3)
    i.rect(3, 15, 28, 21, "cocoa", shade=False)
    i.circle(16, 17, 6.5, "slate").circle(16, 17, 4.2, "sky")
    i.circle(23.5, 12, 1.5, "yellow", shade=False)
    i.glint([(14, 15), (14, 16), (15, 15)])

@icon("yarn_ball", "cozy")
def _(i):
    i.circle(15, 16, 12, "lavender")
    strands = set()
    for k in range(-4, 5):
        for t in range(60):
            x = 15 + k * 3 + (t / 60 - .5) * 10
            y = 4 + t * 24 / 60
            xi, yi = int(x), int(y)
            if math.hypot(xi + .5 - 15, yi + .5 - 16) < 10.5:
                strands.add((xi, yi))
    i.pixels(sorted(strands), "purple")
    i.line(26, 22, 30, 29, "purple"); i.line(30, 29, 24, 30, "purple")
    i.glint([(9, 9), (10, 8)])

@icon("ribbon_bow", "stationery", "christmas", "cozy")
def _(i):
    i.poly([(15, 14), (3, 6), (2, 20)], "rose")
    i.poly([(17, 14), (29, 6), (30, 20)], "rose")
    i.poly([(14, 16), (9, 29), (13, 28), (15, 25)], "rose")
    i.poly([(18, 16), (23, 29), (19, 28), (17, 25)], "rose")
    i.rect(13, 11, 19, 18, "pink", r=2)
    i.glint([(5, 9), (5, 10), (26, 9)])

@icon("gift_box", "christmas", "cozy")
def _(i):
    i.rect(5, 15, 27, 29, "lavender", r=1)
    i.rect(3, 10, 29, 15, "purple", r=1)
    i.rect(14, 10, 18, 29, "rose", shade=False)
    i.ellipse(11, 7, 5, 3.4, "rose").ellipse(21, 7, 5, 3.4, "rose")
    i.circle(16, 8.5, 2.2, "pink")
    i.glint([(7, 18), (7, 19)])

@icon("music_note", "desk", "cozy")
def _(i):
    i.ellipse(9, 24, 5, 4, "purple").ellipse(23, 21, 5, 4, "purple")
    i.rect(12, 6, 14, 24, "purple", shade=False)
    i.rect(26, 4, 28, 21, "purple", shade=False)
    i.poly([(12, 6), (28, 3), (28, 9), (12, 12)], "purple")
    i.glint([(7, 22), (21, 19)])

@icon("headphones", "desk", "cozy")
def _(i):
    i.pixels([(x, y) for y in range(32) for x in range(32)
              if y <= 18 and 9.5 < math.hypot(x + .5 - 16, y + .5 - 17) <= 12.5], "pink", shade=False)
    i.rect(2, 16, 9, 28, "pink", r=3).rect(23, 16, 30, 28, "pink", r=3)
    i.rect(6, 18, 9, 26, "rose", r=1, shade=False).rect(23, 18, 26, 26, "rose", r=1, shade=False)
    i.glint([(4, 18), (4, 19), (25, 18)])

# stationery extras
@icon("scissors", "stationery")
def _(i):
    i.poly([(14, 16), (27, 3), (29, 5), (17, 18)], "grey")
    i.poly([(18, 16), (5, 3), (3, 5), (15, 18)], "grey")
    i.circle(9, 23, 5, "rose").circle(23, 23, 5, "rose")
    i.circle(9, 23, 2.4, "rose") ; i.erase([(x, y) for y in range(32) for x in range(32) if math.hypot(x+.5-9, y+.5-23) <= 2.3 or math.hypot(x+.5-23, y+.5-23) <= 2.3])
    i.circle(16, 17, 1.5, "slate", shade=False)

@icon("paperclip", "stationery")
def _(i):
    def loop(cx, top, bot, r, w=2):
        return [(x, y) for y in range(32) for x in range(32)
                if (top <= y <= bot and (abs(x + .5 - (cx - r)) <= w / 2 or abs(x + .5 - (cx + r)) <= w / 2))
                or (y < top and r - w / 2 <= math.hypot(x + .5 - cx, y + .5 - top) <= r + w / 2 and y + .5 <= top)
                or (y > bot and r - w / 2 <= math.hypot(x + .5 - cx, y + .5 - bot) <= r + w / 2 and y + .5 >= bot)]
    pts = set(loop(16, 8, 22, 6))
    pts -= {(x, y) for y in range(17, 23) for x in range(9, 12)}
    pts |= set(loop(16, 10, 19, 3)) - {(x, y) for y in range(19, 32) for x in range(17, 21)}
    i.pixels(sorted(pts), "sky", shade=False)

@icon("eraser", "stationery")
def _(i):
    i.poly([(3, 20), (17, 6), (29, 14), (15, 28)], "pink")
    i.poly([(3, 20), (10, 13), (22, 21), (15, 28)], "sky")
    i.glint([(16, 8), (17, 8)])

@icon("ruler", "stationery")
def _(i):
    i.poly([(2, 22), (20, 4), (29, 13), (11, 31)], "yellow")
    for k in range(7):
        x, y = 6 + k * 2.5, 20 - k * 2.5
        i.line(x, y, x + (2 if k % 2 else 3.5), y + (2 if k % 2 else 3.5), "gold")
    i.circle(22, 11, 1.4, "cream", shade=False, line=False)

@icon("sticky_note", "stationery", "desk")
def _(i):
    i.poly([(4, 4), (28, 4), (28, 20), (20, 28), (4, 28)], "yellow")
    i.poly([(20, 28), (20, 20), (28, 20)], "gold", shade=False)
    i.rect(12, 2, 20, 6, "pink", shade=False)
    for y in (11, 15, 19):
        i.line(8, y, 22 if y < 19 else 16, y, "gold")

@icon("calendar", "desk", "stationery")
def _(i):
    i.rect(3, 6, 28, 28, "white", r=2)
    i.rect(3, 6, 28, 12, "rose", r=2)
    i.rect(8, 3, 9, 8, "slate", shade=False).rect(22, 3, 23, 8, "slate", shade=False)
    for r in range(3):
        for c in range(4):
            i.rect(6 + c * 5, 15 + r * 4, 8 + c * 5, 16 + r * 4, "pink" if (r, c) != (1, 2) else "rose", shade=False)
