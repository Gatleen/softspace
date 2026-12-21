import { useState } from "react";
import { ArrowRight, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import SoftButton from "../components/ui/SoftButton";
import Segmented from "../components/ui/Segmented";
import PixelIcon from "../components/ui/PixelIcon";
import SceneDecor from "./SceneDecor";
import { supabase } from "../lib/supabase";
import "./intro.css";

interface Props {
  onSuccess: () => void;
  onGuest: () => void;
}

const SignInPage = ({ onSuccess, onGuest }: Props) => {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async () => {
    setError("");
    setSuccessMsg("");
    if (!email.trim() || !password.trim()) { setError("Please fill in all fields."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: displayName.trim() || email.split("@")[0] } },
        });
        if (error) throw error;
        setSuccessMsg("Account created! Check your email to verify, then sign in.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        onSuccess();
      }
    } catch (err: unknown) {
      setError(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="ss-scene">
      <SceneDecor />
      <div className="ss-auth">
        <div className="ss-auth__brand">
          <img src="/Llama1.png" alt="" className="ss-lumi" style={{ width: 150 }} />
          <div>
            <div className="ss-wordmark" style={{ fontSize: 60 }}>SoftSpace</div>
            <div className="ss-tagline">your digital sanctuary</div>
          </div>
          <p style={{ margin: 0, padding: "10px 16px", background: "var(--ss-paper)", border: "2px dashed var(--ss-line-2)", borderRadius: 14, fontWeight: 600, fontStyle: "italic", color: "var(--ss-ink-2)", fontSize: 14 }}>
            “A calm space to focus, reflect and grow, one task at a time.”
          </p>
        </div>

        <form className="ss-auth__form" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} noValidate>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Segmented label="Account" value={mode} onChange={(m) => { setMode(m); setError(""); setSuccessMsg(""); }}
              options={[{ value: "signin", label: "Sign in" }, { value: "signup", label: "Sign up" }]} />
          </div>
          <div>
            <h1 className="ss-auth__title">{mode === "signin" ? "Welcome back" : "Join SoftSpace"} <PixelIcon name="sparkle" size={32} /></h1>
            <p className="ss-auth__sub">{mode === "signin" ? "Sign in to continue your journey" : "Create your account to get started"}</p>
          </div>

          {mode === "signup" && (
            <div>
              <label className="ss-label" htmlFor="auth-name">Display name</label>
              <div className="ss-field">
                <User size={16} aria-hidden />
                <input id="auth-name" className="ss-input" placeholder="Your name or nickname" autoComplete="nickname" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              </div>
            </div>
          )}
          <div>
            <label className="ss-label" htmlFor="auth-email">Email</label>
            <div className="ss-field">
              <Mail size={16} aria-hidden />
              <input id="auth-email" className="ss-input" type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="ss-label" htmlFor="auth-pass">Password</label>
            <div className="ss-field">
              <Lock size={16} aria-hidden />
              <input id="auth-pass" className="ss-input" type={showPassword ? "text" : "password"} style={{ paddingRight: 44 }}
                placeholder={mode === "signup" ? "At least 6 characters" : "Your password"} autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="ss-field__eye" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <div className="ss-alert ss-alert--error" role="alert"><PixelIcon name="ui_lock" size={24} />{error}</div>}
          {successMsg && <div className="ss-alert ss-alert--success" role="status"><PixelIcon name="envelope" size={24} />{successMsg}</div>}

          <SoftButton type="submit" size="lg" block loading={loading} trailing={!loading && <ArrowRight size={20} />}>
            {mode === "signin" ? "Sign in" : "Create account"}
          </SoftButton>
          <div style={{ textAlign: "center" }}>
            <button type="button" className="ss-linkbtn" onClick={onGuest}>Continue as guest</button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default SignInPage;
