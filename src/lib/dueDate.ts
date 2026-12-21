export type DueBucket = "overdue" | "today" | "upcoming";

const toDateKey = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

/** Day-granularity bucket for a "YYYY-MM-DD" (or full ISO) due date string. */
export const getDueBucket = (dueDate: string): DueBucket => {
  const todayKey = toDateKey(new Date());
  const dueKey = dueDate.slice(0, 10);
  if (dueKey < todayKey) return "overdue";
  if (dueKey === todayKey) return "today";
  return "upcoming";
};

interface DueBucketStyle {
  label: (dueDate: string) => string;
  bg: string;
  border: string;
  fg: string;
  dot: string;
}

const formatUpcoming = (dueDate: string) => {
  const d = new Date(dueDate.length > 10 ? dueDate : `${dueDate}T00:00:00`);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

export const DUE_BUCKET_STYLE: Record<DueBucket, DueBucketStyle> = {
  overdue: { label: () => "Overdue", bg: "var(--ss-danger-50)", border: "var(--ss-danger)", fg: "var(--ss-danger-ink)", dot: "var(--ss-danger-ink)" },
  today: { label: () => "Due today", bg: "var(--ss-pink-50)", border: "var(--ss-pink)", fg: "var(--ss-pink-ink)", dot: "var(--ss-pink-deep)" },
  upcoming: { label: formatUpcoming, bg: "var(--ss-blue-50)", border: "var(--ss-blue)", fg: "var(--ss-blue-ink)", dot: "var(--ss-blue-deep)" },
};
