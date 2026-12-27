import Link from "next/link";
import { formatDate } from "@/lib/date";
import { getRecentPastes } from "@/lib/pastes";
export default async function RecentShared() {
  const pastes = await getRecentPastes();
  if (!pastes.length) return <div className="empty" style={{ marginBottom: 55 }}>Shared pastes will appear here when public snippets are saved.</div>;
  return <div className="paste-list">{pastes.map((paste) => <Link className="paste-card" href={`/p/${paste.slug}`} key={paste.id}><div className="split"><span className="tag">{paste.language}</span>{paste.is_protected && <span aria-label="Password protected">🔒</span>}</div><h3>{paste.title || "Untitled paste"}</h3>{paste.description && <p>{paste.description}</p>}<div className="card-meta"><span>{formatDate(paste.created_at)}</span><span>Open ↗</span></div></Link>)}</div>;
}
