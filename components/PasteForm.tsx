"use client";
import { useState } from "react";
import Link from "next/link";
import { languages } from "@/lib/types";
import PasswordInput from "@/components/PasswordInput";

export default function PasteForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [createdLink, setCreatedLink] = useState<{ url: string; path: string } | null>(null);
  const [copied, setCopied] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const response = await fetch("/api/pastes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save paste");
      const path = `/p/${data.slug}`;
      const url = new URL(path, window.location.origin).toString();
      try {
        const ids = JSON.parse(localStorage.getItem("lucky-recent-pastes") || "[]") as string[];
        localStorage.setItem("lucky-recent-pastes", JSON.stringify([data.slug, ...ids.filter((id) => id !== data.slug)].slice(0, 20)));
      } catch { /* local history is optional */ }
      window.dispatchEvent(new Event("lucky-paste-history-updated"));
      setCreatedLink({ url, path });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  async function copyLink() {
    if (!createdLink) return;
    try { await navigator.clipboard.writeText(createdLink.url); setCopied(true); }
    catch { setError("Could not copy automatically. Select the link and copy it manually."); }
  }

  if (createdLink) return (
    <section className="created-link-card" aria-live="polite">
      <h3><span aria-hidden="true">✅</span> Aapka Pastebin link taiyar hai!</h3>
      <div className="created-link-row">
        <input aria-label="Shareable paste link" readOnly value={createdLink.url} onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className="button copy-link-cta" onClick={copyLink}>{copied ? "✓ Copied" : "▣ Copy Link"}</button>
        <Link className="button secondary open-link-cta" href={createdLink.path}>↗ Open</Link>
      </div>
      {error && <p className="created-link-error">{error}</p>}
      <button type="button" className="create-another-link" onClick={() => { setCreatedLink(null); setCopied(false); setError(""); }}>Create another paste</button>
    </section>
  );

  return (
    <form className="panel form-stack paste-form" onSubmit={submit}>
      <label className="field"><span>Title</span><span className="subtle">Optional</span><input name="title" placeholder="A useful snippet name" maxLength={120} /></label>
      <label className="field"><span>Description</span><span className="subtle">Optional</span><input name="description" placeholder="What is this paste about?" maxLength={300} /></label>
      <label className="field"><span>Content</span><span className="subtle">Required</span><textarea name="content" required minLength={1} placeholder="Paste your code or text here…" /></label>
      <label className="field"><span>Comment / note</span><span className="subtle">Optional</span><input name="note" placeholder="Add a short note" maxLength={500} /></label>
      <div className="form-row">
        <label className="field"><span>Language</span><select name="language" defaultValue="plaintext">{languages.map((language) => <option key={language} value={language}>{language}</option>)}</select></label>
        <label className="field"><span>Visibility</span><select name="visibility" defaultValue="public"><option value="public">Public</option><option value="unlisted">Unlisted · link only</option></select></label>
      </div>
      <label className="field"><span>Paste expiry</span><select name="expiresIn" defaultValue="never"><option value="never">Never expires</option><option value="1d">After 1 day</option><option value="7d">After 7 days</option><option value="30d">After 30 days</option></select></label>
      <label className="field"><span>Password lock</span><span className="subtle">Optional</span><PasswordInput name="password" minLength={4} placeholder="Leave blank for no password" /></label>
      {error && <div className="notice error">{error}</div>}
      <div className="split"><span className="subtle">Your paste is saved after the server confirms it.</span><button className="button" disabled={busy}>{busy ? "Saving…" : "Create share link →"}</button></div>
    </form>
  );
}
