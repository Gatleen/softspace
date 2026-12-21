import { useState } from "react";
import PixelIcon, { type PixelIconName } from "./ui/PixelIcon";
import SoftSpaceCard from "./ui/SoftSpaceCard";
import MemoryMatch from "./games/MemoryMatch";
import JournalingDice from "./games/JournalingDice";
import "./games/games.css";

type GameId = "memory" | "dice";
const GAMES: { id: GameId; name: string; desc: string; icon: PixelIconName; wash: string }[] = [
  { id: "memory", name: "Sticker Match", desc: "10 sticker decks · 3 difficulties", icon: "ui_card_back", wash: "var(--ss-pink-50)" },
  { id: "dice", name: "Journaling Dice", desc: "Roll for a writing prompt", icon: "ui_dice", wash: "var(--ss-lavender-50)" },
];

/** The Cozy Arcade hub: pick a game on the left, play on the right. */
export default function Games() {
  const [selected, setSelected] = useState<GameId>("memory");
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
        <div className="ss-card" style={{ padding: 14, display: "flex", gap: 10, alignItems: "center" }}>
          <img src="/Llama1.png" alt="" width={56} height={56} style={{ objectFit: "contain" }} />
          <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: "var(--ss-ink-2)" }}>
            Lumi says: little breaks help big brains. Have fun!
          </p>
        </div>
      </div>
      <div id="arcade-panel" role="tabpanel" aria-labelledby={`tab-${selected}`}>
        <SoftSpaceCard icon={active.icon} tone={selected === "memory" ? "pink" : "lavender"} title={active.name} subtitle={active.desc} bodyPadding="18px 18px 20px">
          {selected === "memory" ? <MemoryMatch /> : <JournalingDice />}
        </SoftSpaceCard>
      </div>
    </div>
  );
}
