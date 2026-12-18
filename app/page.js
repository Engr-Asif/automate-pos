import { checkDatabase, supabaseUrl } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const db = await checkDatabase();
  const host = supabaseUrl ? new URL(supabaseUrl).host : "not set";
  return (
    <main className="wrap">
      <div className="brand">
        <svg width="34" height="34" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect width="32" height="32" rx="9" fill="var(--acc)" />
          <path d="M8 24 16 8l8 16" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11.5 19h9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".55" />
          <circle cx="16" cy="8" r="2.6" fill="#fff" />
        </svg>
        Automate POS
      </div>
      <h1>Restaurant POS, coming together.</h1>
      <p className="lead">Phase 0 foundation. The app is deployed and wired to its database.</p>
      <div className="card" role="status">
        <div className="row"><span>Phase</span><span>0 · Foundation</span></div>
        <div className="row"><span>Database</span><span className={db.ok ? "ok" : "bad"}>{db.detail}</span></div>
        <div className="row"><span>Supabase project</span><span>{host}</span></div>
      </div>
    </main>
  );
}
