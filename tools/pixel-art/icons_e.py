"""UI / navigation icons — same house style, used across the app chrome."""
import math
from engine import Icon
from icons_a import icon, ICONS  # noqa

@icon("ui_home", "ui")
def _(i):
    i.rect(6, 14, 26, 29, "cream")
    i.poly([(2, 15), (16, 3), (30, 15)], "rose")
    i.rect(22, 4, 25, 10, "cocoa")
    i.rect(13, 20, 19, 29, "cocoa", r=1)
    i.rect(8, 17, 11, 20, "sky", shade=False).rect(21, 17, 24, 20, "sky", shade=False)
    i.dot((17, 25), "#FFF2BE")

@icon("ui_tasks", "ui")
def _(i):
    i.rect(5, 4, 26, 29, "white", r=2)
    i.rect(11, 2, 20, 6, "matcha", r=1)
    for k, done in enumerate((True, True, False)):
        y = 10 + k * 6
        i.rect(8, y, 11, y + 3, "matcha" if done else "grey", r=0, shade=False)
        i.line(14, y + 1, 23, y + 1, "grey"); i.line(14, y + 2, 20, y + 2, "grey")
        if done:
            i.dot([(8, y + 1), (9, y + 2), (10, y + 1), (11, y)], "#3B2A20")

@icon("ui_journal", "ui")
def _(i):
    i.rect(7, 4, 26, 28, "cream", r=1)
    i.rect(5, 3, 24, 28, "rose", r=2)
    i.rect(5, 3, 8, 28, "pink", shade=False)
    i.circle(16, 14, 4, "pink", shade=False)
    i.dot([(15, 13), (17, 13), (14, 14), (15, 14), (16, 14), (17, 14), (18, 14), (15, 15), (16, 15), (17, 15), (16, 16)], "#D9637F")
    i.rect(19, 22, 21, 30, "gold", shade=False)

@icon("ui_trophy", "ui")
def _(i):
    i.pixels([(x, y) for y in range(32) for x in range(32)
              if 3.5 <= math.hypot(x + .5 - 7, y + .5 - 11) <= 5.5 and x < 9] +
             [(x, y) for y in range(32) for x in range(32)
              if 3.5 <= math.hypot(x + .5 - 25, y + .5 - 11) <= 5.5 and x > 22], "gold", shade=False)
    i.poly([(7, 4), (25, 4), (24, 13), (19, 19), (13, 19), (8, 13)], "gold")
    i.rect(14, 18, 18, 23, "gold")
    i.rect(9, 23, 23, 29, "cocoa", r=1)
    i.rect(12, 25, 20, 26, "cream", shade=False)
    i.poly([(16, 7), (17, 10), (20, 10), (17.5, 12), (18.5, 15), (16, 13), (13.5, 15), (14.5, 12), (12, 10), (15, 10)], "yellow", shade=False)

@icon("ui_friends", "ui")
def _(i):
    i.circle(10, 11, 6, "peach").ellipse(10, 25, 8, 6, "sky")
    i.circle(22, 13, 6, "cocoa").ellipse(22, 27, 8, 5, "pink")
    i.eyes(8, 10, 12, 10, h=1); i.eyes(20, 12, 24, 12, h=1)
    i.blush([(7, 13), (13, 13), (19, 15), (25, 15)])

@icon("ui_mood", "ui")
def _(i):
    i.circle(16, 16, 13, "yellow")
    i.eyes(11, 12, 20, 12, h=3)
    i.dot([(10, 19), (11, 20), (12, 21), (13, 21), (14, 22), (15, 22), (16, 22), (17, 22), (18, 21), (19, 21), (20, 20), (21, 19)], "#3B2A20")
    i.blush([(7, 17), (8, 17), (23, 17), (24, 17)])
    i.glint([(8, 7), (9, 6)])

@icon("ui_games", "ui")
def _(i):
    i.rect(2, 9, 29, 24, "lavender", r=6)
    i.rect(7, 15, 12, 17, "slate", shade=False); i.rect(9, 13, 10, 19, "slate", shade=False)
    i.circle(22, 14, 1.8, "rose", shade=False).circle(25, 17.5, 1.8, "matcha", shade=False)
    i.circle(19, 17.5, 1.8, "sky", shade=False).circle(22, 21, 1.8, "yellow", shade=False)
    i.glint([(6, 11), (7, 11)])

@icon("ui_coin", "ui")
def _(i):
    i.circle(16, 16, 13, "gold")
    i.circle(16, 16, 9, "yellow", shade=False)
    i.poly([(16, 10), (17.6, 14), (22, 14.4), (18.6, 17), (19.8, 21.4), (16, 19), (12.2, 21.4), (13.4, 17), (10, 14.4), (14.4, 14)], "gold", shade=False)
    i.glint([(8, 9), (8, 10), (9, 8)])

@icon("ui_piggy", "ui")
def _(i):
    i.poly([(9, 10), (11, 4), (15, 9)], "pink")
    i.ellipse(15, 18, 12, 9, "pink")
    i.ellipse(27, 18, 3, 3.4, "rose")
    i.rect(8, 25, 11, 29, "pink").rect(18, 25, 21, 29, "pink")
    i.rect(12, 9, 18, 10, "choco", shade=False)
    i.eyes(21, 15, 21, 15, h=2)
    i.dot([(26, 17), (26, 19)], "#A8445F")
    i.blush([(22, 19)])

