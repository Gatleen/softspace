import { useState, useMemo, type Dispatch, type SetStateAction } from "react";
import { Flag, SortAsc, SortDesc, Archive, ArchiveRestore, Heart, ChevronDown, ChevronRight, Plus, ExternalLink, Search } from "lucide-react";
import SoftButton from "./ui/SoftButton";
import EmptyState from "./ui/EmptyState";
import PixelIcon from "./ui/PixelIcon";
import Segmented from "./ui/Segmented";
import "./tasks.css";
import { getDueBucket, DUE_BUCKET_STYLE } from "../lib/dueDate";
import { STATUS_CONFIG, STATUS_STYLE, STATUS_CYCLE } from "../lib/taskStatus";
import { recordTaskCompleted, recordTaskStarred } from "../lib/achievements";
import { supabase } from "../lib/supabase";
import type { Task } from "../types/task";

type Priority = "low" | "medium" | "high";
type SortBy = "priority" | "date" | "name" | "dueDate";
type FilterBy = "all" | "active" | "completed" | "archived";
type SourceFilter = "local" | "jira" | "all";

const PRIORITY_CONFIG: Record<Priority, { bg: string; color: string; dot: string; label: string }> = {
  low:    { bg: "var(--ss-matcha-50)", color: "var(--ss-matcha-ink)", dot: "var(--ss-matcha-deep)", label: "Low" },
  medium: { bg: "var(--ss-yellow-50)", color: "var(--ss-yellow-ink)", dot: "var(--ss-yellow-deep)", label: "Medium" },
  high:   { bg: "var(--ss-danger-50)", color: "var(--ss-danger-ink)", dot: "var(--ss-danger)", label: "High" },
};
const PRIORITY_NEXT: Record<Priority, Priority> = { low: "medium", medium: "high", high: "low" };

interface Props {
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
}

