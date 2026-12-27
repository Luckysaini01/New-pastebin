import { Suspense } from "react";
import { io } from "next/cache";

import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { getPaste } from "@/lib/pastes";
import { hasUnlockToken } from "@/lib/security";
import { formatDate } from "@/lib/date";
import PasteViewer from "@/components/PasteViewer";
import PasswordGate from "@/components/PasswordGate";
import CopyLinkButton from "@/components/CopyLinkButton";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

type PasteRouteProps = Pick<PageProps<"/p/[slug]">, "params">;
async function PasteContent({ params }: PasteRouteProps) {
  await io();
  const { slug } = await params; const paste = await getPaste(slug); if (!paste) notFound();
  const locked = Boolean(paste.is_protected); const cookieStore = await cookies();
  const unlocked = locked && await hasUnlockToken(cookieStore.get(`paste_unlock_${slug}`)?.value, slug);
  let full = paste;
  if (locked && unlocked) { try { const { data } = await createServiceClient().from("pastes").select("content,language,title,slug,note").eq("slug", slug).maybeSingle(); if (data) full = { ...paste, ...data }; } catch { /* show the gate if storage is unavailable */ } }
  let canEdit = false; try { const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); canEdit = user?.id === paste.user_id; await supabase.rpc("increment_views", { p_slug: slug }); } catch { /* optional view count */ }
  return <main className="page-shell content-page"><div className="split"><div><span className="eyebrow">{paste.language} · {paste.visibility}</span><h1 className="page-title">{paste.title || "Untitled paste"}</h1><p className="subtle">Updated {formatDate(paste.updated_at)}</p></div><div className="inline"><CopyLinkButton path={`/p/${slug}`} /><Link className="button secondary" href={`/p/${slug}/raw`}>Raw text</Link></div></div>{(!locked || unlocked) && (paste.description || paste.note) && <div className="panel" style={{ marginTop: 20 }}><p style={{ marginTop: 0 }}>{paste.description}</p>{paste.note && <p className="subtle" style={{ marginBottom: 0 }}>Note: {paste.note}</p>}</div>}<div style={{ marginTop: 25 }}>{locked && !unlocked ? <PasswordGate slug={slug} canEdit={canEdit} /> : full.content !== null ? <PasteViewer paste={{ ...full, content: full.content }} canEdit={canEdit} /> : <div className="notice">Paste is unavailable.</div>}</div></main>;
}
export default function PastePage({ params }: PasteRouteProps) { return <Suspense fallback={<main className="page-shell content-page"><div className="empty">Loading paste…</div></main>}><PasteContent params={params} /></Suspense>; }
