import PixelIcon, { type PixelIconName } from "../components/ui/PixelIcon";

const BITS: { icon: PixelIconName; top: string; left: string; size: number; d: number; delay: number; hideSm?: boolean }[] = [
  { icon: "cloud", top: "9%", left: "8%", size: 64, d: 8, delay: 0 },
  { icon: "star", top: "16%", left: "84%", size: 32, d: 5, delay: .6 },
  { icon: "matcha_latte", top: "74%", left: "10%", size: 48, d: 6, delay: .3, hideSm: true },
  { icon: "cloud", top: "68%", left: "82%", size: 48, d: 7, delay: 1.1, hideSm: true },
  { icon: "sparkle", top: "40%", left: "4%", size: 32, d: 4.5, delay: .9, hideSm: true },
  { icon: "heart", top: "85%", left: "60%", size: 32, d: 5.5, delay: .2, hideSm: true },
  { icon: "sunflower", top: "30%", left: "91%", size: 48, d: 6.5, delay: 1.4, hideSm: true },
  { icon: "strawberry", top: "86%", left: "28%", size: 32, d: 5, delay: .7, hideSm: true },
];

/** Floating pixel collectibles used on the intro screens. */
const SceneDecor = () => (
  <div aria-hidden>
    {BITS.map((b, i) => (
      <span key={i} className={`ss-scene__float ${b.hideSm ? "ss-scene__float--hide-sm" : ""}`}
        style={{ top: b.top, left: b.left, ["--d" as string]: `${b.d}s`, ["--delay" as string]: `${b.delay}s` }}>
        <PixelIcon name={b.icon} size={b.size} />
      </span>
    ))}
  </div>
);
export default SceneDecor;
