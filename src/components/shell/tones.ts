import type { CardTone } from "../ui/SoftSpaceCard";

export const TONE_TINT: Record<CardTone, string> = {
  cream: "var(--ss-paper-2)",
  pink: "var(--ss-pink)",
  matcha: "var(--ss-matcha)",
  yellow: "var(--ss-yellow)",
  blue: "var(--ss-blue)",
  lavender: "var(--ss-lavender)",
  sage: "var(--ss-sage)",
};

export const TONE_WASH: Record<CardTone, string> = {
  cream: "var(--ss-paper-2)",
  pink: "var(--ss-pink-50)",
  matcha: "var(--ss-matcha-50)",
  yellow: "var(--ss-yellow-50)",
  blue: "var(--ss-blue-50)",
  lavender: "var(--ss-lavender-50)",
  sage: "var(--ss-sage-50)",
};
