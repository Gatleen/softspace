import { lazy, Suspense, useEffect, useState } from "react";
import { Box } from "@chakra-ui/react";
import AppShell from "../components/shell/AppShell";
import PageHeader from "../components/shell/PageHeader";

// Feature components
import Header from "../components/Header";
import StickyNotes from "../components/StickyNotes";
import MusicPlayer from "../components/MusicPlayer";
import CalendarWidget from "../components/CalendarWidget";
import WeatherWidget from "../components/WeatherWidget";
import ProgressTracker from "../components/ProgressTracker";
import TodaysTasksCard from "../components/TodaysTasksCard";
import PageLoading from "../components/ui/PageLoading";

// Feature pages are code-split so the first load only ships what Home needs.
const TaskList = lazy(() => import("../components/TaskList"));
const PixelTimer = lazy(() => import("../components/PomodoroTimer"));
const Notebook = lazy(() => import("../components/Notebook"));
const Achievements = lazy(() => import("../components/Achievements"));
const Companions = lazy(() => import("../components/Companions"));
const MoodTracker = lazy(() => import("../components/MoodTracker"));
const Games = lazy(() => import("../components/Games"));
const FinanceTracker = lazy(() => import("../components/FinanceTracker"));
const LearningTracker = lazy(() => import("../components/LearningTracker"));
const Reminders = lazy(() => import("../components/Reminders"));

import { fetchJiraTasks } from "../lib/jiraTasks";
import { recordAppVisit } from "../lib/achievements";
import { supabase } from "../lib/supabase";
import { routeById, type ViewId } from "../lib/routes";
import { useHashRoute } from "../lib/useHashRoute";
import { useStickyNotes } from "../lib/useStickyNotes";
import { useReminderScheduler } from "../lib/reminderStore";
import type { Task } from "../types/task";

// How often to re-poll Jira for due-date changes (ms).
const JIRA_POLL_MS = 15 * 60 * 1000;

interface DashboardProps {
  onSignOut?: () => void;
}

const Dashboard = ({ onSignOut }: DashboardProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [view, setView] = useHashRoute();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useStickyNotes();
  useReminderScheduler(); // fires reminder toasts on every view

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Pull in Jira issues assigned to the user (read-only) and merge them alongside local tasks.
  useEffect(() => {
    let cancelled = false;
    const sync = async () => {
      const jiraTasks = await fetchJiraTasks();
      if (cancelled) return;
      setTasks((prev) => [...prev.filter((t) => t.source !== "jira"), ...jiraTasks]);
    };
    sync();
    const id = setInterval(sync, JIRA_POLL_MS);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  // Load persisted local tasks from Supabase. Merged functionally (never a
  // blind `setTasks(localTasks)`) so this can't race/clobber whatever the
  // Jira-poll effect above has already merged into state.
  useEffect(() => {
    let cancelled = false;
    supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          if (error) console.warn("load tasks:", error);
          return;
        }
        const localTasks: Task[] = data.map((row) => ({
          id: row.id,
          text: row.text,
          completed: row.completed,
          status: row.status,
          priority: row.priority,
          createdAt: new Date(row.created_at).getTime(),
          completedAt: row.completed_at ?? undefined,
          dueDate: row.due_date ?? undefined,
          notes: row.notes ?? undefined,
          tags: row.tags ?? [],
          starred: row.starred,
          archived: row.archived,
          subtasks: row.subtasks ?? [],
          source: "local",
        }));
        setTasks((prev) => [...localTasks, ...prev.filter((t) => t.source === "jira")]);
      });
    return () => { cancelled = true; };
  }, []);

  // Record today's visit for the Early Bird / Consistent-streak badges.
  useEffect(() => {
    recordAppVisit();
  }, []);

  const go = (v: ViewId) => setView(v);

  // Focus mode is a full-screen experience with its own URL (#/focus)
  if (view === "focus") {
    return (
      <Suspense fallback={<PageLoading />}>
        <PixelTimer onExit={() => (window.history.length > 1 ? window.history.back() : go("dashboard"))} />
      </Suspense>
    );
  }

  const route = routeById(view);

  return (
    <AppShell view={view} onNavigate={go} now={currentTime} onSignOut={onSignOut}>
      <div key={view} className="ss-page">
        {view === "dashboard" ? (
          <>
            <Header currentTime={currentTime} setFocusMode={() => go("focus")} />
            <Box
              display="grid"
              gridTemplateColumns={{ base: "1fr", md: "1fr 1fr", xl: "1.05fr 1fr 1fr" }}
              gap="22px"
              alignItems="start"
              mt="22px"
            >
              <Box display="flex" flexDirection="column" gap="22px">
                <TodaysTasksCard tasks={tasks} onOpenTasks={() => go("tasks")} />
                <ProgressTracker tasks={tasks} />
              </Box>
              <Box display="flex" flexDirection="column" gap="22px">
                <WeatherWidget />
                <MusicPlayer />
              </Box>
              <Box display="flex" flexDirection="column" gap="22px" gridColumn={{ md: "1 / -1", xl: "auto" }}>
                <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "1fr 1fr", xl: "1fr" }} gap="22px" alignItems="start">
                  <CalendarWidget currentDate={currentTime} />
                  <StickyNotes notes={notes} setNotes={setNotes} />
                </Box>
              </Box>
            </Box>
          </>
        ) : (
          <>
            <PageHeader route={route} />
            <Suspense fallback={<PageLoading />}>
            {view === "tasks" && <TaskList tasks={tasks} setTasks={setTasks} />}
            {view === "journal" && <Notebook />}
            {view === "achievements" && <Achievements />}
            {view === "companions" && <Companions />}
            {view === "mood" && <MoodTracker />}
            {view === "games" && <Games />}
            {view === "finance" && <FinanceTracker />}
            {view === "learning" && <LearningTracker />}
            {view === "reminders" && <Reminders />}
            </Suspense>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default Dashboard;
