import type { PixelIconName } from "./pixelIcons.generated";

export type ToastTone = "yellow" | "pink" | "matcha" | "lavender" | "blue" | "danger";

export interface ToastInput {
  title: string;
  body?: string;
  kicker?: string;
  icon?: PixelIconName;
  tone?: ToastTone;
  /** ms before auto-dismiss (default 6000; 0 = sticky) */
  duration?: number;
}

export const TOAST_EVENT = "softspace:toast";

/**
 * Show a friendly SoftSpace toast from anywhere (React or plain modules).
 * Rendered by <ToastHost/> which is mounted once in App.
 */
export const notify = (t: ToastInput) => {
  window.dispatchEvent(new CustomEvent<ToastInput>(TOAST_EVENT, { detail: t }));
};
