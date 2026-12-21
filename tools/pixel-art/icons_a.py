from engine import Icon

ICONS = {}
def icon(name, *tags):
    def deco(fn):
        ic = Icon(name, tags); fn(ic); ICONS[name] = ic; return fn
    return deco

# ─────────────────────────── cozy objects ───────────────────────────
@icon("heart", "cozy", "sweet")
def _(i):
    i.circle(10.5, 12, 7, "rose").circle(21.5, 12, 7, "rose")
    i.poly([(3.6, 13.5), (28.4, 13.5), (16, 27.5)], "rose")
    i.glint([(7, 9), (8, 8), (7, 10), (9, 8)])

@icon("strawberry", "sweet", "bakery", "cafe")
def _(i):
    i.poly([(6, 11), (26, 11), (24, 20), (16, 29), (8, 20)], "red")
    i.ellipse(16, 13, 10.5, 5, "red")
    i.poly([(9, 9), (14, 7), (16, 4), (18, 7), (23, 9), (19, 11), (16, 10), (13, 11)], "leaf")
    i.rect(15, 2, 16, 5, "leaf", shade=False)
    for p in [(11, 15), (16, 14), (21, 15), (13, 19), (19, 19), (16, 23), (10, 19), (22, 19)]:
        i.dot(p, "#FFE7A8")
    i.glint([(9, 13), (9, 14)])

@icon("matcha_latte", "cafe", "cozy")
def _(i):
    # tall glass with matcha layer over milk, straw
    i.poly([(8, 8), (24, 8), (22, 29), (10, 29)], "glass")
    i.poly([(9.0, 18), (23.0, 18), (22.2, 28), (9.8, 28)], "matcha")
    i.poly([(8.4, 12.5), (23.6, 12.5), (23.0, 18), (9.0, 18)], "cream")
    i.rect(19, 2, 20, 12, "pink", shade=False)
    i.ellipse(16, 8.5, 8.5, 1.8, "cream", shade=False)
    i.glint([(10, 13), (10, 14), (10, 15), (11, 20), (11, 21)])
    i.dot([(14, 22), (17, 24), (15, 26)], "#C8E6B9")

@icon("teacup", "cafe", "cozy")
def _(i):
    i.ellipse(26, 17, 4, 4.5, "pink").ellipse(26, 17, 1.6, 2.2, "pink")
    i.erase([(x, y) for x in range(25, 28) for y in range(15, 20)])
    i.poly([(4, 12), (26, 12), (23, 22), (19, 25), (11, 25), (7, 22)], "pink")
    i.ellipse(15, 12.5, 11, 2.6, "pink")
    i.ellipse(15, 12.5, 9, 1.5, "cocoa", shade=False)
    i.ellipse(15, 26.5, 13, 2.5, "white")
    i.circle(15, 19, 2.2, "rose", shade=False, line=False)
    i.glint([(7, 15), (8, 17)])

@icon("coffee_mug", "desk", "cafe", "cozy")
def _(i):
    i.rect(21, 12, 28, 22, "blue", r=4).erase_rect(23, 15, 25, 19)
    i.rect(5, 9, 23, 28, "blue", r=3)
    i.rect(6, 9, 22, 12, "choco", shade=False)
    i.circle(14, 19, 3.2, "white", shade=False, line=False)
    i.dot([(13, 18), (15, 18)], "#F590A8"); i.dot([(13, 19), (14, 19), (15, 19), (14, 20)], "#F590A8"); i.dot((12, 18), "#F590A8"); i.dot((16, 18), "#F590A8")
    i.line(10, 2, 10, 6, "white"); i.line(14, 1, 14, 6, "white"); i.line(18, 2, 18, 6, "white")
    i.glint([(7, 14), (7, 15), (7, 16)])

@icon("sunflower", "garden", "spring")
def _(i):
    i.rect(15, 18, 16, 30, "leaf", shade=False)
    i.ellipse(11, 25, 4, 2.2, "leaf").ellipse(21, 23, 4, 2.2, "leaf")
    for k in range(10):
        a = k * 3.14159 * 2 / 10
        import math
        i.ellipse(16 + 8 * math.cos(a), 12 + 8 * math.sin(a), 3.4, 3.4, "yellow" if k % 2 else "gold")
    i.circle(16, 12, 6, "choco")
    i.dot([(14, 10), (17, 11), (15, 13), (18, 14), (13, 13)], "#A9785A")
    i.glint([(10, 6)])

@icon("star", "magic", "night", "cozy")
def _(i):
    import math
    pts = []
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5
        r = 14 if k % 2 == 0 else 6.4
        pts.append((16 + r * math.cos(a), 17 + r * math.sin(a)))
    i.poly(pts, "gold")
    i.eyes(13, 16, 18, 16, h=2); i.blush([(11, 19), (20, 19)])
    i.dot([(15, 19), (16, 19)], "#3B2A20")
    i.glint([(14, 8), (14, 9)])

@icon("crescent_moon", "night", "magic")
def _(i):
    pts = [(x, y) for y in range(32) for x in range(32)
           if (x + .5 - 15) ** 2 + (y + .5 - 16) ** 2 <= 169 and (x + .5 - 21) ** 2 + (y + .5 - 11) ** 2 > 110]
    i.pixels(pts, "yellow", shade=True)
    i.eyes(8, 17, 13, 21, h=1)
    i.blush([(8, 20), (12, 24)])
    i.glint([(6, 9), (6, 10)])

@icon("cat", "animals")
def _(i):
    i.poly([(5, 13), (7, 3), (14, 9)], "cream")
    i.poly([(27, 13), (25, 3), (18, 9)], "cream")
    i.ellipse(16, 18, 13, 10.5, "cream")
    i.poly([(7.5, 9), (8, 5.5), (11, 8.5)], "pink", shade=False, line=False)
    i.poly([(24.5, 9), (24, 5.5), (21, 8.5)], "pink", shade=False, line=False)
    i.rect(14, 8, 18, 12, "orange", shade=False, line=False)
    i.eyes(10, 17, 21, 17, h=3)
    i.dot([(15, 20), (16, 20)], "#C4708F")
    i.dot([(14, 22), (17, 22)], "#3B2A20"); i.dot([(15, 23), (16, 23)], "#3B2A20")
    i.blush([(7, 21), (8, 21), (23, 21), (24, 21)])

@icon("cupcake", "sweet", "bakery")
def _(i):
    i.poly([(7, 18), (25, 18), (23, 29), (9, 29)], "lavender")
    for x in (11, 14, 17, 20):
        i.line(x, 19, x + 0.5, 28, "purple")
    i.ellipse(16, 15, 11, 5.5, "pink")
    i.ellipse(16, 11, 7.5, 4.5, "pink")
    i.circle(16, 5.5, 3, "red")
    i.dot([(10, 14), (20, 12), (14, 10), (22, 16), (12, 17)], "#FFF2BE")
    i.dot([(17, 15), (8, 16)], "#A2E0D3")
    i.glint([(15, 4)])
