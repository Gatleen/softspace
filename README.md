# SoftSpace

A cozy little digital sanctuary: tasks, journaling, focus sessions, mood check-ins,
learning and money diaries, badges, friends, and a cozy arcade, all wrapped in one
pastel, pixel-art world.

![Pixel-art collection](docs/pixel-art-collection.png)

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm run lint
```

Environment (unchanged from before): create `.env.local` with

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

The Jira sync still runs through the Vercel function in `api/jira-tasks.ts`.

## Project map

| Path | What lives there |
|---|---|
| `src/styles/tokens.css` | **Design tokens**: colours, type, radius, shadow, motion, focus ring, reduced-motion rules |
| `src/theme.ts` | Chakra system wired to the same tokens |
| `src/components/ui/` | Shared kit: `SoftButton`, `SoftSpaceCard`, `Segmented`, `Modal`, `EmptyState`, `ToastHost`, `PixelIcon`, `SectionHeader`, `RoomBanner`, `PageLoading` |
| `src/components/shell/` | App shell (sidebar / mobile tab bar), `PageHeader` |
| `src/lib/routes.ts` | One place that defines every page: label, title, blurb, icon, group, tone |
| `src/lib/useHashRoute.ts` | Hash router: `#/tasks`, `#/games`… (refresh-safe, back-button friendly) |
| `src/lib/pixelIcons.generated.ts` | Auto-generated map of every pixel icon → sprite cell |
| `src/lib/memoryDecks.ts`, `src/lib/memoryGame.ts` | Sticker Match decks, difficulties, scoring and persistence |
| `src/lib/reminderStore.ts` | Shared reminder list + app-wide scheduler |
| `src/lib/ambient.ts` | Focus-mode soundscapes (MP3 if present, otherwise synthesised) |
| `src/lib/toast.ts` | `notify({...})` — friendly toasts from anywhere |
| `public/pixel/` | Pixel art: `icons/*.png` (32×32 each) + `softspace-icons.png` sprite sheet |
| `tools/pixel-art/` | The generator for the whole icon collection (see its README) |

## Using a pixel icon

```tsx
import PixelIcon from "./components/ui/PixelIcon";

<PixelIcon name="matcha_latte" size={32} />          // decorative
<PixelIcon name="ui_trophy" size={48} label="Trophy" /> // meaningful → announced to screen readers
```

Sizes that are multiples of 16 (16, 32, 48, 64…) keep every pixel perfectly square.

## Data & persistence

Supabase tables and columns are untouched. A few things that previously vanished on
refresh now persist **on the device** (localStorage):

| Key | Feature |
|---|---|
| `softspace_sticky_notes_v1` | Sticky notes |
| `softspace_calendar_events_v1` | Calendar moments |
| `softspace_memory_v2` | Sticker Match best scores, stats, in-progress game |
| `softspace_focus_prefs_v1` | Focus length, scene, soundscape, volume |
| `softspace_entered` (session) | Skip the intro after a refresh in the same tab |

See [`docs/REDESIGN.md`](docs/REDESIGN.md) for the full list of changes.

### Games, prompts and the Learning database (update 2)
- The Cozy Arcade has six games: Sticker Match, Little Leap (platformer), Pixel Snake, Snakes & Ladders, Tic-Tac-Toe and Journaling Dice (100 prompts).
- **Learning page error?** Open Supabase → SQL Editor, paste in `supabase/learning_schema.sql` and press Run. The script creates or repairs the Learning tables without deleting data, and it's safe to run more than once.
- Platformer levels are written as text maps in `tools/levels/levels.py`. See `tools/levels/README.md` to regenerate them and to run the solver check.
