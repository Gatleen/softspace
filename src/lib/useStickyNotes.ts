import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

export interface StickyNote {
  id: number;
  text: string;
  bgColor: string;
  textColor: string;
}

const KEY = "softspace_sticky_notes_v1";

const load = (): StickyNote[] => {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/**
 * Sticky notes used to live only in React state and vanished on refresh.
 * They now persist to this device (localStorage) — no backend change needed.
 */
export const useStickyNotes = (): [StickyNote[], Dispatch<SetStateAction<StickyNote[]>>] => {
  const [notes, setNotes] = useState<StickyNote[]>(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch { /* storage full / private mode */ }
  }, [notes]);
  return [notes, setNotes];
};
