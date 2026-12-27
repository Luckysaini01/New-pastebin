import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ClaimPastesButton from "@/components/ClaimPastesButton";
import PasteActions from "@/components/PasteActions";
import CopyLinkButton from "@/components/CopyLinkButton";
import { formatDate } from "@/lib/date";

async function DashboardContent({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  await io();
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q : "";
  const filter = typeof query.filter === "string" ? query.filter : "all";
  const page = Math.max(1, Number(query.page) || 1);
  let supabase;
  try { supabase = await createClient(); }
  catch { return <main className="page-shell content-page"><div className="notice">Connect Supabase in .env.local and apply the migration to load your saved pastes.</div></main>; }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const email = user.email || "";
  let request = supabase.from("pastes").select("id,slug,title,description,language,visibility,views,created_at,updated_at,expires_at,password_hash", { count: "exact" }).eq("user_id", user.id).order("created_at", { ascending: false });
  if (q) request = request.or(`title.ilike.%${q}%,content.ilike.%${q}%`);
  if (filter === "protected") request = request.not("password_hash", "is", null);
  if (filter === "public") request = request.eq("visibility", "public");
  const { data, count } = await request.range((page - 1) * 10, page * 10 - 1);
  const rows = data || [];
  const total = count || 0;
  const pages = Math.max(1, Math.ceil(total / 10));

  return (
    <main className="page-shell content-page">
      <header className="dashboard-head">
        <div><span className="eyebrow">Your little corner Â· {email}</span><h1 className="page-title">My pastes</h1><p className="subtle">Find, edit, and revisit the snippets youâ€™ve saved.</p></div>
        <div className="inline"><div className="dashboard-count"><strong>{total}</strong><span>{total === 1 ? "snippet saved" : "snippets saved"}</span></div><Link className="button" href="/dashboard/new">+ New paste</Link></div>
      </header>
      <div className="toolbar">
        <form><input className="search-input" name="q" defaultValue={q} placeholder="Search title or contentâ€¦" aria-label="Search your pastes" /><input type="hidden" name="filter" value={filter} /></form>
        <form><input type="hidden" name="q" value={q} /><select className="search-input" name="filter" defaultValue={filter} aria-label="Filter pastes"><option value="all">All pastes</option><option value="public">Public</option><option value="protected">Password protected</option></select><button className="button secondary" type="submit">Filter</button></form>
        <ClaimPastesButton />
      </div>
      {rows.length ? <div className="paste-list dashboard-cards">{rows.map((row) => (
        <article className="paste-card" key={String(row.id)}>
          <div className="split"><span className="tag">{String(row.language)}</span><span title={row.password_hash ? "Password protected" : "No password"}>{row.password_hash ? "ðŸ”’" : "â—‹"}</span></div>
          <h3><Link href={`/p/${row.slug}`}>{String(row.title || "Untitled paste")}</Link></h3>
          {row.description && <p>{String(row.description)}</p>}
          <p><Link href={`/p/${row.slug}`}>/p/{String(row.slug)}</Link></p>
          <div className="card-meta"><span>{Number(row.views) || 0} views Â· {formatDate(String(row.created_at))}</span><span>{row.expires_at ? `Expires ${formatDate(String(row.expires_at))}` : String(row.visibility)}</span></div>
          <div className="inline" style={{ marginTop: 14 }}><Link className="button secondary" href={`/dashboard/paste/${row.slug}/edit`}>Edit</Link><PasteActions slug={String(row.slug)} /><CopyLinkButton path={`/p/${row.slug}`} /></div>
        </article>
      ))}</div> : <div className="empty">{q ? "No pastes match that search." : "Your saved snippets will show up here."}<div style={{ marginTop: 13 }}><Link className="small-link" href="/dashboard/new">Create your first paste â†—</Link></div></div>}
      <div className="pagination"><span className="subtle">Page {page} of {pages} Â· {total} total</span>{page > 1 && <Link href={`/dashboard?q=${encodeURIComponent(q)}&filter=${filter}&page=${page - 1}`}>â† Newer</Link>}{page < pages && <Link href={`/dashboard?q=${encodeURIComponent(q)}&filter=${filter}&page=${page + 1}`}>Older â†’</Link>}</div>
    </main>
  );
}

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return <Suspense fallback={<main className="page-shell content-page"><div className="empty">Loading your snippetsâ€¦</div></main>}><DashboardContent searchParams={searchParams} /></Suspense>;
}

