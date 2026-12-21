# Little Leap levels

Maps live in `levels.py` (legend at the top of the file). After editing:

```bash
python3 tools/levels/levels.py          # quick grid check + exports src/lib/platformerLevels.ts
# Optional: prove each level is beatable with the real game physics (beam-search bot)
npx esbuild tools/levels/verify-levels.ts --bundle --platform=node --outfile=/tmp/verify.cjs && node /tmp/verify.cjs
npx esbuild tools/levels/verify-berries.ts --bundle --platform=node --outfile=/tmp/berries.cjs && node /tmp/berries.cjs
```

Jumps reach about 3 tiles up and 4–5 tiles across; mushroom springs reach about 7 tiles up.
