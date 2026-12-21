import SoftButton from "./SoftButton";
import PixelIcon from "./PixelIcon";
import type { DbProblem } from "../../lib/dbErrors";

/** Friendly explanation of a database problem, with fix steps and a retry. */
const DbErrorPanel = ({ problem, onRetry, compact = false }: { problem: DbProblem; onRetry?: () => void; compact?: boolean }) => {
  const fixable = problem.kind === "missing_table" || problem.kind === "missing_column" || problem.kind === "permission";
  return (
    <div role="alert" className="ss-card" style={{ padding: compact ? 14 : 22, background: "var(--ss-danger-50)", borderColor: "var(--ss-danger)" }}>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        <PixelIcon name={problem.kind === "offline" ? "cloud" : "ui_lock"} size={compact ? 32 : 48} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--ss-font-display)", fontSize: compact ? 20 : 26, lineHeight: 1.05, color: "var(--ss-ink)" }}>{problem.title}</div>
          <p style={{ margin: "6px 0 0", fontWeight: 600, color: "var(--ss-ink-2)", fontSize: 14 }}>{problem.detail}</p>
          {fixable && !compact && (
            <ol style={{ margin: "10px 0 0", paddingLeft: 20, fontSize: 13.5, fontWeight: 600, color: "var(--ss-ink-2)", lineHeight: 1.6 }}>
              <li>Open your project on <b>supabase.com</b> → <b>SQL Editor</b> → <b>New query</b>.</li>
              <li>Paste everything from <code>supabase/learning_schema.sql</code> (in the SoftSpace repo) and press <b>Run</b>.</li>
              <li>Come back here and press <b>Try again</b>.</li>
            </ol>
          )}
          <details style={{ marginTop: 10 }}>
            <summary style={{ cursor: "pointer", fontSize: 12.5, fontWeight: 800, color: "var(--ss-ink-3)" }}>Technical details</summary>
            <code style={{ display: "block", marginTop: 6, fontSize: 12, color: "var(--ss-danger-ink)", wordBreak: "break-word" }}>{problem.raw}</code>
          </details>
          {onRetry && <div style={{ marginTop: 12 }}><SoftButton size="sm" variant="secondary" onClick={onRetry}>Try again</SoftButton></div>}
        </div>
      </div>
    </div>
  );
};
export default DbErrorPanel;
