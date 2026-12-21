import SoftSpaceCard from "./ui/SoftSpaceCard";
import SoftButton from "./ui/SoftButton";
import EmptyState from "./ui/EmptyState";
import { STATUS_STYLE } from "../lib/taskStatus";
import type { Task } from "../types/task";

/** "Today's Tasks" peek card on Home. */
const TodaysTasksCard = ({ tasks, onOpenTasks }: { tasks: Task[]; onOpenTasks: () => void }) => {
  const active = tasks.filter((t) => !t.archived);
  const visible = [...active].sort((a, b) => Number(a.completed) - Number(b.completed) || Number(b.starred) - Number(a.starred)).slice(0, 5);
  const remaining = active.filter((t) => !t.completed).length;

  return (
    <SoftSpaceCard
      icon="ui_tasks"
      tone="matcha"
      title="Today's Tasks"
      subtitle={remaining === 0 ? "All clear" : `${remaining} still to do`}
      bodyPadding="14px 16px 16px"
    >
      {visible.length === 0 ? (
        <EmptyState icon="sprout" title="A fresh start" text="Nothing on your list yet. Plant your first little task." />
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          {visible.map((t) => (
            <li key={t.id} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "8px 12px",
              borderRadius: "var(--ss-r-md)", background: t.completed ? "var(--ss-matcha-50)" : "var(--ss-paper-2)",
              border: "2px solid var(--ss-line)",
            }}>
              <span aria-hidden style={{ width: 10, height: 10, borderRadius: 3, flexShrink: 0, background: STATUS_STYLE[t.status].color, boxShadow: "0 0 0 2px var(--ss-paper)" }} />
              <span style={{
                fontSize: 14, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                color: t.completed ? "var(--ss-ink-3)" : "var(--ss-ink)", textDecoration: t.completed ? "line-through" : "none",
              }}>{t.text}</span>
              {t.starred && <span className="ss-chip" style={{ marginLeft: "auto", ["--chip-bg" as string]: "var(--ss-yellow-50)", ["--chip-fg" as string]: "var(--ss-yellow-ink)" }}>★</span>}
            </li>
          ))}
        </ul>
      )}
      <div style={{ marginTop: 14 }}>
        <SoftButton variant="secondary" size="sm" icon="ui_plus" onClick={onOpenTasks}>Open my tasks</SoftButton>
      </div>
    </SoftSpaceCard>
  );
};
export default TodaysTasksCard;
