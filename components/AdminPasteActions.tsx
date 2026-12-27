"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function AdminPasteActions({ slug }: { slug: string }) { const router = useRouter(); const [busy, setBusy] = useState(false); async function remove() { if (!window.confirm("Remove this paste from the site?")) return; setBusy(true); const res = await fetch(`/api/admin/pastes/${slug}`, { method: "DELETE" }); if (res.ok) router.refresh(); else { const data = await res.json(); window.alert(data.error || "Moderation delete failed"); setBusy(false); } } return <button className="button danger" onClick={remove} disabled={busy}>{busy ? "Removing…" : "Remove"}</button>; }
