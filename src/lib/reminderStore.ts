/**
 * Shared reminder store + app-wide scheduler.
 *
 * Previously the 30-second "is anything due?" check lived inside the Reminders
 * page, so in-app reminder toasts only fired while that page was open. The
 * list now lives here (one source of truth), the scheduler is mounted once by
 * the Dashboard shell, and the Reminders page just reads/writes the store.
 * Supabase remains the persistence layer; the service worker sync is unchanged.
 */
import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "./supabase";
import { recordReminderFired } from "./achievements";
import { notify } from "./toast";

export interface Reminder {
  id: string;
  title: string;
  note: string;
  datetime: string; // naive local "YYYY-MM-DDTHH:mm"
  fired: boolean;
  repeat: "none" | "daily" | "weekly";
}

const pad = (n: number) => String(n).padStart(2, "0");
export const formatLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const localNow = () => formatLocalInput(new Date());

let state: { reminders: Reminder[]; loaded: boolean } = { reminders: [], loaded: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const reminderStore = {
  get: () => state,
  subscribe: (l: () => void) => { listeners.add(l); return () => listeners.delete(l); },
  set: (fn: (rs: Reminder[]) => Reminder[]) => {
    state = { ...state, reminders: fn(state.reminders) };
    syncToSW(state.reminders);
    emit();
  },
};

let loading: Promise<void> | null = null;
export const loadReminders = () => {
  if (state.loaded) return Promise.resolve();
  loading ??= (async () => {
    try {
      const { data, error } = await supabase.from("reminders").select("*");
      if (error) console.warn("load reminders:", error);
      state = {
        loaded: true,
        reminders: (data ?? []).map((row) => ({
          id: row.id, title: row.title, note: row.note ?? "",
          datetime: formatLocalInput(new Date(row.datetime)), fired: row.fired, repeat: row.repeat ?? "none",
        })),
      };
    } catch (e) {
      console.warn("load reminders:", e);
      state = { ...state, loaded: true };
    }
    syncToSW(state.reminders);
    emit();
  })();
  return loading;
};

export const useReminders = () => {
  const s = useSyncExternalStore(reminderStore.subscribe, reminderStore.get);
  useEffect(() => { loadReminders(); }, []);
  return s;
};

// Push the unfired list to the service worker so it can notify while the tab is in the background.
const syncToSW = (reminders: Reminder[]) => {
  if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller) return;
  navigator.serviceWorker.controller.postMessage({ type: "SYNC_REMINDERS", reminders: reminders.filter((r) => !r.fired) });
};

const fire = (r: Reminder) => {
  notify({ kicker: "Reminder", title: r.title, body: r.note || undefined, icon: "ui_alarm", tone: "yellow", duration: 12000 });
  if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
    try { new Notification(`Reminder: ${r.title}`, { body: r.note || "Your SoftSpace reminder is here!", icon: "/Favicon.png", tag: r.id }); } catch { /* ignore */ }
  }
  recordReminderFired();
};

/**
 * Mount once (Dashboard). Checks every 30 s. A row's DB update is awaited and
 * only folded into local state on success, so a failed write retries next tick
 * instead of drifting from the DB and double-firing after a refresh.
 */
export const useReminderScheduler = () => {
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      await loadReminders();
      const now = Date.now();
      const due = state.reminders.filter((r) => !r.fired && new Date(r.datetime).getTime() <= now);
      if (!due.length || !alive) return;
      const confirmed: Record<string, Partial<Reminder>> = {};
      await Promise.all(due.map(async (r) => {
        fire(r);
        let patch: Partial<Reminder>; let dbPatch: Record<string, unknown>;
        if (r.repeat === "none") { patch = { fired: true }; dbPatch = { fired: true }; }
        else {
          const d = new Date(r.datetime);
          d.setDate(d.getDate() + (r.repeat === "daily" ? 1 : 7));
          patch = { datetime: formatLocalInput(d) }; dbPatch = { datetime: d.toISOString() };
        }
        const { error } = await supabase.from("reminders").update(dbPatch).eq("id", r.id);
        if (error) console.warn("reminder tick:", error); else confirmed[r.id] = patch;
      }));
      if (Object.keys(confirmed).length) reminderStore.set((rs) => rs.map((r) => (confirmed[r.id] ? { ...r, ...confirmed[r.id] } : r)));
    };
    tick();
    const id = setInterval(tick, 30_000);
    const onCtrl = () => syncToSW(state.reminders);
    navigator.serviceWorker?.addEventListener("controllerchange", onCtrl);
    return () => { alive = false; clearInterval(id); navigator.serviceWorker?.removeEventListener("controllerchange", onCtrl); };
  }, []);
};
