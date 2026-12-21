/**
 * Turns raw Supabase/PostgREST errors into plain-language explanations,
 * so a missing table or a permissions rule doesn't just say "Supabase error".
 */
export interface DbProblem {
  kind: "missing_table" | "missing_column" | "permission" | "offline" | "other";
  title: string;
  detail: string;
  raw: string;
}

interface PgLikeError { message?: string; code?: string; details?: string | null; hint?: string | null }

export const explainDbError = (err: PgLikeError | null | undefined, table: string): DbProblem => {
  const msg = err?.message ?? "Unknown error";
  const code = err?.code ?? "";
  const raw = [code, msg].filter(Boolean).join(" · ");
  const lower = msg.toLowerCase();

  if (code === "PGRST205" || code === "42P01" || lower.includes("could not find the table") || (lower.includes("relation") && lower.includes("does not exist"))) {
    return { kind: "missing_table", title: `The "${table}" table doesn't exist in Supabase yet`, detail: "Run the Learning setup script once and this page will start working.", raw };
  }
  if (code === "PGRST204" || code === "42703" || (lower.includes("column") && (lower.includes("does not exist") || lower.includes("could not find")))) {
    const col = /'([^']+)' column|column "?([\w.]+)"?/i.exec(msg);
    const name = col?.[1] ?? col?.[2];
    return { kind: "missing_column", title: `The "${table}" table is missing a column${name ? ` (${name})` : ""}`, detail: "The setup script adds any missing columns without touching your existing data.", raw };
  }
  if (code === "42501" || lower.includes("row-level security") || lower.includes("permission denied")) {
    return { kind: "permission", title: `Supabase isn't allowing the app to use "${table}"`, detail: "Its access rules (row-level security) are blocking it. The setup script adds a rule that lets SoftSpace read and write it.", raw };
  }
  if (lower.includes("failed to fetch") || lower.includes("network") || lower.includes("load failed")) {
    return { kind: "offline", title: "Couldn't reach Supabase", detail: "Check your internet connection, then try again.", raw };
  }
  return { kind: "other", title: `Something went wrong with "${table}"`, detail: "The technical message below says what Supabase reported.", raw };
};
