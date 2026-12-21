import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import SoftButton from "../components/ui/SoftButton";
import PixelIcon from "../components/ui/PixelIcon";
import SceneDecor from "./SceneDecor";
import "./intro.css";

interface Props {
  onEnter: () => void;
}

/** Title screen — like the start menu of a cozy game. Enter / Space also continues. */
const StartPage = ({ onEnter }: Props) => {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Enter" && document.activeElement === document.body) onEnter(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onEnter]);

  return (
    <main className="ss-scene">
      <SceneDecor />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, position: "relative", zIndex: 1, textAlign: "center" }}>
        <img src="/Llama1.png" alt="Lumi the llama, relaxing in a cozy sweater" className="ss-lumi" />
        <div className="ss-sign" style={{ marginTop: 30 }}>
          <div className="ss-sign__inner">
            <h1 className="ss-wordmark">SoftSpace</h1>
            <div className="ss-tagline">your digital sanctuary</div>
          </div>
        </div>
        <SoftButton size="lg" onClick={onEnter} trailing={<ArrowRight size={22} />} autoFocus>Enter Space</SoftButton>
        <div className="ss-shelf-row" aria-hidden>
          {(["teacup", "closed_journal", "potted_plant", "teddy_bear", "desk_lamp"] as const).map((n) => <span key={n}><PixelIcon name={n} size={32} /></span>)}
        </div>
      </div>
    </main>
  );
};

export default StartPage;
