"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import RecentPastes from "@/components/RecentPastes";

export default function Navbar() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [name, setName] = useState("");
  useEffect(() => {
    let active = true;
    const applySession = (session: Session | null) => {
      const metadata = session?.user.user_metadata;
      const username = typeof metadata?.username === "string" ? metadata.username : "";
      setEmail(metadata?.login_type === "username" && username ? username : session?.user.email ?? null);
      setName(typeof metadata?.full_name === "string" ? metadata.full_name : typeof metadata?.name === "string" ? metadata.name : "");
    };
    try {
      const supabase = createClient();
      supabase.auth.getSession().then(({ data }) => { if (active) applySession(data.session); });
      const { data } = supabase.auth.onAuthStateChange((_event, session) => applySession(session));
      return () => { active = false; data.subscription.unsubscribe(); };
    } catch { return () => { active = false; }; }
  }, []);
  async function logout() {
    try { await createClient().auth.signOut(); }
    finally { setEmail(null); setName(""); router.push("/"); router.refresh(); }
  }
  const displayName = name.trim();
  const initial = (displayName || email || "U").trim().charAt(0).toUpperCase();
  return (
    <header className="nav">
      <Link href="/" className="brand"><span className="brand-mark">&gt;_</span><span>lucky<span style={{ color: "var(--green)" }}>paste</span></span></Link>
      <nav className="nav-links" aria-label="Primary navigation">
        <RecentPastes />
        {email ? <>
          <Link href="/dashboard">My pastes</Link>
          <Link className="nav-cta" href="/dashboard/new">+ New paste</Link>
          <details className="nav-dropdown profile-dropdown">
            <summary className="profile-trigger"><span className="profile-avatar">{initial}</span><span className="profile-label">{displayName || "Profile"}</span><span className="dropdown-chevron">⌄</span></summary>
            <div className="nav-popover profile-popover">
              <div className="profile-summary"><span className="profile-avatar large">{initial}</span><div><strong>{displayName || "Your profile"}</strong><small>{email}</small></div></div>
              <Link className="popover-link" href="/profile">Edit profile <span>↗</span></Link>
              <Link className="popover-link" href="/dashboard">My paste library <span>↗</span></Link>
              <button className="popover-logout" onClick={logout}>Log out <span>→</span></button>
            </div>
          </details>
        </> : <><Link href="/login">Log in</Link><Link className="nav-cta" href="/signup">Sign up</Link></>}
      </nav>
    </header>
  );
}
