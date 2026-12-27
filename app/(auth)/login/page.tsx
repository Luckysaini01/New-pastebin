"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import PasswordInput from "@/components/PasswordInput";
import { createClient } from "@/lib/supabase/client";
import { isValidUsername, usernameAuthEmail } from "@/lib/username";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const values = Object.fromEntries(new FormData(e.currentTarget));
      const identifier = String(values.identifier || "").trim();
      const email = identifier.includes("@") ? identifier : isValidUsername(identifier) ? usernameAuthEmail(identifier) : "";
      if (!email) throw new Error("Enter your email or a valid user ID (3–24 letters, numbers, or underscore).");
      const { error: authError } = await createClient().auth.signInWithPassword({ email, password: String(values.password || "") });
      if (authError) throw new Error("User ID/email or password did not match.");
      router.push("/dashboard"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not sign in"); }
    finally { setBusy(false); }
  }

  return <main className="auth-wrap"><form onSubmit={submit} className="panel auth-card form-stack">
    <span className="eyebrow">Welcome back</span><h1>Sign in</h1><p className="subtle">Pick up where your snippets left off.</p>
    <GoogleAuthButton />
    <div className="auth-divider">or use email or user ID</div>
    <label className="field"><span>Email or user ID</span><input required name="identifier" autoComplete="username" autoCapitalize="none" autoCorrect="off" placeholder="name@example.com or lucky123" /></label>
    <label className="field"><span>Password</span><PasswordInput required name="password" autoComplete="current-password" /></label>
    {error && <div className="notice error">{error}</div>}
    <button className="button" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
    <p className="subtle">New here? <Link className="small-link" href="/signup">Create an account</Link></p>
  </form></main>;
}
