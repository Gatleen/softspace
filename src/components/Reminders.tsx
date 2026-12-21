import { useEffect, useState } from "react";
import { Clock, Trash2, RotateCcw } from "lucide-react";
import SoftSpaceCard from "./ui/SoftSpaceCard";
import SoftButton from "./ui/SoftButton";
import Segmented from "./ui/Segmented";
import EmptyState from "./ui/EmptyState";
import PixelIcon from "./ui/PixelIcon";
import { recordReminderCreated } from "../lib/achievements";
import { supabase } from "../lib/supabase";
import { TOAST_KEY } from "../lib/reminderSignals";
import { useReminders, reminderStore, localNow, type Reminder } from "../lib/reminderStore";
import "./reminders.css";

export type { Reminder };

const fmtDatetime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
const minutesUntil = (iso: string, now: number) => Math.round((new Date(iso).getTime() - now) / 60000);
const whenLabel = (r: Reminder, now: number) => {
  if (r.fired) return fmtDatetime(r.datetime);
  const m = minutesUntil(r.datetime, now);
  if (m < 0) return "Overdue";
  if (m < 60) return `In ${m} min`;
  if (m < 60 * 24) return `In ${Math.round(m / 60)} h · ${new Date(r.datetime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  return fmtDatetime(r.datetime);
};
const statusPill = (r: Reminder, now: number) => {
  if (r.fired) return { label: "Done", bg: "var(--ss-matcha-50)", fg: "var(--ss-matcha-ink)" };
  const m = minutesUntil(r.datetime, now);
  if (m < 0) return { label: "Overdue", bg: "var(--ss-danger-50)", fg: "var(--ss-danger-ink)" };
  if (m < 120) return { label: "Soon", bg: "var(--ss-pink-50)", fg: "var(--ss-pink-ink)" };
  return { label: "Later", bg: "var(--ss-blue-50)", fg: "var(--ss-blue-ink)" };
};

const Reminders = () => {
  const { reminders, loaded } = useReminders();
  const [notifPerm, setNotifPerm] = useState<NotificationPermission>(typeof Notification !== "undefined" ? Notification.permission : "denied");
  const [form, setForm] = useState({ title: "", note: "", datetime: localNow(), repeat: "none" as Reminder["repeat"] });
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(id); }, []);

  const requestPerm = async () => {
    if (typeof Notification === "undefined") return;
    setNotifPerm(await Notification.requestPermission());
  };

  const addReminder = () => {
    if (!form.title.trim()) { setError("Give your reminder a little title."); return; }
    if (!form.datetime) { setError("Pick a date and time."); return; }
    setError("");
    const r: Reminder = { id: crypto.randomUUID(), title: form.title.trim(), note: form.note.trim(), datetime: form.datetime, fired: false, repeat: form.repeat };
    reminderStore.set((p) => [...p, r]);
    setForm({ title: "", note: "", datetime: localNow(), repeat: "none" });
    recordReminderCreated();
    supabase.from("reminders").insert({ id: r.id, title: r.title, note: r.note, datetime: new Date(r.datetime).toISOString(), fired: r.fired, repeat: r.repeat })
      .then(({ error }) => { if (error) console.warn("addReminder:", error); });
  };
  const deleteReminder = (id: string) => {
    reminderStore.set((p) => p.filter((r) => r.id !== id));
    supabase.from("reminders").delete().eq("id", id).then(({ error }) => { if (error) console.warn("deleteReminder:", error); });
  };
  const reschedule = (id: string) => {
    const d = new Date();
    d.setHours(d.getHours() + 1);
    const pad = (n: number) => String(n).padStart(2, "0");
    const next = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    reminderStore.set((p) => p.map((r) => (r.id === id ? { ...r, fired: false, datetime: next } : r)));
    supabase.from("reminders").update({ fired: false, datetime: d.toISOString() }).eq("id", id).then(({ error }) => { if (error) console.warn("reschedule:", error); });
  };
  const clearDone = () => {
    const doneIds = reminders.filter((r) => r.fired).map((r) => r.id);
    reminderStore.set((p) => p.filter((r) => !r.fired));
    if (doneIds.length) supabase.from("reminders").delete().in("id", doneIds).then(({ error }) => { if (error) console.warn("clearDone:", error); });
  };

  const sorted = [...reminders].sort((a, b) => (a.fired !== b.fired ? (a.fired ? 1 : -1) : new Date(a.datetime).getTime() - new Date(b.datetime).getTime()));
  const firedCount = reminders.filter((r) => r.fired).length;
  const notif = notifPerm === "granted"
    ? { title: "Notifications are on", sub: "We'll nudge you gently, even when SoftSpace is in another tab.", tone: "matcha" }
    : notifPerm === "denied"
      ? { title: "Notifications are blocked", sub: "Allow them in your browser's site settings to get nudges off-tab.", tone: "yellow" }
      : { title: "Turn on notifications?", sub: "So we can nudge you even when SoftSpace isn't the active tab.", tone: "yellow" };

  return (
    <div className="ss-rem">
      <div className={`ss-rem__notif ss-rem__notif--${notif.tone}`}>
        <PixelIcon name={notifPerm === "granted" ? "bell" : "ui_alarm"} size={32} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <b>{notif.title}</b>
          <div>{notif.sub}</div>
        </div>
        {notifPerm === "default" && <SoftButton size="sm" variant="secondary" onClick={requestPerm}>Enable</SoftButton>}
      </div>

      <div className="ss-rem__layout">
        <div className="ss-rem__list">
          {!loaded ? (
            <div className="ss-card" style={{ padding: 18 }}><div className="ss-skel" style={{ height: 64 }} /></div>
          ) : sorted.length === 0 ? (
            <div className="ss-card"><EmptyState icon="ui_alarm" title="No nudges yet" text="Set your first gentle reminder with the form." /></div>
          ) : (
            <ul>
              {sorted.map((r) => {
                const st = statusPill(r, now);
                return (
                  <li key={r.id} className={`ss-rem__item ${r.fired ? "is-done" : ""}`}>
                    <span className="ss-rem__icon"><PixelIcon name={r.fired ? "ui_check" : r.repeat === "none" ? "ui_alarm" : "bell"} size={32} /></span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="ss-rem__title">{r.title}</div>
                      {r.note && <div className="ss-rem__note">{r.note}</div>}
                      <div className="ss-rem__chips">
                        <span className="ss-chip"><Clock size={12} /> {whenLabel(r, now)}</span>
                        {r.repeat !== "none" && <span className="ss-chip" style={{ ["--chip-bg" as string]: "var(--ss-lavender-50)", ["--chip-fg" as string]: "var(--ss-lavender-ink)" }}>Repeats {r.repeat}</span>}
                      </div>
                    </div>
                    <div className="ss-rem__side">
                      <span className="ss-chip" style={{ ["--chip-bg" as string]: st.bg, ["--chip-fg" as string]: st.fg }}>{st.label}</span>
                      <div style={{ display: "flex", gap: 4 }}>
                        {r.fired && <button className="ss-iconbtn" aria-label={`Snooze ${r.title} for an hour`} title="Remind me again in 1 hour" onClick={() => reschedule(r.id)}><RotateCcw size={15} /></button>}
                        <button className="ss-iconbtn" aria-label={`Delete ${r.title}`} title="Delete" onClick={() => deleteReminder(r.id)}><Trash2 size={15} /></button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {firedCount > 0 && <SoftButton variant="ghost" size="sm" onClick={clearDone}>Clear finished ({firedCount})</SoftButton>}
        </div>

        <aside className="ss-rem__form">
          <SoftSpaceCard icon="ui_plus" tone="yellow" title="New reminder" subtitle="Future you says thank you">
            <form onSubmit={(e) => { e.preventDefault(); addReminder(); }} style={{ display: "grid", gap: 12 }}>
              <div>
                <label className="ss-label" htmlFor="rem-title">Title</label>
                <input id="rem-title" className="ss-input" placeholder="Take a stretch break" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label className="ss-label" htmlFor="rem-note">Note <span style={{ textTransform: "none", letterSpacing: 0, fontWeight: 700 }}>(optional)</span></label>
                <textarea id="rem-note" className="ss-input" rows={2} style={{ resize: "vertical" }} placeholder="Any extra details…" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
              <div>
                <label className="ss-label" htmlFor="rem-when">Date &amp; time</label>
                <input id="rem-when" type="datetime-local" className="ss-input" value={form.datetime} onChange={(e) => setForm({ ...form, datetime: e.target.value })} />
              </div>
              <div>
                <div className="ss-label">Repeat</div>
                <Segmented label="Repeat" value={form.repeat} onChange={(v) => setForm({ ...form, repeat: v })}
                  options={[{ value: "none", label: "Once" }, { value: "daily", label: "Daily" }, { value: "weekly", label: "Weekly" }]} />
              </div>
              {error && <div className="ss-alert ss-alert--error" role="alert">{error}</div>}
              <SoftButton type="submit" icon="ui_alarm" block>Set reminder</SoftButton>
            </form>
          </SoftSpaceCard>
        </aside>
      </div>
    </div>
  );
};

// Kept for backwards compatibility with anything importing it from here
export { TOAST_KEY };

export default Reminders;
