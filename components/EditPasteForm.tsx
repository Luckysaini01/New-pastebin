"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Paste } from "@/lib/types";
import { languages } from "@/lib/types";
import PasswordInput from "@/components/PasswordInput";

export default function EditPasteForm({ paste, hasPassword }: { paste: Omit<Paste, "password_hash">; hasPassword: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const response = await fetch(`/api/pastes/${paste.slug}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update paste");
      router.push(`/p/${paste.slug}`); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); setBusy(false); }
  }

  return <form className="panel form-stack" onSubmit={submit}>
    <label className="field">Title<input name="title" defaultValue={paste.title} maxLength={120} /></label>
    <label className="field">Description<input name="description" defaultValue={paste.description || ""} maxLength={300} /></label>
    <label className="field">Code or text<textarea name="content" required defaultValue={paste.content || ""} /></label>
    <label className="field">Comment / note<input name="note" defaultValue={paste.note || ""} maxLength={500} /></label>
    <div className="form-row">
      <label className="field">Language<select name="language" defaultValue={paste.language}>{languages.map((language) => <option key={language}>{language}</option>)}</select></label>
      <label className="field">Visibility<select name="visibility" defaultValue={paste.visibility}><option value="public">Public</option><option value="unlisted">Unlisted · link only</option></select></label>
    </div>
    <label className="field">Paste expiry<select name="expiresIn" defaultValue={paste.expires_at ? "keep" : "never"}>{paste.expires_at && <option value="keep">Keep current expiry</option>}<option value="never">Never expires</option><option value="1d">After 1 day</option><option value="7d">After 7 days</option><option value="30d">After 30 days</option></select></label>
    <label className="field">Password action<select name="passwordAction" defaultValue={hasPassword ? "keep" : "remove"}><option value="keep">Keep current setting</option><option value="set">Set a new password</option><option value="remove">Remove password lock</option></select></label>
    <label className="field">New password<PasswordInput name="password" minLength={4} placeholder="Used only when setting a new password" /></label>
    {error && <div className="notice error">{error}</div>}
    <button className="button" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button>
  </form>;
}