const TaskList = ({ tasks, setTasks }: Props) => {
  // --- STATE ---
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("local");
  const [filterBy, setFilterBy] = useState<FilterBy>("active");
  const [sortBy] = useState<SortBy>("priority");
  const [sortAscending, setSortAscending] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [subtaskInputs, setSubtaskInputs] = useState<Record<string, string>>({});

  const [newTask, setNewTask] = useState({
    text: "",
    priority: "low" as Priority,
    dueDate: "",
    tags: "",
  });

  // --- LOGIC ---
  // Jira-sourced tasks are never persisted here — they're always live-synced
  // from the Jira API each session (see fetchJiraTasks/Dashboard.tsx).
  const addTask = () => {
    if (!newTask.text.trim()) return;
    const task: Task = {
      id: crypto.randomUUID(),
      text: newTask.text,
      completed: false,
      status: "not_started",
      priority: newTask.priority,
      createdAt: Date.now(),
      dueDate: newTask.dueDate || undefined,
      tags: newTask.tags.split(",").map((t) => t.trim()).filter((t) => t),
      starred: false,
      archived: false,
      subtasks: [],
    };
    setTasks((prev) => [...prev, task]);
    setNewTask({ text: "", priority: "low", dueDate: "", tags: "" });
    supabase.from("tasks").insert({
      id: task.id,
      text: task.text,
      completed: task.completed,
      status: task.status,
      priority: task.priority,
      due_date: task.dueDate ?? null,
      tags: task.tags,
      starred: task.starred,
      archived: task.archived,
      subtasks: task.subtasks,
    }).then(({ error }) => { if (error) console.warn("addTask:", error); });
  };

  // Only ever called with {starred} or {archived} — both column names match
  // the Task field names verbatim, so no camelCase/snake_case mapping needed.
  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
    const task = tasks.find((t) => t.id === id);
    if (task?.source === "jira") return;
    supabase.from("tasks").update(updates).eq("id", id)
      .then(({ error }) => { if (error) console.warn("updateTask:", error); });
  };

  // Single rule for every place a task can become (or un-become) done, so
  // recordTaskCompleted() fires exactly once per genuine not-done -> done
  // transition, regardless of which control triggered it (checkbox, status
  // pill, or subtask auto-complete below).
  const setTaskStatus = (taskId: string, status: Task["status"]) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const nowDone = status === "done";
    if (nowDone && !task.completed) recordTaskCompleted();
    const completedAt = nowDone ? new Date().toISOString() : undefined;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status, completed: nowDone, completedAt } : t))
    );
    if (task.source === "jira") return;
    supabase.from("tasks").update({ status, completed: nowDone, completed_at: completedAt ?? null }).eq("id", taskId)
      .then(({ error }) => { if (error) console.warn("setTaskStatus:", error); });
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const addSubtask = (taskId: string) => {
    const text = (subtaskInputs[taskId] || "").trim();
    if (!text) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const nextSubtasks = [...task.subtasks, { id: crypto.randomUUID(), text, completed: false }];
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, subtasks: nextSubtasks } : t)));
    setSubtaskInputs((prev) => ({ ...prev, [taskId]: "" }));
    supabase.from("tasks").update({ subtasks: nextSubtasks }).eq("id", taskId)
      .then(({ error }) => { if (error) console.warn("addSubtask:", error); });
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const updatedSubs = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    // auto-complete parent when all subtasks done
    const allDone = updatedSubs.length > 0 && updatedSubs.every((s) => s.completed);
    if (allDone && !task.completed) recordTaskCompleted();
    const completedAt = allDone ? new Date().toISOString() : undefined;
    const nextStatus = allDone ? "done" : task.status;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: updatedSubs, completed: allDone, status: nextStatus, completedAt }
          : t
      )
    );
    supabase.from("tasks").update({
      subtasks: updatedSubs, completed: allDone, status: nextStatus, completed_at: completedAt ?? null,
    }).eq("id", taskId).then(({ error }) => { if (error) console.warn("toggleSubtask:", error); });
  };

  // --- MEMOIZED DATA ---
  // Tasks narrowed to the selected source (Local / Jira / All) — feeds both the
  // dropdown's counts and the search/sort pipeline below.
  const sourceFilteredTasks = useMemo(() => {
    if (sourceFilter === "all") return tasks;
    if (sourceFilter === "jira") return tasks.filter((t) => t.source === "jira");
    return tasks.filter((t) => t.source !== "jira");
  }, [tasks, sourceFilter]);

  const sourceCounts = useMemo(
    () => ({
      local: tasks.filter((t) => t.source !== "jira").length,
      jira: tasks.filter((t) => t.source === "jira").length,
      all: tasks.length,
    }),
    [tasks]
  );

  const statusCounts = useMemo(
    () => ({
      active: sourceFilteredTasks.filter((t) => !t.completed && !t.archived).length,
      completed: sourceFilteredTasks.filter((t) => t.completed && !t.archived).length,
      all: sourceFilteredTasks.filter((t) => !t.archived).length,
      archived: sourceFilteredTasks.filter((t) => t.archived).length,
    }),
    [sourceFilteredTasks]
  );

  const filteredTasks = useMemo(() => {
    const matching = sourceFilteredTasks.filter((t) => {
      const matchesFilter =
        filterBy === "active"
          ? !t.completed && !t.archived
          : filterBy === "completed"
            ? t.completed && !t.archived
            : filterBy === "archived"
              ? t.archived
              : !t.archived;

      const matchesSearch = t.text
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });

    // "Done" is a history view — always most-recently-finished first,
    // independent of the priority/name sort control used by the other filters.
    if (filterBy === "completed") {
      return [...matching].sort(
        (a, b) => new Date(b.completedAt ?? b.createdAt).getTime() - new Date(a.completedAt ?? a.createdAt).getTime()
      );
    }

    return matching.sort((a, b) => {
      const order = sortAscending ? 1 : -1;
      if (sortBy === "priority") {
        const weights = { low: 1, medium: 2, high: 3 };
        return (weights[a.priority] - weights[b.priority]) * order;
      }
      return a.text.localeCompare(b.text) * order;
    });
  }, [sourceFilteredTasks, filterBy, searchQuery, sortBy, sortAscending]);

  const todo = sourceFilteredTasks.filter((t) => !t.completed && !t.archived).length;
  const emptyCopy: Record<FilterBy, { icon: "sprout" | "ui_check" | "yarn_ball"; title: string; text: string }> = {
    active: { icon: "sprout", title: searchQuery ? "No matches" : "All caught up!", text: searchQuery ? "Try a different search." : "Add a little task above, or enjoy the calm." },
    completed: { icon: "ui_check", title: "Nothing finished yet", text: "Completed tasks will collect here." },
    all: { icon: "sprout", title: "No tasks yet", text: "Your list is a blank page. Lovely." },
    archived: { icon: "yarn_ball", title: "Archive is empty", text: "Archived tasks rest here and can be restored." },
  };

  return (
    <div className="ss-tasks">
      {/* ── New task ── */}
      <form className="ss-card ss-newtask" onSubmit={(e) => { e.preventDefault(); addTask(); }}>
        <PixelIcon name="ui_plus" size={32} className="ss-newtask__icon" />
        <label htmlFor="new-task" className="ss-sr-only">New task</label>
        <input id="new-task" className="ss-input ss-newtask__input" placeholder="What's on your list today?"
          value={newTask.text} onChange={(e) => setNewTask({ ...newTask, text: e.target.value })} />
        <button type="button" className="ss-chip ss-chip--btn"
          style={{ ["--chip-bg" as string]: PRIORITY_CONFIG[newTask.priority].bg, ["--chip-fg" as string]: PRIORITY_CONFIG[newTask.priority].color }}
          onClick={() => setNewTask({ ...newTask, priority: PRIORITY_NEXT[newTask.priority] })}
          aria-label={`Priority: ${PRIORITY_CONFIG[newTask.priority].label}. Click to change.`}>
          <Flag size={12} /> {PRIORITY_CONFIG[newTask.priority].label}
        </button>
        <label className="ss-newtask__date">
          <span className="ss-sr-only">Due date</span>
          <input type="date" className="ss-input" value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} />
        </label>
        <SoftButton type="submit" variant="matcha" disabled={!newTask.text.trim()}>Add task</SoftButton>
      </form>

      {/* ── Toolbar ── */}
      <div className="ss-tasks__bar">
        <label className="ss-search">
          <Search size={16} aria-hidden />
          <span className="ss-sr-only">Search tasks</span>
          <input placeholder="Search tasks…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </label>
        <Segmented<FilterBy> label="Filter by status" value={filterBy} onChange={setFilterBy} options={[
          { value: "active", label: <>To do <small>{statusCounts.active}</small></> },
          { value: "completed", label: <>Done <small>{statusCounts.completed}</small></> },
          { value: "all", label: <>All <small>{statusCounts.all}</small></> },
          { value: "archived", label: <>Archived <small>{statusCounts.archived}</small></> },
        ]} />
        <select className="ss-input ss-select" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value as SourceFilter)} aria-label="Task source">
          <option value="local">My tasks ({sourceCounts.local})</option>
          <option value="jira">Jira ({sourceCounts.jira})</option>
          <option value="all">Everything ({sourceCounts.all})</option>
        </select>
        <button className="ss-iconbtn" onClick={() => setSortAscending(!sortAscending)} aria-label={`Sort by priority, ${sortAscending ? "low first" : "high first"}`} title="Sort by priority">
          {sortAscending ? <SortAsc size={18} /> : <SortDesc size={18} />}
        </button>
      </div>
      <div className="ss-tasks__count" aria-live="polite">{todo} to do · {filteredTasks.length} shown</div>

      {/* ── List ── */}
      {filteredTasks.length === 0 ? (
        <div className="ss-card"><EmptyState {...emptyCopy[filterBy]} /></div>
      ) : (
        <ul className="ss-tasklist">
          {filteredTasks.map((task) => {
            const pc = PRIORITY_CONFIG[task.priority];
            const isExpanded = expandedIds.has(task.id);
            const subCount = task.subtasks.length;
            const subDone = task.subtasks.filter((st) => st.completed).length;
            const isJira = task.source === "jira";
            return (
              <li key={task.id} className={`ss-task ${task.completed ? "is-done" : ""} ${task.starred ? "is-starred" : ""}`} style={{ ["--prio" as string]: pc.dot }}>
                <div className="ss-task__row">
                  <label className="ss-check" title={isJira ? "Managed in Jira" : undefined}>
                    <input type="checkbox" checked={task.completed} disabled={isJira} aria-label={`Mark "${task.text}" as ${task.completed ? "not done" : "done"}`}
                      onChange={() => { if (!isJira) setTaskStatus(task.id, task.completed ? "not_started" : "done"); }} />
                    <span aria-hidden />
                  </label>
                  <div className="ss-task__main">
                    <div className="ss-task__text">{task.text}</div>
                    <div className="ss-task__meta">
                      <span className="ss-chip" style={{ ["--chip-bg" as string]: pc.bg, ["--chip-fg" as string]: pc.color }}><i className="ss-dot" style={{ background: pc.dot }} />{pc.label}</span>
                      <button className="ss-chip ss-chip--btn" disabled={isJira}
                        title={isJira ? "Status from Jira" : "Click to change status"}
                        style={{ ["--chip-bg" as string]: STATUS_STYLE[task.status].bg, ["--chip-fg" as string]: STATUS_STYLE[task.status].color }}
                        onClick={() => {
                          if (isJira) return;
                          setTaskStatus(task.id, STATUS_CYCLE[(STATUS_CYCLE.indexOf(task.status) + 1) % STATUS_CYCLE.length]);
                        }}>
                        {STATUS_CONFIG[task.status].icon}
                        {isJira && task.jiraStatusLabel ? task.jiraStatusLabel : STATUS_CONFIG[task.status].label}
                      </button>
                      {task.dueDate && (() => {
                        const bucket = DUE_BUCKET_STYLE[getDueBucket(task.dueDate)];
                        return <span className="ss-chip" style={{ ["--chip-bg" as string]: bucket.bg, ["--chip-fg" as string]: bucket.fg, ["--chip-edge" as string]: bucket.border }}><i className="ss-dot" style={{ background: bucket.dot }} />{bucket.label(task.dueDate)}</span>;
                      })()}
                      {task.tags.map((tag) => <span key={tag} className="ss-chip">#{tag}</span>)}
                      {isJira && (
                        <a className="ss-chip" href={task.jiraUrl} target="_blank" rel="noreferrer" style={{ ["--chip-bg" as string]: "var(--ss-blue-50)", ["--chip-fg" as string]: "var(--ss-blue-ink)", textDecoration: "none" }}>
                          {task.jiraKey} <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                    {subCount > 0 && (
                      <div className="ss-task__sub">
                        <div className="ss-progress" style={{ height: 10, flex: 1 }}><div className="ss-progress__fill" style={{ width: `${(subDone / subCount) * 100}%` }} /></div>
                        <span>{subDone}/{subCount}</span>
                      </div>
                    )}
                  </div>
                  <div className="ss-task__actions">
                    {isJira ? (
                      <button className="ss-iconbtn" aria-label="Open in Jira" onClick={() => window.open(task.jiraUrl, "_blank", "noreferrer")}><ExternalLink size={16} /></button>
                    ) : task.archived ? (
                      <button className="ss-iconbtn" aria-label="Restore task" title="Restore" onClick={() => updateTask(task.id, { archived: false })}><ArchiveRestore size={16} /></button>
                    ) : (
                      <>
                        <button className={`ss-iconbtn ${task.starred ? "is-on" : ""}`} aria-pressed={task.starred} aria-label={task.starred ? "Unstar task" : "Star task"}
                          onClick={() => { const now = !task.starred; updateTask(task.id, { starred: now }); if (now) recordTaskStarred(); }}>
                          <Heart size={16} fill={task.starred ? "currentColor" : "none"} />
                        </button>
                        <button className="ss-iconbtn" aria-expanded={isExpanded} aria-label={isExpanded ? "Hide subtasks" : "Show subtasks"} onClick={() => toggleExpand(task.id)}>
                          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                        <button className="ss-iconbtn" aria-label="Archive task" title="Archive" onClick={() => updateTask(task.id, { archived: true })}><Archive size={16} /></button>
                      </>
                    )}
                  </div>
                </div>

                {isExpanded && !isJira && (
                  <div className="ss-task__subs">
                    {task.subtasks.length === 0 && <div className="ss-task__nosub">No subtasks yet. Break it into tiny steps below.</div>}
                    {task.subtasks.map((sub) => (
                      <label key={sub.id} className={`ss-subtask ${sub.completed ? "is-done" : ""}`}>
                        <span className="ss-check ss-check--sm">
                          <input type="checkbox" checked={sub.completed} onChange={() => toggleSubtask(task.id, sub.id)} />
                          <span aria-hidden />
                        </span>
                        {sub.text}
                      </label>
                    ))}
                    <form className="ss-subtask__add" onSubmit={(e) => { e.preventDefault(); addSubtask(task.id); }}>
                      <input className="ss-input" placeholder="Add a subtask…" aria-label="New subtask"
                        value={subtaskInputs[task.id] || ""} onChange={(e) => setSubtaskInputs((prev) => ({ ...prev, [task.id]: e.target.value }))} />
                      <button className="ss-iconbtn" type="submit" aria-label="Add subtask"><Plus size={16} /></button>
                    </form>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default TaskList;
