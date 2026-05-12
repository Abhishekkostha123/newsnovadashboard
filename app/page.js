import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: "var(--bg-primary)" }}>
      {/* Background gradient orbs */}
      <div className="absolute top-[-200px] left-[-200px] w-[500px] h-[500px] rounded-full opacity-20"
        style={{ background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)" }} />
      <div className="absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full opacity-15"
        style={{ background: "radial-gradient(circle, #a29bfe 0%, transparent 70%)" }} />

      <div className="text-center z-10 animate-fade-in px-4">
        {/* Logo */}
        <div className="inline-flex items-center gap-3 mb-6">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold text-white"
            style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-light))" }}>
            N
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight"
            style={{ background: "linear-gradient(135deg, var(--text-primary), var(--accent-light))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            NewsNova
          </h1>
        </div>

        <p className="text-lg md:text-xl mb-10 max-w-lg mx-auto" style={{ color: "var(--text-secondary)" }}>
          Your lightweight newsroom dashboard. Fetch, scrape, edit, and publish articles with ease.
        </p>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-semibold text-lg transition-all duration-300 hover:scale-105 hover:shadow-lg"
          style={{
            background: "linear-gradient(135deg, var(--accent), var(--accent-light))",
            boxShadow: "0 4px 20px var(--accent-glow)",
          }}
        >
          Open Dashboard
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>
    </main>
  );
}
