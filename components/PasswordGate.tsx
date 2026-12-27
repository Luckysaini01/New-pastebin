"use client";
import { useState } from "react";
import PasteViewerClient from "@/components/PasteViewerClient";
import PasswordInput from "@/components/PasswordInput";

type UnlockedPaste = { content: string; language: string; title: string; slug: string; note?: string };

export default function PasswordGate({ slug, canEdit = false }: { slug: string; canEdit?: boolean }) {
  const [password, setPassword] = useState("");
  const [paste, setPaste] = useState<UnlockedPaste | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const res = await fetch(`/api/pastes/${slug}/verify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not unlock paste");
      setPaste(data.paste as UnlockedPaste);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); }
    finally { setBusy(false); }
  }
  if (paste) return <PasteViewerClient {...paste} canEdit={canEdit} />;
  return <form className="panel form-stack" onSubmit={submit} style={{ maxWidth: 440, margin: "35px auto" }}><span className="eyebrow">Protected paste</span><h2 style={{ margin: 0 }}>Enter the password</h2><p className="subtle" style={{ margin: 0 }}>The code stays hidden until the password is verified.</p><label className="field">Password<PasswordInput autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>{error && <div className="notice error">{error}</div>}<button className="button" disabled={busy}>{busy ? "Checking…" : "Unlock paste"}</button></form>;
}
