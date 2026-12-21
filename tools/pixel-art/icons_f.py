"""Arcade icons — game tiles and in-game sprites."""
import math
from engine import Icon
from icons_a import icon, ICONS  # noqa

@icon("snake", "arcade", "garden")
def _(i):
    pts = set()
    for t in range(600):
        u = t / 600
        x = 5 + u * 20
        y = 22 + 5 * math.sin(u * math.pi * 2.2)
        for dx in (-2, -1, 0, 1, 2):
            for dy in (-2, -1, 0, 1, 2):
                if dx * dx + dy * dy <= 5:
                    pts.add((int(x) + dx, int(y) + dy))
    i.pixels(sorted(pts), "matcha", shade=True)
    i.circle(25, 13, 5.5, "matcha")
    i.pixels([(x, y) for (x, y) in pts if (x + y) % 5 == 0 and y > 18], "leaf")
    i.eyes(23, 11, 27, 11, h=2)
    i.blush([(22, 15), (28, 15)])
    i.pixels([(30, 16), (31, 15), (31, 17)], "rose")

@icon("ladder", "arcade")
def _(i):
    i.rect(6, 2, 9, 30, "biscuit")
    i.rect(22, 2, 25, 30, "biscuit")
    for y in (6, 12, 18, 24):
        i.rect(9, y, 22, y + 2, "cocoa")
    i.glint([(7, 4), (7, 5), (23, 4)])

@icon("flag", "arcade")
def _(i):
    i.rect(7, 3, 9, 29, "grey")
    i.poly([(10, 4), (27, 9), (10, 16)], "rose")
    i.circle(8, 3, 2.2, "gold")
    i.ellipse(8, 29, 6, 2, "leaf")
    i.dot([(13, 8), (14, 9)], "#FFE6EF")

@icon("apple", "arcade", "sweet")
def _(i):
    i.circle(11, 18, 8.5, "red").circle(21, 18, 8.5, "red")
    i.ellipse(16, 23, 10, 6.5, "red")
    i.rect(15, 5, 16, 11, "choco", shade=False)
    i.ellipse(21, 7, 4.5, 2.4, "leaf")
    i.glint([(9, 13), (9, 14), (10, 12)])

@icon("ui_tictactoe", "ui", "arcade")
def _(i):
    i.rect(2, 2, 29, 29, "cream", r=4)
    i.rect(11, 5, 12, 26, "biscuit", shade=False).rect(19, 5, 20, 26, "biscuit", shade=False)
    i.rect(5, 11, 26, 12, "biscuit", shade=False).rect(5, 19, 26, 20, "biscuit", shade=False)
    for (x, y) in ((7, 7), (23, 15), (7, 23)):
        i.line(x - 2, y - 2, x + 2, y + 2, "rose", w=2); i.line(x - 2, y + 2, x + 2, y - 2, "rose", w=2)
    for (cx, cy) in ((15.5, 15.5), (23.5, 23.5), (23.5, 7.5)):
        i.pixels([(x, y) for y in range(32) for x in range(32) if 1.6 <= math.hypot(x + .5 - cx, y + .5 - cy) <= 3.2], "matcha", shade=False)

@icon("spike", "arcade")
def _(i):
    for k in range(3):
        x0 = 2 + k * 9.5
        i.poly([(x0, 30), (x0 + 4.75, 14), (x0 + 9.5, 30)], "grey")
    i.rect(1, 29, 30, 30, "slate", shade=False)
