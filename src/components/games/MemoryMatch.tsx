import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import PixelIcon from "../ui/PixelIcon";
import SoftButton from "../ui/SoftButton";
import Segmented from "../ui/Segmented";
import { MEMORY_DECKS, DIFFICULTIES, deckById, type DeckId, type Difficulty, type MemoryDeck } from "../../lib/memoryDecks";
import {
  buildBoard, scoreGame, formatTime, loadStore, saveStore, bestKey,
  type MemCard, type MemoryStore, type ScoreBreakdown,
} from "../../lib/memoryGame";
import { recordGameWon } from "../../lib/achievements";
import { notify } from "../../lib/toast";
import { useMediaQuery, usePrefersReducedMotion } from "../../lib/useMediaQuery";
import "./games.css";

type Phase = "setup" | "playing" | "won";
const MISMATCH_MS = 850;

const deckStyle = (deck: MemoryDeck): CSSProperties => ({
  ["--deck-back" as string]: deck.back,
  ["--deck-pattern" as string]: deck.pattern,
  ["--deck-wash" as string]: deck.wash,
});

const prettyName = (icon: string) => icon.replace(/^ui_/, "").replace(/_/g, " ");

/** A single flippable card. */
const Card = ({
  card, index, faceUp, matched, wrong, deck, iconSize, onFlip, onKey, btnRef, disabled,
}: {
  card: MemCard; index: number; faceUp: boolean; matched: boolean; wrong: boolean; deck: MemoryDeck; iconSize: number;
  onFlip: (i: number) => void; onKey: (e: KeyboardEvent<HTMLButtonElement>, i: number) => void;
  btnRef: (el: HTMLButtonElement | null) => void; disabled: boolean;
}) => (
  <button
    ref={btnRef}
    className={`ss-mcard ${faceUp ? "is-up" : ""} ${matched ? "is-matched" : ""} ${wrong ? "is-wrong" : ""}`}
    onClick={() => onFlip(index)}
    onKeyDown={(e) => onKey(e, index)}
    aria-label={faceUp || matched ? `${prettyName(card.icon)}${matched ? ", matched" : ""}` : `Card ${index + 1}, face down`}
    aria-pressed={faceUp || matched}
    aria-disabled={disabled || matched || undefined}
    style={{ animationDelay: `${(index % 12) * 25}ms` }}
  >
    <span className="ss-mcard__inner">
      <span className="ss-mcard__face ss-mcard__back" aria-hidden>
        <span className="ss-mcard__emblem"><PixelIcon name={deck.cover} size={iconSize >= 64 ? 32 : 24} /></span>
      </span>
      <span className="ss-mcard__face ss-mcard__front" aria-hidden>
        <PixelIcon name={card.icon} size={iconSize} />
        {matched && <span className="ss-mcard__sparkle"><PixelIcon name="sparkle" size={16} /></span>}
      </span>
    </span>
  </button>
);

/** Falling deck icons on win. */
const makeConfetti = (icons: string[]) => Array.from({ length: 26 }, (_, i) => ({
  left: Math.random() * 100,
  delay: Math.random() * 0.8,
  dur: 2.2 + Math.random() * 1.4,
  dx: (Math.random() - 0.5) * 160,
  rot: (Math.random() - 0.5) * 720,
  icon: icons[i % icons.length],
}));
const Confetti = ({ icons }: { icons: string[] }) => {
  const [bits] = useState(() => makeConfetti(icons));
  return (
    <div className="ss-confetti" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, ["--dx" as string]: `${b.dx}px`, ["--rot" as string]: `${b.rot}deg` }}>
          <PixelIcon name={b.icon as never} size={32} />
        </span>
      ))}
    </div>
  );
};

const Stars = ({ n }: { n: number }) => (
  <div className="ss-stars" aria-label={`${n} out of 3 stars`}>
    {[1, 2, 3].map((k) => (
      <span key={k} className={k <= n ? "is-on" : ""} style={{ animationDelay: `${0.2 + k * 0.18}s` }}>
        <PixelIcon name="star" size={48} />
      </span>
    ))}
  </div>
);

