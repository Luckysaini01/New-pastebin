"use client";
import { useState } from "react";
import Link from "next/link";

export default function PasteTools({ content, note, slug, canEdit }: { content: string; note?: string; slug: string; canEdit: boolean }) {
  const [copied, setCopied] = useState<"content" | "note" | null>(null);
  async function copy(value: string, kind: "content" | "note") {
    try { await navigator.clipboard.writeText(value); setCopied(kind); }
    catch { setCopied(null); }
  }
  function download(value: string, filename: string) {
    const file = new Blob([value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="paste-tools" aria-label="Paste actions">
      <button type="button" className="button secondary" onClick={() => copy(content, "content")}>{copied === "content" ? "✓ Content copied" : "▣ Copy content"}</button>
      <button type="button" className="button secondary" onClick={() => download(content, `paste-${slug}.txt`)}>↓ Download content</button>
      {note?.trim() && <>
        <button type="button" className="button secondary" onClick={() => copy(note, "note")}>{copied === "note" ? "✓ Note copied" : "▣ Copy note"}</button>
        <button type="button" className="button secondary" onClick={() => download(note, `paste-${slug}-notes.txt`)}>↓ Download note</button>
      </>}
      {canEdit && <Link className="button" href={`/dashboard/paste/${slug}/edit`}>✎ Edit / Replace</Link>}
      <span className="sr-only" aria-live="polite">{copied ? `${copied} copied to clipboard` : ""}</span>
    </div>
  );
}
