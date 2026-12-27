"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function RecentPastes() {
  const [slugs, setSlugs] = useState<string[]>([]);
  useEffect(() => {
    const refresh = () => {
      try {
        const saved: unknown = JSON.parse(localStorage.getItem("lucky-recent-pastes") || "[]");
        setSlugs(Array.isArray(saved) ? saved.filter((slug): slug is string => typeof slug === "string").slice(0, 8) : []);
      } catch { setSlugs([]); }
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("lucky-paste-history-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("lucky-paste-history-updated", refresh);
    };
  }, []);

  return (
    <details className="nav-dropdown history-dropdown">
      <summary aria-label="History"><span className="history-mark" aria-hidden="true">↶</span><span>History</span><span className="history-count">{slugs.length}</span><span className="dropdown-chevron">⌄</span></summary>
      <div className="nav-popover history-popover">
        <div className="popover-heading"><strong>Recent pastes</strong><span>Saved on this device</span></div>
        {slugs.length ? <ul className="history-list">{slugs.map((slug, index) => (
          <li key={slug}><Link href={`/p/${slug}`}><span className="history-index">{String(index + 1).padStart(2, "0")}</span><span className="history-slug">{slug}</span><span className="history-arrow">↗</span></Link></li>
        ))}</ul> : <div className="history-empty"><span>↳</span><p>Your recently created paste links will appear here.</p><Link href="/#create">Make your first paste ↗</Link></div>}
      </div>
    </details>
  );
}
