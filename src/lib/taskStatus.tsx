import { Circle, Cog, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import type { TaskStatus } from "../types/task";

export const STATUS_CYCLE: TaskStatus[] = ["not_started", "in_progress", "done"];

export const STATUS_CONFIG: Record<TaskStatus, { label: string; icon: ReactNode }> = {
  not_started: { label: "Not Started", icon: <Circle size={11} /> },
  in_progress: { label: "In Progress", icon: <Cog size={11} /> },
  done:        { label: "Done",        icon: <CheckCircle2 size={11} /> },
};

/** bg = soft wash, color = readable ink (also used as the chart/dot colour), fill = chart slice colour */
export const STATUS_STYLE: Record<TaskStatus, { bg: string; color: string; fill: string }> = {
  not_started: { bg: "var(--ss-lavender-50)", color: "var(--ss-lavender-ink)", fill: "var(--ss-lavender-deep)" },
  in_progress: { bg: "var(--ss-yellow-50)",   color: "var(--ss-yellow-ink)",   fill: "var(--ss-yellow)" },
  done:        { bg: "var(--ss-matcha-50)",   color: "var(--ss-matcha-ink)",   fill: "var(--ss-matcha-deep)" },
};
