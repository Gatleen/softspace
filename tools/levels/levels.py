"""Little Leap level maps + a reachability check (can the flag be reached?)."""
# Legend: # ground  = brick  - cloud (one-way)  s spikes  o strawberry  e snail  ^ spring  P player  F flag
L1 = [  # Sunny Meadow
"                                                                         ",
"                                                                         ",
"                                                                         ",
"                                                                         ",
"                                                                         ",
"                                                                         ",
"                                                                         ",
"                                o o                                      ",
"                               =====                     o o             ",
"                                                        =====            ",
"                            ===                                    o    F",
"                         o o                  o                  ===   ##",
"              o         =====           ##                   o        ###",
"        o    ===                  o    ###        e      ##        o ####",
" P              e          ##        ####           ####      ##   ##### ",
"#########################  ####  ###########   ########################  ",
"#########################  ####  ###########   ########################  ",
]
L2 = [  # Blossom Garden
"                                                                                  ",
"                                                                                  ",
"                                                                                  ",
"                                                                                  ",
"                                                                                  ",
"                                                     o o o                        ",
"                                       o o          -------  o o                  ",
"                          o           -----                 ----          o      F",
"                         ---                  o       ---                ===    ##",
"               o o                           ---                    o           ##",
"              -----            o                   ---   e         ---    e   ### ",
"     o                        ---                      =====              ======= ",
" P          e                  ss                ==               ss              ",
"######   ##########   ###  #########  ####   ######   ######   ######  ##        #",
"######   ##########   ###  #########  ####   ######   ######   ######  ##        #",
"######   ##########   ###  #########  ####   ######   ######   ######  ##ssssssss#",
"######   ##########   ###  #########  ####   ######   ######   ######  ###########",
]
L3 = [  # Starry Night
"                                                                                          ",
"                                              o o o                                       ",
"                                             -------                                     F",
"                                                                                        ##",
"                                                                             o o        ##",
"                                         o              o o                 ----       ###",
"                          o o           ---            -----                           ###",
"              o          -----                                                ======   ###",
"             ---                 e                               ===                      ",
"                               =====            ^          e                              ",
"      o             o                         =====      ======                           ",
"     ===           ---                ss                                o                 ",
" P          ^              e         ====                                   ^             ",
"########  ######   ###  #######   ###########  ##   ########   ##  ##########             ",
"########  ######   ###  #######   ###########  ##   ########   ##  ##########             ",
"########ssssssss   ###ss#######sss###########ss##   ########sss##ss##########             ",
"##################################################################################        ",
]
LEVELS = [("Sunny Meadow", L1), ("Blossom Garden", L2), ("Starry Night", L3)]

def check(name, rows):
    W = max(len(r) for r in rows); H = len(rows)
    g = [r.ljust(W) for r in rows]
    assert H == 17, (name, H)
    solid = lambda x, y: 0 <= y < H and 0 <= x < W and g[y][x] in "#=-"
    empty = lambda x, y: not (0 <= y < H and 0 <= x < W) or g[y][x] in " oePF^"
    # standable cells: empty cell with solid below (or spring below / on spring)
    stand = set()
    for y in range(H - 1):
        for x in range(W):
            if empty(x, y) and g[y][x] != "^" and (solid(x, y + 1) or g[y + 1][x] == "^") and g[y + 1][x] != "s":
                stand.add((x, y))
            if g[y][x] == "^": stand.add((x, y - 1))
    P = next((x, y) for y in range(H) for x in range(W) if g[y][x] == "P")
    F = next((x, y) for y in range(H) for x in range(W) if g[y][x] == "F")
    springs = {(x, y - 1) for y in range(H) for x in range(W) if g[y][x] == "^"}
    from collections import deque
    seen = {P}; q = deque([P])
    while q:
        x, y = q.popleft()
        up = 6 if (x, y) in springs or (x, y + 1) in [(sx, sy + 1) for sx, sy in springs] else 2
        for nx, ny in stand:
            if (nx, ny) in seen: continue
            dx, dy = abs(nx - x), ny - y
            if dx <= 4 and -up <= dy <= 12 and (dy > 0 or dx <= 4):
                seen.add((nx, ny)); q.append((nx, ny))
    reach = any(abs(F[0] - x) <= 1 and abs(F[1] - y) <= 1 for x, y in seen)
    berries = sum(r.count("o") for r in g)
    print(f"{name}: {W}x{H}  berries={berries} snails={sum(r.count('e') for r in g)} reachable_flag={reach}")
    return reach

if __name__ == "__main__":
    ok = all(check(n, r) for n, r in LEVELS)
    print("ALL OK" if ok else "PROBLEM")

def export(path):
    themes = ["meadow", "garden", "night"]
    out = ["// AUTO-GENERATED by tools/levels/levels.py — edit the maps there, then run it.",
           "// Legend: # ground  = brick  - cloud (one-way)  s spikes  o strawberry  e snail  ^ spring  P player  F flag",
           "export interface LevelDef { name: string; theme: \"meadow\" | \"garden\" | \"night\"; map: string[] }",
           "export const LEVELS: LevelDef[] = ["]
    for (name, rows), theme in zip(LEVELS, themes):
        W = max(len(r) for r in rows)
        out.append(f'  {{ name: "{name}", theme: "{theme}", map: [')
        out += [f'    "{r.ljust(W)}",' for r in rows]
        out.append("  ] },")
    out.append("];\n")
    open(path, "w").write("\n".join(out))

if __name__ == "__main__":
    import os
    export(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "lib", "platformerLevels.ts"))
    print("exported")
