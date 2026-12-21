import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

type Dir = "up" | "down" | "left" | "right";
const ICON = { up: ArrowUp, down: ArrowDown, left: ArrowLeft, right: ArrowRight };

/** On-screen arrow pad for touch devices (also clickable with a mouse). */
export const DPad = ({ onDir }: { onDir: (d: Dir) => void }) => (
  <div className="ss-dpad" aria-label="Direction buttons">
    {(["up", "left", "right", "down"] as Dir[]).map((d) => {
      const I = ICON[d];
      return (
        <button key={d} className={`ss-dpad__${d}`} aria-label={d}
          onPointerDown={(e) => { e.preventDefault(); onDir(d); }}>
          <I size={22} />
        </button>
      );
    })}
  </div>
);

/** Hold-to-press buttons for the platformer. */
export const HoldButton = ({ label, onChange, children, className }: { label: string; onChange: (down: boolean) => void; children: React.ReactNode; className?: string }) => (
  <button className={`ss-holdbtn ${className ?? ""}`} aria-label={label}
    onPointerDown={(e) => { e.preventDefault(); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); onChange(true); }}
    onPointerUp={() => onChange(false)} onPointerCancel={() => onChange(false)} onPointerLeave={() => onChange(false)}
    onContextMenu={(e) => e.preventDefault()}>
    {children}
  </button>
);
