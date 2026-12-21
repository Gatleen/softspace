# SoftSpace pixel-art generator

Every SoftSpace icon is genuine 32×32 pixel art, placed pixel-by-pixel on a grid
from simple shapes and exported 1:1. Nothing is an illustration run through a
pixelate filter.

```bash
python3 tools/pixel-art/build.py      # needs Python 3 + Pillow (pip install pillow)
```

This regenerates:

- `public/pixel/icons/<name>.png`: each icon, 32×32, transparent
- `public/pixel/softspace-icons.png`: the sprite sheet the app loads (one request)
- `src/lib/pixelIcons.generated.ts`: the typed name → sprite-cell map
- `tools/pixel-art/preview.png`: a labelled 4× contact sheet

## House style (applied automatically by `engine.py`)

- 1px dark-cocoa outline (`#3B2A20`) around each silhouette
- inner "sel-out" lines where one coloured shape overlaps another
- light from the top-left: 1px highlight rim, 2px shade band bottom-right
- 4-tone pastel ramps (highlight / base / shade / line), so about 2–3 visible shades per colour
- hand-placed detail pixels: eyes, blush, glints

## Adding an icon

Add a function to one of the `icons_*.py` files:

```python
@icon("acorn", "garden")              # name, then deck/category tags
def _(i):
    i.ellipse(16, 20, 9, 10, "cocoa")
    i.rect(7, 8, 25, 14, "choco", r=3)
    i.rect(15, 3, 16, 8, "choco", shade=False)
    i.glint([(11, 17), (11, 18)])
```

Then run `build.py`. The new name is immediately type-checked in the app (`<PixelIcon name="acorn" />`).

Naming: `snake_case`. Interface icons use a `ui_` prefix (`ui_home`, `ui_tasks`, …).

Available primitives: `ellipse`, `circle`, `rect` (with rounded corners), `poly`,
`line`, `pixels`, `erase`, `erase_rect`, plus detail helpers `dot`, `eyes`, `blush`, `glint`.
Colour ramps live in `engine.py → RAMPS`.
