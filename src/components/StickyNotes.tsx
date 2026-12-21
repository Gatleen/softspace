import { useState, type Dispatch, type SetStateAction } from "react";
import { X } from "lucide-react";
import SoftSpaceCard from "./ui/SoftSpaceCard";
import SoftButton from "./ui/SoftButton";
import EmptyState from "./ui/EmptyState";
import PixelIcon, { isPixelIconName, type PixelIconName } from "./ui/PixelIcon";
import { recordStickyNoteAdded } from "../lib/achievements";
import type { StickyNote } from "../lib/useStickyNotes";
import "./sticky.css";

const PALETTES = [
  { bg: "var(--ss-yellow-50)", tape: "var(--ss-yellow)", label: "Lemon" },
  { bg: "var(--ss-pink-50)", tape: "var(--ss-pink)", label: "Rose" },
  { bg: "var(--ss-matcha-50)", tape: "var(--ss-matcha)", label: "Matcha" },
  { bg: "var(--ss-blue-50)", tape: "var(--ss-blue)", label: "Sky" },
  { bg: "var(--ss-lavender-50)", tape: "var(--ss-lavender)", label: "Lavender" },
];
const STICKERS: PixelIconName[] = ["heart", "star", "strawberry", "matcha_latte", "cat", "sunflower", "ribbon_bow", "crescent_moon"];

/** Map notes saved by older versions (Chakra tokens / old hexes) onto the new palette. */
const resolvePalette = (color: string) => {
  const legacy: Record<string, string> = {
    "pink.100": "Rose", "purple.100": "Lavender", "blue.100": "Sky", "green.100": "Matcha", "yellow.100": "Lemon", "orange.100": "Lemon",
    "#fffde7": "Lemon", "#fff3e0": "Lemon", "var(--ss-pink-50)": "Rose", "var(--ss-lavender-50)": "Lavender", "var(--ss-blue-50)": "Sky", "var(--ss-matcha-50)": "Matcha",
  };
  return PALETTES.find((p) => p.bg === color) ?? PALETTES.find((p) => p.label === legacy[color]) ?? PALETTES[0];
};

type Note = StickyNote & { sticker?: string };
interface Props { notes: Note[]; setNotes: Dispatch<SetStateAction<Note[]>> }

const StickyNotes = ({ notes, setNotes }: Props) => {
  const [text, setText] = useState("");
  const [palette, setPalette] = useState(PALETTES[0]);
  const [sticker, setSticker] = useState<PixelIconName>("heart");

  const add = () => {
    if (!text.trim()) return;
    setNotes((prev) => [{ id: Date.now(), text: text.trim(), bgColor: palette.bg, textColor: "ink", sticker }, ...prev]);
    setText("");
    recordStickyNoteAdded();
  };
  const remove = (id: number) => setNotes((prev) => prev.filter((n) => n.id !== id));

  return (
    <SoftSpaceCard icon="sticky_note" tone="yellow" title="Sticky Notes" subtitle="Little reminders to self" bodyPadding="14px 16px 18px"
      badge={notes.length ? `${notes.length} pinned` : undefined}>
      <form className="ss-sticky ss-sticky--compose" style={{ background: palette.bg, ["--tape" as string]: palette.tape }}
        onSubmit={(e) => { e.preventDefault(); add(); }}>
        <span className="ss-sticky__tape" aria-hidden />
        <label htmlFor="sticky-new" className="ss-sr-only">New sticky note</label>
        <textarea id="sticky-new" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write something kind…"
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) add(); }} />
        <div className="ss-sticky__row">
          <div className="ss-sticky__stickers" role="radiogroup" aria-label="Sticker">
            {STICKERS.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={s === sticker} aria-label={s.replace(/_/g, " ")} onClick={() => setSticker(s)}>
                <PixelIcon name={s} size={24} />
              </button>
            ))}
          </div>
          <SoftButton type="submit" size="sm" icon="ui_plus" disabled={!text.trim()}>Pin</SoftButton>
        </div>
      </form>

      <div className="ss-sticky__colors" role="radiogroup" aria-label="Note colour">
        {PALETTES.map((p) => (
          <button key={p.label} type="button" role="radio" aria-checked={p.label === palette.label} aria-label={p.label}
            style={{ background: p.bg, ["--ring" as string]: p.tape }} onClick={() => setPalette(p)} />
        ))}
      </div>

      {notes.length === 0 ? (
        <EmptyState icon="sticky_note" size={32} title="No notes yet" text="Pin your first little reminder above." />
      ) : (
        <div className="ss-sticky__grid">
          {notes.map((note, i) => {
            const p = resolvePalette(note.bgColor);
            return (
              <article key={note.id} className="ss-sticky" style={{ background: p.bg, ["--tape" as string]: p.tape, ["--tilt" as string]: `${[-1.6, 1.2, -0.8, 1.8][i % 4]}deg` }}>
                <span className="ss-sticky__tape" aria-hidden />
                {isPixelIconName(note.sticker) && <PixelIcon name={note.sticker} size={24} className="ss-sticky__sticker" />}
                <p>{note.text}</p>
                <button className="ss-sticky__del" aria-label="Delete note" onClick={() => remove(note.id)}><X size={14} /></button>
              </article>
            );
          })}
        </div>
      )}
    </SoftSpaceCard>
  );
};

export default StickyNotes;
