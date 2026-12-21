import { useRef, useState } from "react";
import PixelIcon, { type PixelIconName } from "../ui/PixelIcon";
import SoftButton from "../ui/SoftButton";
import { recordGameWon } from "../../lib/achievements";
import { notify } from "../../lib/toast";
import { usePrefersReducedMotion } from "../../lib/useMediaQuery";
import "./games.css";

const PROMPTS: { text: string; icon: PixelIconName }[] = [
  { text: "Draw your current mood as a pixel character.", icon: "pencil" },
  { text: "Write 3 small wins from today.", icon: "star" },
  { text: "Write a love letter to your future self.", icon: "envelope" },
  { text: "What is one thing that made you smile today?", icon: "ui_mood" },
  { text: "Reflect on one thing you're proud of.", icon: "ui_trophy" },
  { text: "Describe your ideal cozy corner.", icon: "teacup" },
  { text: "Who made your week a little brighter, and how?", icon: "heart" },
  { text: "What would you tell yourself one year ago?", icon: "crescent_moon" },
  { text: "List five tiny things you're grateful for right now.", icon: "sunflower" },
  { text: "What's something you'd like to learn this month?", icon: "open_book" },
  { text: "Describe a perfect slow Sunday, hour by hour.", icon: "croissant" },
  { text: "What does 'rest' look like for you this week?", icon: "cloud" },
];

const JournalingDice = () => {
  const [prompt, setPrompt] = useState<(typeof PROMPTS)[number] | null>(null);
  const [rolling, setRolling] = useState(false);
  const last = useRef(-1);
  const reduced = usePrefersReducedMotion();

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    setTimeout(() => {
      let n = Math.floor(Math.random() * PROMPTS.length);
      if (n === last.current) n = (n + 1) % PROMPTS.length;
      last.current = n;
      setPrompt(PROMPTS[n]);
      setRolling(false);
      recordGameWon("dice");
    }, reduced ? 0 : 800);
  };

  const copy = async () => {
    if (!prompt) return;
    try {
      await navigator.clipboard.writeText(prompt.text);
      notify({ title: "Prompt copied", body: "Paste it into a new journal entry.", icon: "fountain_pen", tone: "matcha", duration: 3500 });
    } catch {
      notify({ title: "Couldn't copy", body: "Your browser blocked clipboard access.", icon: "fountain_pen", tone: "danger", duration: 3500 });
    }
  };

  return (
    <div className="ss-dice">
      <button className={`ss-dice__btn ${rolling ? "is-rolling" : ""}`} onClick={roll} aria-label="Roll the journaling dice" aria-busy={rolling}>
        <PixelIcon name="ui_dice" size={96} />
      </button>
      <div aria-live="polite" style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        {prompt && !rolling ? (
          <div className="ss-dice__prompt" key={prompt.text}>
            <PixelIcon name={prompt.icon} size={48} />
            <h4>Today's prompt</h4>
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
          <SoftButton variant="secondary" onClick={copy}>Copy prompt</SoftButton>
          <SoftButton variant="matcha" icon="ui_journal" onClick={() => { window.location.hash = "/journal"; }}>Write it</SoftButton>
        </div>
      )}
    </div>
  );
};
export default JournalingDice;
