import { Suspense } from "react";
import Link from "next/link";
import PasteForm from "@/components/PasteForm";
import RecentShared from "@/components/RecentShared";

function RecentSharedFallback() {
  return <div className="empty" style={{ marginBottom: 55 }}>Loading shared snippets…</div>;
}

export default function Home() {
  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-kicker"><i /> A small home for good ideas</span>
          <h1>Keep your code <em>close.</em></h1>
          <p>Save the little things worth finding again. Share a clean link, keep private notes tucked away, and get back to what you were building.</p>
          <div className="hero-actions">
            <Link className="button" href="#create">Make a paste <span aria-hidden="true">↗</span></Link>
            <Link className="button secondary" href="/dashboard">Open your shelf</Link>
          </div>
          <div className="hero-proof"><span className="proof-dots" aria-hidden="true"><i /><i /><i /></span><span>Quick to save. Easy to find again.</span></div>
        </div>
        <div className="hero-visual" aria-label="Code snippet preview">
          <div className="visual-blob" />
          <div className="editor-card">
            <div className="editor-top"><i className="dot" /><i className="dot" /><i className="dot" /><span className="editor-name">little-ideas.ts</span></div>
            <pre className="editor-code"><b>const</b> goodIdea = &#123;{"\n"}  save: <span className="code-muted">(snippet)</span> =&gt; keepItClose(snippet),{"\n"}  share: (link) =&gt; sendItAlong(link),{"\n"}  find: () =&gt; <b>rightWhenYouNeedIt()</b>,{"\n"}&#125;;{"\n\n"}goodIdea.save(yourNextThing);</pre>
          </div>
          <div className="floating-note"><span>●</span> Saved for later</div>
        </div>
      </section>
      <section id="create" className="create-section">
        <div className="create-intro">
          <div><span className="eyebrow">01 / Capture</span><h2>Start with the snippet.</h2></div>
          <p className="subtle">A useful bit of code, a note to yourself, or something worth sharing. It all starts here.</p>
        </div>
        <PasteForm />
      </section>
      <section style={{ paddingTop: 58 }}>
        <div className="section-head">
          <div><span className="eyebrow">02 / Browse</span><h2>Out in the open</h2></div>
          <Link className="small-link" href="/dashboard">Your own pastes ↗</Link>
        </div>
        <Suspense fallback={<RecentSharedFallback />}><RecentShared /></Suspense>
      </section>
    </main>
  );
}
