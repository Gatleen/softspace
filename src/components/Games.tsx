import { lazy, Suspense, useEffect, useState } from "react";
import PixelIcon, { type PixelIconName } from "./ui/PixelIcon";
import SoftSpaceCard, { type CardTone } from "./ui/SoftSpaceCard";
import PageLoading from "./ui/PageLoading";
import MemoryMatch from "./games/MemoryMatch";
import "./games/games.css";

// Bigger games load on demand
const SnakesLadders = lazy(() => import("./games/SnakesLadders"));
const TicTacToe = lazy(() => import("./games/TicTacToe"));
const PixelSnake = lazy(() => import("./games/PixelSnake"));
const Platformer = lazy(() => import("./games/Platformer"));
const JournalingDice = lazy(() => import("./games/JournalingDice"));

type GameId = "memory" | "snakes-ladders" | "tictactoe" | "snake" | "platformer" | "dice";
const GAMES: { id: GameId; name: string; desc: string; icon: PixelIconName; wash: string; tone: CardTone }[] = [
  { id: "memory", name: "Sticker Match", desc: "10 sticker decks · 3 difficulties", icon: "ui_card_back", wash: "var(--ss-pink-50)", tone: "pink" },
  { id: "platformer", name: "Little Leap", desc: "Hop, stomp and collect berries", icon: "chick", wash: "var(--ss-yellow-50)", tone: "yellow" },
  { id: "snake", name: "Pixel Snake", desc: "Snack, grow, don't bonk", icon: "snake", wash: "var(--ss-matcha-50)", tone: "matcha" },
  { id: "snakes-ladders", name: "Snakes & Ladders", desc: "2–4 players, you or Lumi", icon: "ladder", wash: "var(--ss-blue-50)", tone: "blue" },
  { id: "tictactoe", name: "Tic-Tac-Toe", desc: "Outsmart Lumi or a friend", icon: "ui_tictactoe", wash: "var(--ss-sage-50)", tone: "sage" },
  { id: "dice", name: "Journaling Dice", desc: "Roll for a writing prompt", icon: "ui_dice", wash: "var(--ss-lavender-50)", tone: "lavender" },
];
const LAST_KEY = "softspace_arcade_last";

/** The Cozy Arcade hub: pick a game, play on the right. Remembers your last game. */
export default function Games() {
  const [selected, setSelected] = useState<GameId>(() => {
    try { const v = localStorage.getItem(LAST_KEY) as GameId | null; return v && GAMES.some((g) => g.id === v) ? v : "memory"; } catch { return "memory"; }
  });
  useEffect(() => { try { localStorage.setItem(LAST_KEY, selected); } catch { /* ignore */ } }, [selected]);
  const active = GAMES.find((g) => g.id === selected)!;

  return (
    <div className="ss-arcade">
      <div className="ss-arcade__list" role="tablist" aria-label="Games">
        {GAMES.map((g) => (
          <button key={g.id} role="tab" id={`tab-${g.id}`} aria-controls="arcade-panel" aria-selected={g.id === selected}
            className="ss-gametile" style={{ ["--tile-wash" as string]: g.wash }} onClick={() => setSelected(g.id)}>
            <span className="ss-gametile__icon"><PixelIcon name={g.icon} size={48} /></span>
            <span>
              <span className="ss-gametile__name">{g.name}</span>
              <span className="ss-gametile__desc" style={{ display: "block" }}>{g.desc}</span>
            </span>
          </button>
        ))}
      </div>
      <div id="arcade-panel" role="tabpanel" aria-labelledby={`tab-${selected}`}>
        <SoftSpaceCard icon={active.icon} tone={active.tone} title={active.name} subtitle={active.desc} bodyPadding="18px 18px 20px">
          <Suspense fallback={<PageLoading />}>
            {selected === "memory" && <MemoryMatch />}
            {selected === "snakes-ladders" && <SnakesLadders />}
            {selected === "tictactoe" && <TicTacToe />}
            {selected === "snake" && <PixelSnake />}
            {selected === "platformer" && <Platformer />}
            {selected === "dice" && <JournalingDice />}
          </Suspense>
        </SoftSpaceCard>
      </div>
    </div>
  );
}
