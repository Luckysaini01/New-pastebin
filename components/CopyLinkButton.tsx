"use client";
import { useState } from "react";

export default function CopyLinkButton({ path }: { path: string }) {
  const [status, setStatus] = useState<"ready" | "copied" | "error">("ready");
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
      setStatus("copied");
    } catch { setStatus("error"); }
  }
  return <button type="button" className="button secondary" onClick={copyLink} aria-live="polite">{status === "copied" ? "Copied!" : status === "error" ? "Copy failed" : "Copy link"}</button>;
}
