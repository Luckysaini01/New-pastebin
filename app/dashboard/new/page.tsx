import PasteForm from "@/components/PasteForm";
export default function NewPastePage() { return <main className="page-shell content-page"><span className="eyebrow">New snippet</span><h1 className="page-title">Create a paste</h1><p className="subtle">Save it to get a permanent link you can open again later.</p><div style={{ marginTop: 24 }}><PasteForm /></div></main>; }
