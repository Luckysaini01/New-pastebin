import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/service";
import { hasUnlockToken } from "@/lib/security";
import { formatDate } from "@/lib/date";
import AdminPinModal from "@/components/AdminPinModal";
import AdminPasteActions from "@/components/AdminPasteActions";
import AdminRoleAction from "@/components/AdminRoleAction";

type AdminPaste = { slug: string; title: string | null; language: string; views: number; created_at: string; user_id: string | null; note: string | null };
type AdminUser = { id: string; email: string | null; role: string };

async function AdminContent() {
  await io();
  const jar = await cookies();
  const verified = await hasUnlockToken(jar.get("admin_verified")?.value, "admin:portal");
  if (!verified) return <main className="page-shell content-page admin-auth-page"><AdminPinModal /></main>;

  const pastes: AdminPaste[] = [];
  const users: AdminUser[] = [];
  try {
    const service = createServiceClient();
    let start = 0;
    while (true) {
      const { data, error } = await service.from("pastes").select("slug,title,language,views,created_at,user_id,note").order("created_at", { ascending: false }).range(start, start + 499);
      if (error) throw error;
      const batch = (data || []) as AdminPaste[];
      pastes.push(...batch);
      if (batch.length < 500) break;
      start += 500;
    }
    let userPage = 1;
    while (true) {
      const { data, error } = await service.auth.admin.listUsers({ page: userPage, perPage: 100 });
      if (error) throw error;
      const batch = data.users || [];
      users.push(...batch.map((user) => ({ id: user.id, email: user.user_metadata.login_type === "username" && typeof user.user_metadata.username === "string" ? user.user_metadata.username : user.email || null, role: String(user.app_metadata.role || "user") })));
      if (batch.length < 100) break;
      userPage += 1;
    }
  } catch {
    return <main className="page-shell content-page"><div className="notice error">Could not load admin data. Check the server-only Supabase secret key and that migration 002 is applied.</div></main>;
  }

  const emailById = new Map(users.map((user) => [user.id, user.email || "Account"]));
  return <main className="page-shell content-page admin-page">
    <div className="admin-page-heading"><div><span className="eyebrow">Private moderation</span><h1 className="page-title">Admin portal</h1><p className="subtle">Saved notes from all users and paste moderation.</p></div><span className="admin-count">{pastes.length} pastes · {users.length} users</span></div>
    <section className="admin-notes-section"><div className="section-head"><div><span className="eyebrow">Account notes</span><h2>Notes from every user</h2></div></div>
      {pastes.some((paste) => paste.note?.trim()) ? <div className="panel admin-table-wrap"><table className="data-table"><thead><tr><th>Paste</th><th>Owner</th><th>Note</th><th>Saved</th></tr></thead><tbody>{pastes.filter((paste) => paste.note?.trim()).map((paste) => <tr key={paste.slug}><td><a className="small-link" href={`/p/${paste.slug}`}>{paste.title || "Untitled paste"}</a></td><td>{paste.user_id ? emailById.get(paste.user_id) || "Account" : "Anonymous"}</td><td className="admin-note-cell">{paste.note}</td><td>{formatDate(paste.created_at)}</td></tr>)}</tbody></table></div> : <div className="empty">No saved notes yet.</div>}
    </section>
    <section className="admin-notes-section"><div className="section-head"><div><span className="eyebrow">Moderation</span><h2>All pastes</h2></div></div><div className="panel admin-table-wrap"><table className="data-table"><thead><tr><th>Paste</th><th>Language</th><th>Views</th><th>Created</th><th></th></tr></thead><tbody>{pastes.map((paste) => <tr key={paste.slug}><td><a className="small-link" href={`/p/${paste.slug}`}>{paste.title || "Untitled paste"}</a></td><td>{paste.language}</td><td>{paste.views}</td><td>{formatDate(paste.created_at)}</td><td><AdminPasteActions slug={paste.slug} /></td></tr>)}</tbody></table></div></section>
    <section className="admin-notes-section"><div className="section-head"><div><span className="eyebrow">Access control</span><h2>User roles</h2></div></div><p className="subtle">Grant admin role only to accounts you trust.</p><div className="panel admin-table-wrap"><table className="data-table"><thead><tr><th>Email / user ID</th><th>Role</th><th>Action</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td>{user.email || user.id}</td><td>{user.role}</td><td><AdminRoleAction id={user.id} role={user.role} /></td></tr>)}</tbody></table></div></section>
  </main>;
}

export default function AdminPage() {
  return <Suspense fallback={<main className="page-shell content-page"><div className="empty">Loading admin portal...</div></main>}><AdminContent /></Suspense>;
}

