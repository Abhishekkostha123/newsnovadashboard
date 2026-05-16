"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function PublishedPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchPublished() {
    try {
      const res = await fetch("/api/posts?published=true");
      const data = await res.json();
      if (data.success) {
        setPosts(data.posts);
      }
    } catch (err) {
      console.error("Failed to fetch published posts:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPublished();
  }, []);

  async function handleUnpublish(id) {
    try {
      await fetch(`/api/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: false }),
      });
      setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error("Unpublish failed:", err);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Are you sure you want to delete this published post?")) return;
    try {
      await fetch(`/api/posts/${id}`, { method: "DELETE" });
      setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <svg className="w-8 h-8 animate-spin" style={{ color: "var(--accent)" }} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
          Published Posts
        </h1>
        <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
          {posts.length} published article{posts.length !== 1 ? "s" : ""}.
        </p>
      </div>

      {/* Posts Table */}
      {posts.length > 0 ? (
        <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
          <table className="w-full">
            <thead>
              <tr style={{ background: "var(--bg-secondary)" }}>
                <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Title</th>
                <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider hidden md:table-cell" style={{ color: "var(--text-secondary)" }}>Source</th>
                <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider hidden lg:table-cell" style={{ color: "var(--text-secondary)" }}>Date</th>
                <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider hidden lg:table-cell" style={{ color: "var(--text-secondary)" }}>Views</th>
                <th className="text-right px-6 py-4 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post._id} className="border-t" style={{ borderColor: "var(--border)" }}>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium line-clamp-1" style={{ color: "var(--text-primary)" }}>
                      {post.title}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                      /{post.slug}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-sm hidden md:table-cell" style={{ color: "var(--text-secondary)" }}>
                    {post.sourceName || "—"}
                  </td>
                  <td className="px-6 py-4 text-sm hidden lg:table-cell" style={{ color: "var(--text-secondary)" }}>
                    {new Date(post.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm hidden lg:table-cell" style={{ color: "var(--text-secondary)" }}>
                    {post.views || 0}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/dashboard/review/${post._id}`}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105"
                        style={{ background: "rgba(108,92,231,0.15)", color: "var(--accent-light)" }}
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleUnpublish(post._id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105"
                        style={{ background: "rgba(255,193,7,0.15)", color: "var(--warning)" }}
                      >
                        Unpublish
                      </button>
                      <button
                        onClick={() => handleDelete(post._id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105"
                        style={{ background: "rgba(255,71,87,0.15)", color: "var(--danger)" }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-20" style={{ color: "var(--text-secondary)" }}>
          <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-lg font-medium mb-1">No published posts yet</p>
          <p className="text-sm">Approve pending articles to see them here.</p>
        </div>
      )}
    </div>
  );
}
