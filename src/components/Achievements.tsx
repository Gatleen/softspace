import { useEffect, useState } from "react";
import SectionHeader from "./ui/SectionHeader";
import SoftButton from "./ui/SoftButton";
import PixelIcon from "./ui/PixelIcon";
import { BADGES, badgePixelIcon, getAchievementState } from "../lib/achievements";
import { downloadBadgeSticker } from "../lib/stickerExport";
import { notify } from "../lib/toast";
import "./achievements.css";

const TINTS = ["var(--ss-pink-50)", "var(--ss-matcha-50)", "var(--ss-yellow-50)", "var(--ss-blue-50)", "var(--ss-lavender-50)"];
const TILTS = [-2.5, 1.8, -1.2, 2.4, -1.8, 1.1];

/** Hall of Fame: every badge as a collectible pixel sticker. */
const Achievements = () => {
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    getAchievementState().then((state) => {
      setUnlockedIds(new Set(state.unlocked_badges));
      setLoaded(true);
    });
  }, []);

  const unlockedCount = BADGES.filter((b) => unlockedIds.has(b.id)).length;
  const pct = Math.round((unlockedCount / BADGES.length) * 100);
  const sorted = [...BADGES].sort((a, b) => Number(unlockedIds.has(b.id)) - Number(unlockedIds.has(a.id)));

  const download = async (id: string, name: string, desc: string) => {
    setBusy(id);
    try {
      await downloadBadgeSticker({ icon: badgePixelIcon(id), name, desc, fileName: `softspace-${id}.png` });
    } catch {
      notify({ title: "Couldn't make that sticker", body: "Please try again.", icon: "ui_trophy", tone: "danger" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <div className="ss-ach__summary ss-card">
        <PixelIcon name="ui_trophy" size={48} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="ss-ach__count"><b>{unlockedCount}</b> of {BADGES.length} stickers collected</div>
          <div className="ss-progress" style={{ marginTop: 8 }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Badges collected">
            <div className="ss-progress__fill" style={{ width: `${pct}%`, ["--bar" as string]: "var(--ss-yellow)" }} />
          </div>
        </div>
        <div className="ss-ach__pct">{pct}%</div>
      </div>

      <SectionHeader title="Sticker collection" icon="star" meta="Earned stickers download as PNGs" />

      <div className="ss-ach__grid" style={{ opacity: loaded ? 1 : 0.5 }}>
        {sorted.map((badge, i) => {
          const unlocked = unlockedIds.has(badge.id);
          return (
            <article key={badge.id} className={`ss-sticker ${unlocked ? "is-on" : ""}`}
              style={{ ["--tint" as string]: TINTS[i % TINTS.length], ["--tilt" as string]: `${unlocked ? TILTS[i % TILTS.length] : 0}deg` }}>
              <div className="ss-sticker__die">
                <div className="ss-sticker__medal">
                  <PixelIcon name={unlocked ? badgePixelIcon(badge.id) : "ui_lock"} size={unlocked ? 64 : 48} label={unlocked ? badge.name : "Locked"} />
                </div>
                <h3 className="ss-sticker__name">{badge.name}</h3>
                <p className="ss-sticker__desc">{badge.desc}</p>
              </div>
              {unlocked ? (
                <SoftButton size="sm" variant="secondary" block loading={busy === badge.id} onClick={() => download(badge.id, badge.name, badge.desc)}>
                  Download
                </SoftButton>
              ) : (
                <div className="ss-sticker__locked">Locked</div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default Achievements;
