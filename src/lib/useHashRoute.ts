import { useCallback, useEffect, useState } from "react";
import { ROUTES, type ViewId } from "./routes";

const parse = (): ViewId => {
  const id = window.location.hash.replace(/^#\/?/, "").split(/[/?]/)[0];
  return (ROUTES.some((r) => r.id === id) ? id : "dashboard") as ViewId;
};

/**
 * Tiny hash router (#/tasks, #/games …) so every view has a real URL:
 * refresh keeps your place, the browser back button works, links can be shared.
 * Hash-based so it needs no server rewrites on Vercel.
 */
export const useHashRoute = () => {
  const [view, setViewState] = useState<ViewId>(parse);
  useEffect(() => {
    const on = () => setViewState(parse());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const setView = useCallback((id: ViewId) => {
    if (parse() !== id) window.location.hash = `/${id}`;
    else setViewState(id);
    window.scrollTo({ top: 0 });
  }, []);
  return [view, setView] as const;
};
