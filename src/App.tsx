import { useCallback, useEffect, useState } from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { system } from "./theme";
import StartPage from "./pages/StartPage";
import SignInPage from "./pages/SignInPage";
import LoadingScreen from "./pages/LoadingScreen";
import Dashboard from "./pages/Dashboard";
import ToastHost from "./components/ui/ToastHost";
import { supabase } from "./lib/supabase";

type Phase = "start" | "auth" | "loading" | "app";

/** Once you've walked through the intro in this browser session, a refresh drops you straight back into your room. */
const ENTERED_KEY = "softspace_entered";
const initialPhase = (): Phase => {
  try { return sessionStorage.getItem(ENTERED_KEY) === "1" ? "app" : "start"; } catch { return "start"; }
};

function App() {
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const [signedIn, setSignedIn] = useState(false);

  // Register the service worker for background reminder notifications
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .catch((err) => console.warn("SW registration failed:", err));
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data?.session)).catch(() => {});
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);

  const enterApp = useCallback(() => {
    try { sessionStorage.setItem(ENTERED_KEY, "1"); } catch { /* private mode */ }
    setPhase("app");
  }, []);

  const signOut = useCallback(async () => {
    try { await supabase.auth.signOut(); } catch { /* offline */ }
    try { sessionStorage.removeItem(ENTERED_KEY); } catch { /* ignore */ }
    setPhase("start");
  }, []);

  return (
    <ChakraProvider value={system}>
      {phase === "start"   && <StartPage onEnter={() => setPhase("auth")} />}
      {phase === "auth"    && <SignInPage onSuccess={() => setPhase("loading")} onGuest={() => setPhase("loading")} />}
      {phase === "loading" && <LoadingScreen onComplete={enterApp} />}
      {phase === "app"     && <Dashboard onSignOut={signedIn ? signOut : undefined} />}
      <ToastHost />
    </ChakraProvider>
  );
}

export default App;
