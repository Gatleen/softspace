import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Clock, Trash2 } from "lucide-react";
import SoftSpaceCard from "./ui/SoftSpaceCard";
import SoftButton from "./ui/SoftButton";
import Modal from "./ui/Modal";
import EmptyState from "./ui/EmptyState";
import PixelIcon from "./ui/PixelIcon";
import "./calendar.css";

interface EventDetails { title: string; time: string; location: string }
type CalendarEvents = Record<string, EventDetails[]>;

const STORE = "softspace_calendar_events_v1";
const loadEvents = (): CalendarEvents => {
  try { return JSON.parse(localStorage.getItem(STORE) || "{}") ?? {}; } catch { return {}; }
};
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");

/** Month calendar with little "moments". Events now persist on this device. */
const CalendarWidget = ({ currentDate }: { currentDate: Date }) => {
  const [viewDate, setViewDate] = useState(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [events, setEvents] = useState<CalendarEvents>(loadEvents);
  const [newEvent, setNewEvent] = useState<EventDetails>({ title: "", time: "", location: "" });

  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify(events)); } catch { /* ignore */ }
  }, [events]);

  const y = viewDate.getFullYear(), m = viewDate.getMonth();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const startDay = new Date(y, m, 1).getDay();
  const keyFor = (day: number) => `${y}-${pad(m + 1)}-${pad(day)}`;
  const todayKey = `${currentDate.getFullYear()}-${pad(currentDate.getMonth() + 1)}-${pad(currentDate.getDate())}`;
  const monthName = viewDate.toLocaleString(undefined, { month: "long" });
  const isThisMonth = y === currentDate.getFullYear() && m === currentDate.getMonth();

  const open = (day: number) => { setSelectedDate(keyFor(day)); setNewEvent({ title: "", time: "", location: "" }); };
  const close = () => setSelectedDate(null);
  const save = () => {
    if (!selectedDate || !newEvent.title.trim()) return;
    setEvents((prev) => ({ ...prev, [selectedDate]: [...(prev[selectedDate] || []), { ...newEvent, title: newEvent.title.trim() }] }));
    setNewEvent({ title: "", time: "", location: "" });
  };
  const remove = (idx: number) => {
    if (!selectedDate) return;
    setEvents((prev) => {
      const list = (prev[selectedDate] || []).filter((_, i) => i !== idx);
      const next = { ...prev };
      if (list.length) next[selectedDate] = list; else delete next[selectedDate];
      return next;
    });
  };

  const selDate = selectedDate ? new Date(selectedDate + "T00:00:00") : null;
  const dayEvents = selectedDate ? events[selectedDate] ?? [] : [];

  return (
    <SoftSpaceCard
      icon="calendar"
      tone="blue"
      title={`${monthName} ${y}`}
      subtitle="Tap a day to add a moment"
      bodyPadding="12px 14px 16px"
      headerRight={
        <div style={{ display: "flex", gap: 4 }}>
          <button className="ss-iconbtn" aria-label="Previous month" onClick={() => setViewDate(new Date(y, m - 1, 1))}><ChevronLeft size={18} /></button>
          <button className="ss-iconbtn" aria-label="Next month" onClick={() => setViewDate(new Date(y, m + 1, 1))}><ChevronRight size={18} /></button>
        </div>
      }
    >
      <div className="ss-cal" role="grid" aria-label={`${monthName} ${y}`}>
        {DAY_LABELS.map((d) => <div key={d} className="ss-cal__dow" role="columnheader">{d}</div>)}
        {Array.from({ length: startDay }).map((_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const k = keyFor(day);
          const count = events[k]?.length ?? 0;
          const dow = (startDay + day - 1) % 7;
          return (
            <button
              key={day}
              role="gridcell"
              className={`ss-cal__day ${k === todayKey ? "is-today" : ""} ${dow === 0 || dow === 6 ? "is-weekend" : ""}`}
              aria-label={`${day} ${monthName}${count ? `, ${count} moment${count > 1 ? "s" : ""}` : ""}`}
              onClick={() => open(day)}
            >
              <span>{day}</span>
              {count > 0 && (
                <span className="ss-cal__dots" aria-hidden>
                  {Array.from({ length: Math.min(count, 3) }).map((_, i) => <i key={i} />)}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {!isThisMonth && (
        <div style={{ marginTop: 10, textAlign: "center" }}>
          <SoftButton size="sm" variant="ghost" onClick={() => setViewDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1))}>Back to today</SoftButton>
        </div>
      )}

      <Modal open={!!selectedDate} onClose={close} label="Plan a moment">
        <div className="ss-card__head" style={{ ["--head-bg" as string]: "var(--ss-blue-50)" }}>
          <PixelIcon name="calendar" size={32} />
          <div>
            <h3 className="ss-card__title">{selDate?.toLocaleDateString(undefined, { weekday: "long" })}</h3>
            <div className="ss-card__sub">{selDate?.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}</div>
          </div>
        </div>
        <div style={{ padding: 18 }}>
          {dayEvents.length > 0 ? (
            <ul className="ss-cal__list">
              {dayEvents.map((evt, idx) => (
                <li key={idx}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 800 }}>{evt.title}</div>
                    <div style={{ display: "flex", gap: 12, fontSize: 12.5, color: "var(--ss-ink-3)", fontWeight: 700 }}>
                      {evt.time && <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}><Clock size={12} />{evt.time}</span>}
                      {evt.location && <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}><MapPin size={12} />{evt.location}</span>}
                    </div>
                  </div>
                  <button className="ss-iconbtn" aria-label={`Delete ${evt.title}`} onClick={() => remove(idx)}><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="cherry_blossom" size={32} title="Nothing planned yet" text="Add a little moment below." />
          )}

          <form onSubmit={(e) => { e.preventDefault(); save(); }} style={{ marginTop: 14, display: "grid", gap: 10 }}>
            <div>
              <label className="ss-label" htmlFor="cal-title">What's the plan?</label>
              <input id="cal-title" className="ss-input" placeholder="Coffee with Amira" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label className="ss-label" htmlFor="cal-time">Time</label>
                <input id="cal-time" type="time" className="ss-input" value={newEvent.time} onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })} />
              </div>
              <div>
                <label className="ss-label" htmlFor="cal-where">Where</label>
                <input id="cal-where" className="ss-input" placeholder="Café" value={newEvent.location} onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
              <SoftButton variant="secondary" onClick={close}>Done</SoftButton>
              <SoftButton type="submit" variant="primary" icon="ui_plus" disabled={!newEvent.title.trim()}>Save moment</SoftButton>
            </div>
          </form>
        </div>
      </Modal>
    </SoftSpaceCard>
  );
};

export default CalendarWidget;
