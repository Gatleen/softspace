import math
from engine import Icon
from icons_a import icon, ICONS  # noqa

def face(i, ex0, ey, ex1, mouth_y, blush=True, h=2, cheeks=None):
    i.eyes(ex0, ey, ex1, ey, h=h)
    mx = (ex0 + ex1) // 2
    i.dot([(mx, mouth_y), (mx + 1, mouth_y)], "#3B2A20")
    if blush:
        c = cheeks or [(ex0 - 2, ey + h + 1), (ex1 + 2, ey + h + 1)]
        i.blush(c)

# ─────────────────────────── cute animals ───────────────────────────
@icon("bunny", "animals", "spring")
def _(i):
    i.ellipse(11, 8, 3.2, 8, "white").ellipse(21, 8, 3.2, 8, "white")
    i.ellipse(11, 8, 1.4, 6, "pink", shade=False, line=False).ellipse(21, 8, 1.4, 6, "pink", shade=False, line=False)
    i.ellipse(16, 21, 12, 9, "white")
    face(i, 11, 19, 20, 23)
    i.dot([(15, 22), (16, 22)], "#E99DBD")

@icon("duck", "animals")
def _(i):
    i.ellipse(17, 23, 12, 7, "yellow")
    i.circle(13, 12, 8, "yellow")
    i.ellipse(4.5, 14, 4, 2.2, "orange")
    i.poly([(22, 19), (29, 16), (26, 24)], "yellow")
    i.eyes(11, 10, 11, 10, h=2)
    i.blush([(14, 14), (15, 14)])
    i.ellipse(19, 23, 5, 3, "gold", shade=False)

@icon("bear", "animals")
def _(i):
    i.circle(7, 8, 4.5, "choco").circle(25, 8, 4.5, "choco")
    i.ellipse(16, 18, 13, 11, "choco")
    i.circle(7, 8, 2, "cocoa", shade=False, line=False).circle(25, 8, 2, "cocoa", shade=False, line=False)
    i.ellipse(16, 22, 5.5, 4, "biscuit", shade=False)
    i.eyes(10, 16, 21, 16, h=2)
    i.dot([(15, 20), (16, 20), (17, 20), (16, 21)], "#3B2A20")
    i.blush([(8, 20), (24, 20)])

@icon("hamster", "animals")
def _(i):
    i.circle(8, 8, 3.5, "orange").circle(24, 8, 3.5, "orange")
    i.ellipse(16, 18, 14, 11.5, "orange")
    i.ellipse(16, 23, 9, 6.5, "cream", shade=False)
    i.circle(8, 8, 1.6, "pink", shade=False, line=False).circle(24, 8, 1.6, "pink", shade=False, line=False)
    i.eyes(10, 14, 21, 14, h=3)
    i.dot([(15, 19), (16, 19)], "#E99DBD"); i.dot([(15, 21), (16, 21)], "#3B2A20")
    i.blush([(7, 19), (8, 19), (23, 19), (24, 19)])
    i.rect(13, 27, 14, 28, "pink", shade=False).rect(17, 27, 18, 28, "pink", shade=False)

@icon("chick", "animals", "spring")
def _(i):
    i.ellipse(16, 19, 11, 10, "yellow")
    i.pixels([(15, 7), (16, 6), (17, 7), (16, 8), (14, 8), (18, 8)], "yellow", shade=False)
    i.ellipse(7, 21, 3, 4, "yellow").ellipse(25, 21, 3, 4, "yellow")
    i.eyes(12, 16, 19, 16, h=2)
    i.poly([(14.5, 19), (17.5, 19), (16, 22)], "orange", shade=False)
    i.blush([(10, 20), (21, 20)])
    i.rect(12, 29, 14, 30, "orange", shade=False).rect(18, 29, 20, 30, "orange", shade=False)

@icon("frog", "animals", "garden")
def _(i):
    i.circle(9, 9, 5, "matcha").circle(23, 9, 5, "matcha")
    i.ellipse(16, 19, 14, 10, "matcha")
    i.circle(9, 9, 2.6, "white", shade=False).circle(23, 9, 2.6, "white", shade=False)
    i.dot([(9, 9), (9, 10), (23, 9), (23, 10)], "#3B2A20")
    i.dot([(11, 21), (12, 22), (13, 22), (14, 22), (15, 22), (16, 22), (17, 22), (18, 22), (19, 22), (20, 21)], "#3B2A20")
    i.blush([(6, 18), (7, 18), (25, 18), (26, 18)])
    i.ellipse(16, 26, 8, 2.5, "sage", shade=False)