@icon("ui_grad_cap", "ui")
def _(i):
    i.poly([(16, 5), (31, 12), (16, 19), (1, 12)], "slate")
    i.poly([(8, 16), (24, 16), (24, 24), (16, 27), (8, 24)], "slate")
    i.line(24, 12, 27, 21, "gold"); i.rect(26, 21, 28, 25, "gold", shade=False)
    i.rect(15, 11, 17, 12, "gold", shade=False)

@icon("ui_alarm", "ui")
def _(i):
    i.circle(7, 6, 4, "rose").circle(25, 6, 4, "rose")
    i.circle(16, 17, 12, "white")
    i.line(8, 28, 6, 30, "rose", w=2); i.line(23, 28, 25, 30, "rose", w=2)
    i.line(16, 17, 16, 10, "ink", w=1); i.line(16, 17, 21, 20, "ink", w=1)
    i.dot([(16, 7), (26, 17), (16, 27), (6, 17)], "#C9C1CD")

@icon("ui_focus", "ui")
def _(i):
    i.rect(6, 2, 25, 5, "cocoa", r=1).rect(6, 26, 25, 29, "cocoa", r=1)
    i.poly([(8, 5), (23, 5), (23, 9), (17, 15), (17, 16), (23, 22), (23, 26), (8, 26), (8, 22), (14, 16), (14, 15), (8, 9)], "glass")
    i.poly([(10, 8), (21, 8), (16, 13)], "pink", shade=False)
    i.poly([(10, 25), (21, 25), (21, 23), (16, 19), (10, 23)], "pink", shade=False)
    i.pixels([(15, 16), (16, 17), (15, 18)], "pink")

@icon("ui_music", "ui")
def _(i):
    i.circle(16, 16, 13, "ink")
    i.circle(16, 16, 5.5, "pink", shade=False)
    i.circle(16, 16, 1.5, "white", shade=False, line=False)
    i.pixels([(x, y) for y in range(32) for x in range(32) if 9 < math.hypot(x + .5 - 16, y + .5 - 16) < 10.2 and x < 16 and y < 16], "slate")
    i.glint([(9, 8), (8, 9)])

@icon("ui_weather", "ui")
def _(i):
    for k in range(8):
        a = k * math.pi / 4
        i.line(11 + 7 * math.cos(a), 11 + 7 * math.sin(a), 11 + 10 * math.cos(a), 11 + 10 * math.sin(a), "gold")
    i.circle(11, 11, 5.5, "yellow")
    i.circle(16, 22, 5, "white").circle(23, 19, 6, "white").rect(12, 21, 29, 27, "white", r=3)

@icon("ui_lock", "ui")
def _(i):
    i.pixels([(x, y) for y in range(32) for x in range(32) if y < 15 and 5 <= math.hypot(x + .5 - 16, y + .5 - 12) <= 7.5], "grey", shade=False)
    i.rect(6, 13, 25, 29, "gold", r=2)
    i.rect(15, 18, 16, 24, "cocoa", shade=False)
    i.circle(16, 19, 2, "cocoa", shade=False)

@icon("ui_plus", "ui")
def _(i):
    i.rect(12, 4, 19, 27, "matcha", r=2).rect(4, 12, 27, 19, "matcha", r=2)
    i.glint([(13, 6), (13, 7)])

@icon("ui_check", "ui")
def _(i):
    i.circle(16, 16, 13, "matcha")
    i.pixels([(9, 16), (10, 17), (11, 18), (12, 19), (13, 20), (14, 19), (15, 18), (16, 17), (17, 16), (18, 15), (19, 14), (20, 13), (21, 12), (22, 11),
              (9, 15), (10, 16), (11, 17), (12, 18), (13, 19), (14, 18), (15, 17), (16, 16), (17, 15), (18, 14), (19, 13), (20, 12), (21, 11), (22, 10)], "white")

@icon("ui_card_back", "ui")
def _(i):
    i.rect(4, 1, 27, 30, "pink", r=3)
    i.rect(7, 4, 24, 27, "rose", r=2, shade=False)
    i.pixels([(x, y) for y in range(5, 27) for x in range(8, 24) if (x + y) % 4 == 0], "pink")
    i.circle(16, 16, 4.5, "cream", shade=False)
    i.dot([(15, 15), (17, 15), (14, 16), (15, 16), (16, 16), (17, 16), (18, 16), (15, 17), (16, 17), (17, 17), (16, 18)], "#F590A8")

@icon("ui_dice", "ui")
def _(i):
    i.poly([(16, 3), (29, 9), (16, 15), (3, 9)], "white")
    i.poly([(3, 9), (16, 15), (16, 30), (3, 23)], "pink")
    i.poly([(29, 9), (16, 15), (16, 30), (29, 23)], "rose")
    i.dot([(15, 8), (16, 8), (15, 9), (16, 9)], "#C4708F")
    for (x, y) in [(7, 15), (11, 20), (8, 22), (11, 16)][:2] + [(9, 18)]:
        i.dot([(x, y), (x + 1, y)], "#FFFFFF")
    for (x, y) in [(19, 18), (22, 20), (25, 17), (19, 24), (25, 23), (22, 25)]:
        i.dot([(x, y), (x + 1, y)], "#FFFFFF")
