"use client";
import { useState } from "react";
import PasswordInput from "@/components/PasswordInput";

export default function AdminPinModal() {
  const [key, setKey] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/verify-key", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Admin key did not match.");
      window.location.reload();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Admin verification failed."); setBusy(false); }
  }
  return <form className="panel form-stack admin-key-form" onSubmit={submit}>
    <span className="eyebrow">Admin access</span><h2 style={{ margin: 0 }}>Enter the admin key</h2>
    <p className="subtle">This private key opens the all-users notes and moderation panel.</p>
    <label className="field"><span>Admin secret key</span><PasswordInput name="key" autoComplete="current-password" value={key} onChange={(e) => setKey(e.target.value)} required /></label>
    {message && <div className="notice error">{message}</div>}
    <button className="button" disabled={busy}>{busy ? "Checking..." : "Unlock admin portal"}</button>
  </form>;
}