@icon("panda", "animals")
def _(i):
    i.circle(7, 8, 4.5, "ink").circle(25, 8, 4.5, "ink")
    i.ellipse(16, 18, 13, 11, "white")
    i.ellipse(10.5, 17, 3.5, 4, "ink", shade=False).ellipse(21.5, 17, 3.5, 4, "ink", shade=False)
    i.dot([(11, 16), (11, 17), (21, 16), (21, 17)], "#FFFFFF")
    i.dot([(15, 21), (16, 21)], "#3B2A20"); i.dot([(14, 23), (17, 23), (15, 24), (16, 24)], "#3B2A20")
    i.blush([(7, 22), (25, 22)])

@icon("penguin", "animals", "christmas")
def _(i):
    i.ellipse(16, 17, 11, 13, "slate")
    i.ellipse(16, 20, 8, 9.5, "white", shade=False)
    i.ellipse(12, 12, 3, 3.5, "white", shade=False).ellipse(20, 12, 3, 3.5, "white", shade=False)
    i.ellipse(4.5, 19, 2.5, 6, "slate").ellipse(27.5, 19, 2.5, 6, "slate")
    i.eyes(12, 11, 19, 11, h=2)
    i.poly([(14, 15), (18, 15), (16, 18)], "orange", shade=False)
    i.blush([(10, 16), (22, 16)])
    i.ellipse(11, 30, 3, 1.5, "orange", shade=False).ellipse(21, 30, 3, 1.5, "orange", shade=False)

@icon("pig", "animals")
def _(i):
    i.poly([(5, 11), (7, 3), (13, 8)], "pink").poly([(27, 11), (25, 3), (19, 8)], "pink")
    i.ellipse(16, 18, 13, 11, "pink")
    i.ellipse(16, 21, 5, 3.4, "rose", shade=False)
    i.dot([(14, 21), (18, 21)], "#A8445F")
    i.eyes(10, 15, 21, 15, h=2)
    i.blush([(7, 20), (25, 20)])

@icon("fox", "animals")
def _(i):
    i.poly([(4, 14), (5, 2), (13, 9)], "orange").poly([(28, 14), (27, 2), (19, 9)], "orange")
    i.poly([(3, 12), (29, 12), (26, 21), (16, 29), (6, 21)], "orange")
    i.ellipse(16, 13, 13, 6, "orange")
    i.poly([(6, 18), (14, 20), (16, 28), (8, 23)], "cream", shade=False)
    i.poly([(26, 18), (18, 20), (16, 28), (24, 23)], "cream", shade=False)
    i.poly([(6, 9), (6, 5), (10, 9)], "choco", shade=False, line=False).poly([(26, 9), (26, 5), (22, 9)], "choco", shade=False, line=False)
    i.eyes(10, 14, 21, 14, h=2)
    i.dot([(15, 25), (16, 25), (15, 26), (16, 26)], "#3B2A20")
    i.blush([(8, 18), (23, 18)])

@icon("owl", "animals", "night", "magic")
def _(i):
    i.poly([(5, 4), (11, 8), (21, 8), (27, 4), (28, 14), (27, 24), (16, 30), (5, 24), (4, 14)], "cocoa")
    i.circle(11, 14, 5, "cream", shade=False).circle(21, 14, 5, "cream", shade=False)
    i.circle(11, 14, 2, "ink", shade=False, line=False).circle(21, 14, 2, "ink", shade=False, line=False)
    i.glint([(10, 13), (20, 13)])
    i.poly([(14.5, 18), (17.5, 18), (16, 21)], "orange", shade=False)
    i.ellipse(16, 25, 6, 4, "biscuit", shade=False)
    i.dot([(14, 24), (18, 24), (16, 26)], "#956543")

@icon("puppy", "animals")
def _(i):
    i.ellipse(16, 17, 12, 11, "cream")
    i.ellipse(5, 15, 3.5, 7.5, "cocoa").ellipse(27, 15, 3.5, 7.5, "cocoa")
    i.ellipse(21, 14, 4, 4.5, "biscuit", shade=False)
    i.ellipse(16, 22, 5, 3.5, "white", shade=False)
    i.eyes(11, 15, 20, 15, h=2)
    i.dot([(15, 20), (16, 20), (17, 20), (16, 21)], "#3B2A20")
    i.rect(15, 24, 17, 26, "rose", shade=False)
    i.blush([(8, 19), (24, 19)])