export default function MemoryMatch() {
  const [store, setStore] = useState<MemoryStore>(loadStore);
  const [phase, setPhase] = useState<Phase>("setup");
  const [deckId, setDeckId] = useState<DeckId>(store.last.deck);
  const [difficulty, setDifficulty] = useState<Difficulty>(store.last.difficulty);

  const [cards, setCards] = useState<MemCard[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrong, setWrong] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [locked, setLocked] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [result, setResult] = useState<{ score: ScoreBreakdown; newBest: boolean; prevBest?: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  const [gameId, setGameId] = useState(0);

  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timers = useRef<number[]>([]);
  const narrow = useMediaQuery("(max-width: 640px)");
  const reduced = usePrefersReducedMotion();

  const deck = deckById(deckId);
  const cfg = DIFFICULTIES[difficulty];
  const cols = narrow ? cfg.mobileCols : cfg.cols;
  const iconSize = narrow ? (difficulty === "easy" ? 48 : 32) : difficulty === "hard" ? 48 : 64;

  const persist = useCallback((fn: (s: MemoryStore) => MemoryStore) => {
    setStore((prev) => { const next = fn(prev); saveStore(next); return next; });
  }, []);

  const clearTimers = () => { timers.current.forEach((t) => clearTimeout(t)); timers.current = []; };
  useEffect(() => () => clearTimers(), []);

  // ── timer: runs only while playing, after the first flip, and while the tab is visible
  useEffect(() => {
    if (phase !== "playing" || !running) return;
    const id = window.setInterval(() => { if (!document.hidden) setSeconds((s) => s + 1); }, 1000);
    return () => clearInterval(id);
  }, [phase, running]);

  // ── autosave the board so you can leave and come back
  useEffect(() => {
    if (phase !== "playing" || cards.length === 0 || matched.size === cards.length) return;
    // write straight to storage (no React state) — the setup screen re-reads it when shown
    saveStore({ ...loadStore(), inProgress: { deck: deckId, difficulty, cards, matched: [...matched], moves, seconds, streak, bestStreak } });
  }, [phase, cards, matched, moves, seconds, streak, bestStreak, deckId, difficulty]);

  const toSetup = () => { setRunning(false); setStore(loadStore()); setPhase("setup"); };

  const startGame = useCallback((d: DeckId = deckId, diff: Difficulty = difficulty) => {
    clearTimers();
    const board = buildBoard(d, diff);
    setDeckId(d); setDifficulty(diff);
    setCards(board); setFlipped([]); setMatched(new Set()); setWrong([]);
    setMoves(0); setSeconds(0); setRunning(false); setLocked(false);
    setStreak(0); setBestStreak(0); setResult(null); setAnnounce("New game started.");
    setGameId((g) => g + 1);
    setPhase("playing");
    persist((s) => ({ ...s, last: { deck: d, difficulty: diff }, stats: { ...s.stats, played: s.stats.played + 1 } }));
    const peekMs = DIFFICULTIES[diff].peekMs;
    if (peekMs && !reduced) {
      setPeeking(true); setLocked(true);
      timers.current.push(window.setTimeout(() => { setPeeking(false); setLocked(false); }, peekMs));
    } else setPeeking(false);
    timers.current.push(window.setTimeout(() => btnRefs.current[0]?.focus({ preventScroll: true }), 60));
  }, [deckId, difficulty, persist, reduced]);

  const resumeGame = () => {
    const g = store.inProgress;
    if (!g) return;
    clearTimers();
    setDeckId(g.deck); setDifficulty(g.difficulty);
    setCards(g.cards); setMatched(new Set(g.matched)); setFlipped([]); setWrong([]);
    setMoves(g.moves); setSeconds(g.seconds); setStreak(g.streak); setBestStreak(g.bestStreak);
    setRunning(g.moves > 0); setLocked(false); setPeeking(false); setResult(null);
    setPhase("playing");
  };

  const discardSaved = () => persist((s) => ({ ...s, inProgress: null }));

  const finish = useCallback((finalMoves: number, finalBestStreak: number) => {
    setRunning(false);
    const score = scoreGame({ pairs: cfg.pairs, moves: finalMoves, seconds, bestStreak: finalBestStreak, difficulty });
    const key = bestKey(deckId, difficulty);
    const prev = store.best[key];
    const newBest = !prev || score.total > prev.score;
    persist((s) => ({
      ...s,
      inProgress: null,
      stats: { ...s.stats, won: s.stats.won + 1 },
      best: newBest ? { ...s.best, [key]: { score: score.total, moves: finalMoves, seconds, stars: score.stars, date: new Date().toISOString() } } : s.best,
    }));
    setResult({ score, newBest, prevBest: prev?.score });
    timers.current.push(window.setTimeout(() => setPhase("won"), reduced ? 0 : 650));
    setAnnounce(`You matched them all in ${finalMoves} moves. Score ${score.total}.`);
    recordGameWon("memory", { difficulty, deck: deckId });
    if (newBest && prev) notify({ kicker: "New best!", title: `${deck.name} · ${cfg.label}`, body: `${score.total} points (was ${prev.score})`, icon: "ui_trophy", tone: "yellow" });
  }, [cfg, seconds, difficulty, deckId, store.best, persist, reduced, deck.name]);

  const flip = (idx: number) => {
    if (phase !== "playing" || locked || peeking) return;
    if (flipped.includes(idx) || matched.has(idx)) return;
    if (!running) setRunning(true);
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length < 2) return;

    const newMoves = moves + 1;
    setMoves(newMoves);
    const [a, b] = next;
    if (cards[a].icon === cards[b].icon) {
      const m = new Set(matched); m.add(a); m.add(b);
      const s = streak + 1; const bs = Math.max(bestStreak, s);
      setMatched(m); setFlipped([]); setStreak(s); setBestStreak(bs);
      setAnnounce(`Match! ${prettyName(cards[a].icon)}. ${m.size / 2} of ${cfg.pairs} pairs.`);
      if (m.size === cards.length) finish(newMoves, bs);
    } else {
      setLocked(true); setStreak(0); setWrong(next);
      setAnnounce(`No match: ${prettyName(cards[a].icon)} and ${prettyName(cards[b].icon)}.`);
      timers.current.push(window.setTimeout(() => { setFlipped([]); setWrong([]); setLocked(false); }, MISMATCH_MS));
    }
  };

  // ── arrow-key navigation across the grid
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
    if (e.key in map) {
      e.preventDefault();
      const n = i + map[e.key];
      if (n >= 0 && n < cards.length) btnRefs.current[n]?.focus();
    } else if (e.key === "Home") { e.preventDefault(); btnRefs.current[0]?.focus(); }
    else if (e.key === "End") { e.preventDefault(); btnRefs.current[cards.length - 1]?.focus(); }
  };

  const pairsFound = matched.size / 2;
  const best = store.best[bestKey(deckId, difficulty)];

  // ════════════════════════════ SETUP ════════════════════════════
  if (phase === "setup") {
    const saved = store.inProgress;
    return (
      <div className="ss-mm-setup">
        {saved && (
          <div className="ss-resume" role="status">
            <PixelIcon name={deckById(saved.deck).cover} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>Game in progress</b>
              <div>{deckById(saved.deck).name} · {DIFFICULTIES[saved.difficulty].label} · {saved.matched.length / 2}/{DIFFICULTIES[saved.difficulty].pairs} pairs · {formatTime(saved.seconds)}</div>
            </div>
            <SoftButton size="sm" variant="matcha" onClick={resumeGame}>Resume</SoftButton>
            <SoftButton size="sm" variant="ghost" onClick={discardSaved}>Discard</SoftButton>
          </div>
        )}

        <div className="ss-label" id="deck-label">1 · Choose a sticker deck</div>
        <div className="ss-decks" role="radiogroup" aria-labelledby="deck-label">
          {MEMORY_DECKS.map((d) => {
            const b = store.best[bestKey(d.id, difficulty)];
            const sel = d.id === deckId;
            return (
              <button key={d.id} role="radio" aria-checked={sel} className="ss-deck" style={deckStyle(d)} onClick={() => setDeckId(d.id)}>
                <span className="ss-deck__back"><PixelIcon name={d.cover} size={32} /></span>
                <span className="ss-deck__name">{d.name}</span>
                <span className="ss-deck__peek" aria-hidden>
                  {d.icons.slice(0, 4).map((ic) => <PixelIcon key={ic} name={ic} size={16} />)}
                </span>
                {b && <span className="ss-deck__best"><PixelIcon name="star" size={16} />{b.score}</span>}
                {sel && <span className="ss-deck__check" aria-hidden><PixelIcon name="ui_check" size={24} /></span>}
              </button>
            );
          })}
        </div>
        <p className="ss-deck__blurb">{deck.blurb}</p>

        <div className="ss-mm-setup__row">
          <div>
            <div className="ss-label">2 · Pick a difficulty</div>
            <Segmented label="Difficulty" value={difficulty} onChange={setDifficulty}
              options={(Object.keys(DIFFICULTIES) as Difficulty[]).map((k) => ({ value: k, label: DIFFICULTIES[k].label }))} />
            <div className="ss-mm-setup__hint">{cfg.blurb} · ×{cfg.multiplier} points</div>
          </div>
          <div className="ss-mm-setup__go">
            {best && <div className="ss-mm-setup__best">Best: <b>{best.score}</b> · {best.moves} moves · {formatTime(best.seconds)}</div>}
            <SoftButton size="lg" icon="ui_card_back" onClick={() => startGame()}>Start game</SoftButton>
          </div>
        </div>

        <div className="ss-mm-stats">
          <span><PixelIcon name="ui_games" size={24} /> {store.stats.played} played</span>
          <span><PixelIcon name="ui_trophy" size={24} /> {store.stats.won} won</span>
          <span><PixelIcon name="yarn_ball" size={24} /> {new Set(Object.keys(store.best).map((k) => k.split(":")[0])).size}/10 decks cleared</span>
        </div>
      </div>
    );
  }

  // ════════════════════════════ PLAYING / WON ════════════════════════════
  return (
    <div className="ss-mm" style={deckStyle(deck)}>
      <div className="ss-mm-hud" role="group" aria-label="Game stats">
        <div className="ss-mm-hud__deck"><PixelIcon name={deck.cover} size={32} /><span>{deck.name}<small>{cfg.label}</small></span></div>
        <div className="ss-hud-stat"><small>Moves</small><b>{moves}</b></div>
        <div className="ss-hud-stat"><small>Time</small><b>{formatTime(seconds)}</b></div>
        <div className="ss-hud-stat"><small>Pairs</small><b>{pairsFound}/{cfg.pairs}</b></div>
        <div className="ss-hud-stat"><small>Best</small><b>{best?.score ?? "–"}</b></div>
        {streak >= 2 && <div className="ss-streak" key={streak}>{streak}× streak!</div>}
      </div>

      <div className="ss-mm-progress" aria-hidden><span style={{ width: `${(pairsFound / cfg.pairs) * 100}%` }} /></div>

      <div className="ss-mm-board" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: cols * (iconSize + 52) }}>
        {cards.map((c, i) => (
          <Card
            key={`${gameId}-${c.uid}`}
            card={c}
            index={i}
            deck={deck}
            iconSize={iconSize}
            faceUp={peeking || flipped.includes(i)}
            matched={matched.has(i)}
            wrong={wrong.includes(i)}
            disabled={locked || peeking}
            onFlip={flip}
            onKey={onKey}
            btnRef={(el) => { btnRefs.current[i] = el; }}
          />
        ))}
      </div>
      {peeking && <p className="ss-mm-peek">Take a peek… memorise!</p>}

      <div className="ss-mm-actions">
        <SoftButton variant="secondary" size="sm" onClick={() => startGame()}>Restart</SoftButton>
        <SoftButton variant="ghost" size="sm" onClick={toSetup}>New game</SoftButton>
      </div>

      <div className="ss-sr-only" aria-live="polite">{announce}</div>

      {phase === "won" && result && (
        <>
          {!reduced && <Confetti icons={deck.icons} />}
          <div className="ss-mm-win" role="dialog" aria-modal="false" aria-label="You win">
            <div className="ss-mm-win__card">
              <PixelIcon name={deck.cover} size={64} className="ss-mm-win__cover" />
              <h3>All matched!</h3>
              <Stars n={result.score.stars} />
              <div className="ss-mm-win__score">
                {result.score.total}
                {result.newBest && <span className="ss-chip" style={{ ["--chip-bg" as string]: "var(--ss-yellow)", ["--chip-fg" as string]: "var(--ss-ink)", ["--chip-edge" as string]: "var(--ss-line-ink)" }}>New best!</span>}
              </div>
              <dl className="ss-mm-win__break">
                <div><dt>Pairs ({cfg.pairs} × 100)</dt><dd>+{result.score.base}</dd></div>
                {result.score.streakBonus > 0 && <div><dt>Best streak ({bestStreak}×)</dt><dd>+{result.score.streakBonus}</dd></div>}
                {result.score.movePenalty > 0 && <div><dt>Extra moves ({moves - cfg.pairs})</dt><dd>−{result.score.movePenalty}</dd></div>}
                {result.score.timePenalty > 0 && <div><dt>Time ({formatTime(seconds)})</dt><dd>−{result.score.timePenalty}</dd></div>}
                <div><dt>{cfg.label} bonus</dt><dd>×{result.score.multiplier}</dd></div>
              </dl>
              {!result.newBest && result.prevBest != null && <p className="ss-mm-win__note">Your best here is {result.prevBest}. So close!</p>}
              <div className="ss-mm-win__btns">
                <SoftButton variant="matcha" onClick={() => startGame()} autoFocus>Play again</SoftButton>
                <SoftButton variant="secondary" onClick={toSetup}>Change deck</SoftButton>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
