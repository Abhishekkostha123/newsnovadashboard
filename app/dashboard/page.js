"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function DashboardHome() {
  const [stats, setStats] = useState({ total: 0, published: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  async function fetchStats() {
    try {
      const res = await fetch("/api/posts/stats");
      const text = await res.text();

      if (!res.ok) {
        console.error("Stats API failed with status:", res.status, text);
        return;
      }

      if (!text) {
        console.error("Stats API returned empty response");
        return;
      }

      try {
        const data = JSON.parse(text);
        if (data.success) {
          setStats(data.stats);
        }
      } catch (parseErr) {
        console.error("Failed to parse stats JSON:", text);
      }
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStats();
  }, []);

  const cards = [
    {
      title: "Total Articles",
      value: stats.total,
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      ),
      color: "#6c5ce7",
      gradient: "linear-gradient(135deg, #6c5ce7, #a29bfe)",
    },
    {
      title: "Pending Review",
      value: stats.pending,
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "#ffc107",
      gradient: "linear-gradient(135deg, #f0932b, #ffc107)",
    },
    {
      title: "Published",
      value: stats.published,
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "#00d67e",
      gradient: "linear-gradient(135deg, #00b894, #00d67e)",
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
          Dashboard
        </h1>
        <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
          Welcome to NewsNova — your newsroom at a glance.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl p-6 border transition-all duration-300 card-glow cursor-default"
            style={{
              background: "var(--bg-card)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
                style={{ background: card.gradient }}
              >
                {card.icon}
              </div>
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: "var(--text-secondary)" }}>
              {card.title}
            </p>
            <p className="text-4xl font-bold" style={{ color: "var(--text-primary)" }}>
              {loading ? "—" : card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl p-6 border" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        <h2 className="text-lg font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/dashboard/fetch"
            className="flex items-center gap-3 px-5 py-4 rounded-xl border transition-all duration-200 hover:scale-[1.02]"
            style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
          >
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
              style={{ background: "linear-gradient(135deg, #6c5ce7, #a29bfe)" }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Fetch News</p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Get latest articles</p>
            </div>
          </Link>

          <Link
            href="/dashboard/pending"
            className="flex items-center gap-3 px-5 py-4 rounded-xl border transition-all duration-200 hover:scale-[1.02]"
            style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
          >
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
              style={{ background: "linear-gradient(135deg, #f0932b, #ffc107)" }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Review Pending</p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Edit & approve</p>
            </div>
          </Link>

          <Link
            href="/dashboard/published"
            className="flex items-center gap-3 px-5 py-4 rounded-xl border transition-all duration-200 hover:scale-[1.02]"
            style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
          >
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
              style={{ background: "linear-gradient(135deg, #00b894, #00d67e)" }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Published</p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>View all posts</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
