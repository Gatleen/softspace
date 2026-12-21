import type { PixelIconName } from "./pixelIcons.generated";
import type { CardTone } from "../components/ui/SoftSpaceCard";

export type ViewId =
  | "dashboard" | "tasks" | "reminders" | "focus"
  | "journal" | "mood"
  | "learning" | "finance"
  | "games" | "achievements" | "companions";

export interface RouteDef {
  id: ViewId;
  /** Short nav label */
  label: string;
  /** Page title shown in the page header */
  title: string;
  blurb: string;
  icon: PixelIconName;
  group: "home" | "plan" | "reflect" | "grow" | "play";
  tone: CardTone;
}

export const ROUTES: RouteDef[] = [
  { id: "dashboard", label: "Home", title: "My Room", blurb: "Your cozy little overview", icon: "ui_home", group: "home", tone: "pink" },
  { id: "tasks", label: "Tasks", title: "My Daily Tasks", blurb: "Stay gentle, stay productive", icon: "ui_tasks", group: "plan", tone: "matcha" },
  { id: "reminders", label: "Reminders", title: "Gentle Nudges", blurb: "Future you says thank you", icon: "ui_alarm", group: "plan", tone: "yellow" },
  { id: "focus", label: "Focus", title: "Focus Mode", blurb: "One cozy pomodoro at a time", icon: "ui_focus", group: "plan", tone: "lavender" },
  { id: "journal", label: "Journal", title: "Dear Diary", blurb: "Thoughts, memories and little wins", icon: "ui_journal", group: "reflect", tone: "pink" },
  { id: "mood", label: "Mood", title: "How are you feeling?", blurb: "Check in with yourself", icon: "ui_mood", group: "reflect", tone: "yellow" },
  { id: "learning", label: "Learning", title: "Study Nook", blurb: "Courses, projects and daily logs", icon: "ui_grad_cap", group: "grow", tone: "blue" },
  { id: "finance", label: "Finance", title: "Money Diary", blurb: "Track, save and dream", icon: "ui_piggy", group: "grow", tone: "matcha" },
  { id: "games", label: "Games", title: "Cozy Arcade", blurb: "Little games for little breaks", icon: "ui_games", group: "play", tone: "lavender" },
  { id: "achievements", label: "Badges", title: "Hall of Fame", blurb: "Stickers you've earned along the way", icon: "ui_trophy", group: "play", tone: "yellow" },
  { id: "companions", label: "Friends", title: "SoftSpace Sanctuary", blurb: "Tap a friend to read their diary page", icon: "ui_friends", group: "play", tone: "sage" },
];

export const ROUTE_GROUPS: { id: RouteDef["group"]; label: string }[] = [
  { id: "home", label: "" },
  { id: "plan", label: "Plan" },
  { id: "reflect", label: "Reflect" },
  { id: "grow", label: "Grow" },
  { id: "play", label: "Play" },
];

export const routeById = (id: string): RouteDef => ROUTES.find((r) => r.id === id) ?? ROUTES[0];

/** Primary tabs on the mobile bottom bar (the rest live under "More"). */
export const MOBILE_TABS: ViewId[] = ["dashboard", "tasks", "journal", "games"];
