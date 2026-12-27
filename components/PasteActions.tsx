"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function PasteActions({ slug }: { slug: string }) { const router = useRouter(); const [busy, setBusy] = useState(false); async function remove() { if (!window.confirm("Delete this paste permanently? This cannot be undone.")) return; setBusy(true); const res = await fetch(`/api/pastes/${slug}`, { method: "DELETE" }); if (res.ok) router.refresh(); else { const data = await res.json(); window.alert(data.error || "Delete failed"); setBusy(false); } } return <button className="button danger" disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete"}</button>; }
