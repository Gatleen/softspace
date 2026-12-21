import { useRef, useState } from "react";
import PixelIcon from "../ui/PixelIcon";
import SoftButton from "../ui/SoftButton";
import { recordGameWon } from "../../lib/achievements";
import { notify } from "../../lib/toast";
import { usePrefersReducedMotion } from "../../lib/useMediaQuery";
import { ALL_PROMPTS, PROMPT_CATEGORIES, JOURNAL_PROMPT_KEY } from "../../lib/journalPrompts";
import { loadJSON, saveJSON } from "../../lib/arcadeStore";
import { shuffle } from "../../lib/memoryGame";
import "./games.css";

type Prompt = (typeof ALL_PROMPTS)[number];
interface Store { category: string; seen: string[]; favourites: string[] }
const KEY = "softspace_journal_dice_v1";
const DEFAULTS: Store = { category: "all", seen: [], favourites: [] };

/** Roll for a prompt. Uses a "shuffle bag", so you see every prompt in a category before any repeats. */
const JournalingDice = () => {
  const [store, setStore] = useState<Store>(() => loadJSON(KEY, DEFAULTS));
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [rolling, setRolling] = useState(false);
  const reduced = usePrefersReducedMotion();
  const last = useRef<string | null>(null);
  const update = (fn: (s: Store) => Store) => setStore((prev) => { const n = fn(prev); saveJSON(KEY, n); return n; });

  const pool = store.category === "favourites"
    ? ALL_PROMPTS.filter((p) => store.favourites.includes(p.text))
    : store.category === "all" ? ALL_PROMPTS : ALL_PROMPTS.filter((p) => p.category === store.category);
  const unseen = pool.filter((p) => !store.seen.includes(p.text));

  const roll = () => {
    if (rolling || pool.length === 0) return;
    setRolling(true);
    setTimeout(() => {
      let bag = unseen.length ? unseen : pool;
      if (bag.length > 1) bag = bag.filter((p) => p.text !== last.current);
      const next = shuffle(bag)[0];
      last.current = next.text;
      setPrompt(next);
      update((s) => {
        const fresh = unseen.length ? s.seen : s.seen.filter((t) => !pool.some((p) => p.text === t)); // bag empty → refill
        return { ...s, seen: [...fresh, next.text] };
      });
      setRolling(false);
      recordGameWon("dice");
    }, reduced ? 0 : 800);
  };

  const isFav = !!prompt && store.favourites.includes(prompt.text);
  const toggleFav = () => prompt && update((s) => ({ ...s, favourites: isFav ? s.favourites.filter((t) => t !== prompt.text) : [...s.favourites, prompt.text] }));

  const copy = async () => {
    if (!prompt) return;
    try {
      await navigator.clipboard.writeText(prompt.text);
      notify({ title: "Prompt copied", body: "Paste it anywhere you like.", icon: "fountain_pen", tone: "matcha", duration: 3500 });
    } catch {
      notify({ title: "Couldn't copy", body: "Your browser blocked clipboard access.", icon: "fountain_pen", tone: "danger", duration: 3500 });
    }
  };

  const writeIt = () => {
    if (!prompt) return;
    try { sessionStorage.setItem(JOURNAL_PROMPT_KEY, prompt.text); } catch { /* ignore */ }
    window.location.hash = "/journal";
  };

  const seenInPool = pool.length - unseen.length;

  return (
    <div className="ss-dice">
      <div className="ss-dice__cats" role="radiogroup" aria-label="Prompt category">
        {[{ id: "all", label: `All (${ALL_PROMPTS.length})`, icon: "ui_dice" as const }, ...PROMPT_CATEGORIES.map((c) => ({ id: c.id, label: c.label, icon: c.icon })),
          { id: "favourites", label: `Favourites (${store.favourites.length})`, icon: "star" as const }].map((c) => (
          <button key={c.id} role="radio" aria-checked={store.category === c.id} className="ss-track" onClick={() => update((s) => ({ ...s, category: c.id }))}>
            <PixelIcon name={c.icon} size={16} /> {c.label}
          </button>
        ))}
      </div>

      <button className={`ss-dice__btn ${rolling ? "is-rolling" : ""}`} onClick={roll} aria-label="Roll the journaling dice" aria-busy={rolling} disabled={pool.length === 0}>
        <PixelIcon name="ui_dice" size={96} />
      </button>

      <div aria-live="polite" style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        {pool.length === 0 ? (
          <div style={{ textAlign: "center", fontWeight: 700, color: "var(--ss-ink-3)" }}>No favourites yet. Star a prompt you love and it'll live here.</div>
        ) : prompt && !rolling ? (
          <div className="ss-dice__prompt" key={prompt.text}>
            <PixelIcon name={prompt.icon} size={48} />
            <h4>{prompt.label}</h4>
            <p>{prompt.text}</p>
          </div>
        ) : !rolling && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--ss-font-display)", fontSize: 26, color: "var(--ss-ink)" }}>Ready to reflect?</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--ss-ink-3)" }}>Tap the dice for a writing prompt.</div>
          </div>
        )}
      </div>

      {prompt && !rolling && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
          <SoftButton onClick={roll} icon="ui_dice">Roll again</SoftButton>
          <SoftButton variant="secondary" icon="star" onClick={toggleFav} aria-pressed={isFav}>{isFav ? "Favourited" : "Favourite"}</SoftButton>
          <SoftButton variant="secondary" onClick={copy}>Copy</SoftButton>
          <SoftButton variant="matcha" icon="ui_journal" onClick={writeIt}>Write it</SoftButton>
        </div>
      )}
      {pool.length > 0 && <div className="ss-dice__count">{seenInPool} of {pool.length} prompts seen{unseen.length === 0 ? " · the bag refills on your next roll" : ""}</div>}
    </div>
  );
};
export default JournalingDice;
