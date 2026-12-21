import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip as ReTooltip, ResponsiveContainer } from "recharts";
import SoftSpaceCard from "./ui/SoftSpaceCard";
import EmptyState from "./ui/EmptyState";
import { STATUS_CONFIG, STATUS_STYLE } from "../lib/taskStatus";
import type { Task, TaskStatus } from "../types/task";

interface ProgressTrackerProps {
  tasks: Task[];
}

const STATUS_ORDER: TaskStatus[] = ["not_started", "in_progress", "done"];

/** Lumi walks along the progress track as you tick things off (subtasks count individually). */
const ProgressTracker = ({ tasks }: ProgressTrackerProps) => {
  const total = tasks.reduce((sum, t) => sum + (t.subtasks?.length ? t.subtasks.length : 1), 0);
  const completed = tasks.reduce((sum, t) => {
    if (t.subtasks?.length) return sum + t.subtasks.filter((s) => s.completed).length;
    return sum + (t.completed ? 1 : 0);
  }, 0);
  const progressValue = total === 0 ? 0 : (completed / total) * 100;

  const activeTasks = tasks.filter((t) => !t.archived);
  const statusData = STATUS_ORDER.map((status) => ({
    status,
    name: STATUS_CONFIG[status].label,
    value: activeTasks.filter((t) => t.status === status).length,
    color: STATUS_STYLE[status].fill,
  })).filter((d) => d.value > 0);

  const isFinish = progressValue === 100;
  const mascot = progressValue === 0 ? "/LumiStart.png" : isFinish ? "/LumiFinish.png" : "/LumiInProgress.png";

  return (
    <SoftSpaceCard icon="ui_trophy" tone="yellow" title="Progress" subtitle="Lumi walks with you"
      headerRight={<span className="ss-chip" style={{ ["--chip-bg" as string]: "var(--ss-paper)" }}>{completed}/{total} done</span>}>
      <div style={{ position: "relative", height: 104, margin: "0 34px" }} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progressValue)} aria-label="Task progress">
        <motion.div
          initial={false}
          animate={{ left: `${progressValue}%` }}
          transition={{ type: "spring", stiffness: 60, damping: 15 }}
          style={{ position: "absolute", bottom: 6, x: "-50%", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center" }}
        >
          {isFinish && <span className="ss-chip" style={{ marginBottom: 2, ["--chip-bg" as string]: "var(--ss-matcha-50)", ["--chip-fg" as string]: "var(--ss-matcha-ink)" }}>Done!</span>}
          <img src={mascot} alt="" width={isFinish ? 92 : 78} height={isFinish ? 92 : 78} style={{ objectFit: "contain" }} />
        </motion.div>
        <div className="ss-progress" style={{ position: "absolute", left: 0, right: 0, bottom: 10 }}>
          <motion.div className="ss-progress__fill" initial={{ width: 0 }} animate={{ width: `${progressValue}%` }} transition={{ duration: 1, ease: "easeOut" }} />
        </div>
      </div>

      <p style={{ margin: "10px 0 0", textAlign: "center", fontSize: 13.5, fontWeight: 700, color: "var(--ss-ink-2)" }}>
        {total === 0 ? "Add a task and Lumi will start walking." : isFinish ? "Everything's done. Lumi is so proud of you!" : `${Math.round(progressValue)}% of the way there. Keep going, gently.`}
      </p>

      <div style={{ marginTop: 16, paddingTop: 14, borderTop: "2px dashed var(--ss-line)" }}>
        <div className="ss-label" style={{ textAlign: "center" }}>Status breakdown</div>
        {activeTasks.length === 0 ? (
          <EmptyState icon="ui_tasks" size={32} title="No tasks yet" text="Your status chart appears here." />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={46} outerRadius={68} paddingAngle={3} dataKey="value" stroke="var(--ss-line-ink)" strokeWidth={2}>
                  {statusData.map((entry) => <Cell key={entry.status} fill={entry.color} />)}
                </Pie>
                <ReTooltip formatter={(v) => { const n = Number(v); return `${n} task${n === 1 ? "" : "s"}`; }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
              {statusData.map((d) => (
                <span key={d.status} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color, border: "1.5px solid var(--ss-line-ink)" }} />
                  {d.name} <span style={{ color: "var(--ss-ink-3)" }}>{d.value}</span>
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </SoftSpaceCard>
  );
};

export default ProgressTracker;
