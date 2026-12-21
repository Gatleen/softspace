import { useEffect, useState } from "react";
import PixelIcon from "./ui/PixelIcon";
import SoftButton from "./ui/SoftButton";
import RoomBanner from "./ui/RoomBanner";
import { supabase } from "../lib/supabase";

interface Props {
  currentTime: Date;
  setFocusMode: (val: boolean) => void;
}

const QUOTES = [
  "Small steps every day add up to big results.",
  "Rest is productive too.",
  "You're allowed to go slowly. You're still going.",
  "Be gentle with yourself — you're doing your best.",
  "Little by little, a little becomes a lot.",
  "Make it cozy, then make it happen.",
  "Progress, not perfection.",
];

const greetingFor = (h: number) =>
  h < 5 ? "Hello, night owl" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 21 ? "Good evening" : "Cozy night";

/** Home hero: bunting "room" banner with greeting, clock, quote of the day and Focus entry. */
const Header = ({ currentTime, setFocusMode }: Props) => {
  const [username, setUsername] = useState("Gatleen");
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const name = data?.user?.user_metadata?.display_name;
      if (typeof name === "string" && name.trim()) setUsername(name.trim());
    }).catch(() => { /* guest */ });
  }, []);

  const h = currentTime.getHours();
  const dayIndex = Math.floor(currentTime.getTime() / 86_400_000);
  const quote = QUOTES[dayIndex % QUOTES.length];
  const time = currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  const date = currentTime.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  const night = h >= 19 || h < 6;

  return (
    <RoomBanner night={night}>
      <div className="ss-hero">
        <div className="ss-hero__main">
          <div className="ss-hero__date">{date}</div>
          <h1 className="ss-hero__title">
            {greetingFor(h)}, <span style={{ color: "var(--ss-pink-ink)" }}>{username}</span>
            <PixelIcon name="sparkle" size={32} className="ss-hero__sparkle" />
          </h1>
          <div className="ss-hero__quote">
            <PixelIcon name="fountain_pen" size={24} />
            <span><b>Today's thought:</b> “{quote}”</span>
          </div>
          <SoftButton variant="matcha" icon="ui_focus" onClick={() => setFocusMode(true)} style={{ marginTop: 16 }}>
            Enter Focus Mode
          </SoftButton>
        </div>
        <div className="ss-hero__side">
          <div className="ss-hero__clock" aria-label={`Time ${time}`}>
            <PixelIcon name={night ? "crescent_moon" : "ui_weather"} size={32} />
            <span>{time}</span>
          </div>
          <img src="/Llama1.png" alt="Lumi the llama, relaxing" className="ss-hero__lumi" />
        </div>
      </div>
    </RoomBanner>
  );
};

export default Header;
