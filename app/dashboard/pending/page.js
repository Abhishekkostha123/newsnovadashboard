"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function PendingPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchPending() {
    try {
      const res = await fetch("/api/posts?published=false");
      const data = await res.json();
      if (data.success) {
        setPosts(data.posts);
      }
    } catch (err) {
      console.error("Failed to fetch pending posts:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPending();
  }, []);

  async function handleDelete(id) {
    if (!confirm("Are you sure you want to delete this article?")) return;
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
          Pending Articles
        </h1>
        <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
          {posts.length} article{posts.length !== 1 ? "s" : ""} waiting for review.
        </p>
      </div>

      {/* Cards Grid */}
      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {posts.map((post) => (
            <div
              key={post._id}
              className="rounded-2xl border overflow-hidden transition-all duration-200 hover:border-opacity-50 group"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
            >
              {post.coverImage && (
                <div className="relative w-full h-40">
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              )}
              <div className="p-5">
                <h3
                  className="font-semibold text-base mb-2 line-clamp-2"
                  style={{ color: "var(--text-primary)" }}
                >
                  {post.title}
                </h3>
                <p className="text-sm mb-3 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                  {post.excerpt || "No excerpt available."}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {post.sourceName || "Unknown"}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDelete(post._id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105"
                      style={{ background: "rgba(255,71,87,0.15)", color: "var(--danger)" }}
                    >
                      Delete
                    </button>
                    <Link
                      href={`/dashboard/review/${post._id}`}
                      className="px-3 py-1.5 rounded-lg text-white text-xs font-medium transition-all duration-200 hover:scale-105"
                      style={{ background: "var(--accent)" }}
                    >
                      Review
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20" style={{ color: "var(--text-secondary)" }}>
          <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-lg font-medium mb-1">No pending articles</p>
          <p className="text-sm">
            Go to{" "}
            <Link href="/dashboard/fetch" className="underline" style={{ color: "var(--accent)" }}>
              Fetch News
            </Link>{" "}
            to get started.
          </p>
        </div>
      )}
    </div>
  );
}
