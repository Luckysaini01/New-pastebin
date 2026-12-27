"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ProfileForm({ initialName, email }: { initialName: string; email: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { error: updateError } = await createClient().auth.updateUser({ data: { full_name: name.trim() } });
      if (updateError) throw updateError;
      setMessage("Profile name saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update your profile.");
    } finally { setBusy(false); }
  }

  return (
    <form className="panel form-stack profile-form" onSubmit={save}>
      <div className="profile-form-intro"><span className="profile-avatar large">{(name.trim()[0] || email.trim()[0] || "U").toUpperCase()}</span><div><strong>Your account</strong><span>{email}</span></div></div>
      <label className="field"><span>Display name</span><span className="subtle">Shown in your navbar</span><input name="full_name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Enter your name" autoComplete="name" /></label>
      <p className="subtle profile-hint">Your name is stored in your account profile. You can change it anytime.</p>
      {error && <div className="notice error">{error}</div>}
      {message && <div className="notice">{message}</div>}
      <button className="button" disabled={busy}>{busy ? "Saving…" : "Save name"}</button>
    </form>
  );
}
