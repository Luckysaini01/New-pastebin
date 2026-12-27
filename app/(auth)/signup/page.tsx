"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import PasswordInput from "@/components/PasswordInput";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"username" | "email">("username");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(""); setNote("");
    const values = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (mode === "username") {
        const response = await fetch("/api/auth/username-signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: values.username, password: values.password, fullName: values.fullName }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not create account");
        router.push("/dashboard"); router.refresh();
        return;
      }

      const { data, error: authError } = await createClient().auth.signUp({ email: String(values.email), password: String(values.password), options: { data: { full_name: String(values.fullName || "").trim() } } });
      if (authError) throw authError;
      if (data.session) { router.push("/dashboard"); router.refresh(); }
      else setNote("Check your email to confirm your account, then sign in.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not create account"); }
    finally { setBusy(false); }
  }

  return <main className="auth-wrap"><form onSubmit={submit} className="panel auth-card form-stack">
    <span className="eyebrow">Make a little space</span><h1>Create account</h1>
    <p className="subtle">Sign up with a user ID, any email address, or Google. An account is optional for making pastes.</p>
    <GoogleAuthButton />
    <div className="auth-divider">or use {mode === "username" ? "a user ID" : "email"}</div>
    {mode === "username" ? <label className="field"><span>User ID</span><input required name="username" minLength={3} maxLength={24} pattern="[A-Za-z0-9_]{3,24}" autoCapitalize="none" autoCorrect="off" autoComplete="username" placeholder="letters, numbers, underscore" /></label> : <label className="field"><span>Email address</span><input required name="email" type="email" autoComplete="email" placeholder="Any email provider is fine" /></label>}
    <label className="field"><span>Password</span><PasswordInput required name="password" minLength={8} autoComplete="new-password" /></label>
    <label className="field"><span>Profile name</span><span className="subtle">Optional</span><input name="fullName" maxLength={60} autoComplete="name" placeholder="How should we call you?" /></label>
    {mode === "username" && <p className="subtle">Username-only accounts do not have email password recovery. Keep your user ID and password safe.</p>}
    {error && <div className="notice error">{error}</div>}{note && <div className="notice">{note}</div>}
    <button className="button" disabled={busy}>{busy ? "Creating..." : "Create account"}</button>
    <button className="button secondary" type="button" onClick={() => { setMode(mode === "username" ? "email" : "username"); setError(""); setNote(""); }}>{mode === "username" ? "Use email instead" : "Use a user ID instead"}</button>
    <p className="subtle">Already registered? <Link className="small-link" href="/login">Sign in</Link></p>
  </form></main>;
}
