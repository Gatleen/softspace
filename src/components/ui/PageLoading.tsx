import PixelIcon from "./PixelIcon";

/** Shown while a page's code chunk loads (usually a blink). */
const PageLoading = () => (
  <div role="status" aria-label="Loading" style={{ display: "grid", placeItems: "center", padding: "60px 0", gap: 10, color: "var(--ss-ink-3)", fontWeight: 800 }}>
    <span style={{ animation: "ss-bob 1s ease-in-out infinite" }}><PixelIcon name="teacup" size={48} /></span>
    Brewing…
  </div>
);
export default PageLoading;
