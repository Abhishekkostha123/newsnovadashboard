"use client";

import { useState } from "react";
import Image from "next/image";

export default function FetchNewsPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scraping, setScraping] = useState(null);
  const [message, setMessage] = useState("");
  const [scrapeStatus, setScrapeStatus] = useState({});

  async function handleFetch() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`/api/news/fetch`);
      const data = await res.json();

      console.log("API Response:", data);

      if (data.success) {
        if (data.articles.length === 0) {
          setMessage("⚠️ Koi article nahi mila.");
        } else {
          setArticles(data.articles);
          setMessage(`✅ ${data.articles.length} articles mile (Source: ${data.source})`);
        }
        if (data.source === "sample") {
          setMessage(data.message);
        }
      } else {
        setMessage("❌ Fetch failed: " + data.error);
      }
    } catch (err) {
      setMessage("❌ Error: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleScrapeAndSave(article) {
    setScrapeStatus(prev => ({ ...prev, [article.url]: 'scraping' }));
    setMessage("");
    try {
      const scrapeRes = await fetch("/api/news/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: article.url }),
      });
      const scraped = await scrapeRes.json();

      const postData = {
        title: scraped.title || article.title,
        content: scraped.content || `<p>${article.description}</p>`,
        coverImage: scraped.coverImage || article.image || "",
        excerpt: article.description || "",
        sourceUrl: article.url,
        sourceName: article.source,
        seoTitle: scraped.title || article.title,
        metaDescription: article.description || "",
        published: false,
      };

      const saveRes = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });
      const saved = await saveRes.json();

      if (saved.success) {
        setScrapeStatus(prev => ({ ...prev, [article.url]: 'success' }));
        // 2 sec baad card remove karo
        setTimeout(() => {
          setArticles(prev => prev.filter(a => a.url !== article.url));
        }, 2000);
      } else {
        setScrapeStatus(prev => ({ ...prev, [article.url]: 'error' }));
        setMessage("Failed to save: " + saved.error);
      }
    } catch (err) {
      setScrapeStatus(prev => ({ ...prev, [article.url]: 'error' }));
      setMessage("Error: " + err.message);
    }
  }
  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
          Fetch News
        </h1>
        <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
          Latest Hindi news from India.
        </p>
      </div>

      {/* Fetch Button */}
      <div className="mb-6">
        <button
          onClick={handleFetch}
          disabled={loading}
          className="px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          style={{
            background: "linear-gradient(135deg, var(--accent), var(--accent-light))",
            boxShadow: "0 4px 15px var(--accent-glow)",
          }}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              Fetching...
            </span>
          ) : (
            "Fetch News"
          )}
        </button>
      </div>

      {/* Message */}
      {message && (
        <div
          className="px-5 py-3 rounded-xl mb-6 text-sm border"
          style={{
            background: message.includes("✅") ? "rgba(0,214,126,0.1)" : "rgba(255,193,7,0.1)",
            borderColor: message.includes("✅") ? "rgba(0,214,126,0.3)" : "rgba(255,193,7,0.3)",
            color: message.includes("✅") ? "var(--success)" : "var(--warning)",
          }}
        >
          {message}
        </div>
      )}

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {articles.map((article, i) => (
          <div
            key={i}
            className="rounded-2xl border p-5 transition-all duration-200 hover:border-opacity-50"
            style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
          >
            {article.image && (
              <div className="relative w-full h-40 mb-4 rounded-xl overflow-hidden">
                <Image
                  src={article.image}
                  alt={article.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            )}
            <h3 className="font-semibold text-base mb-2 line-clamp-2" style={{ color: "var(--text-primary)" }}>
              {article.title}
            </h3>
            <p className="text-sm mb-3 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
              {article.description}
            </p>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs px-3 py-1 rounded-full"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
                  {article.source}
                </span>

                {scrapeStatus[article.url] === 'success' ? (
                  <button disabled className="px-4 py-2 rounded-lg text-xs font-semibold"
                    style={{ background: "rgba(0,214,126,0.15)", color: "var(--success)" }}>
                    ✅ Saved!
                  </button>
                ) : scrapeStatus[article.url] === 'error' ? (
                  <button onClick={() => handleScrapeAndSave(article)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold"
                    style={{ background: "rgba(255,80,80,0.15)", color: "var(--danger)" }}>
                    🔁 Retry
                  </button>
                ) : (
                  <button onClick={() => handleScrapeAndSave(article)}
                    disabled={scrapeStatus[article.url] === 'scraping'}
                    className="px-4 py-2 rounded-lg text-white text-xs font-semibold transition-all duration-200 hover:scale-105 disabled:opacity-50"
                    style={{ background: "var(--accent)" }}>
                    {scrapeStatus[article.url] === 'scraping' ? (
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                        </svg>
                        Scraping...
                      </span>
                    ) : "Scrape & Save"}
                  </button>
                )}
              </div>

              {/* Status badge */}
              {scrapeStatus[article.url] === 'scraping' && (
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>⏳ Scraping in progress...</p>
              )}
              {scrapeStatus[article.url] === 'success' && (
                <p className="text-xs" style={{ color: "var(--success)" }}>✅ Scraped & saved as pending</p>
              )}
              {scrapeStatus[article.url] === 'error' && (
                <p className="text-xs" style={{ color: "var(--danger)" }}>❌ Scrape failed — retry karen</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {!loading && articles.length === 0 && (
        <div className="text-center py-20" style={{ color: "var(--text-secondary)" }}>
          <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
          <p className="text-lg font-medium mb-1">No articles fetched yet</p>
          <p className="text-sm">Click &quot;Fetch News&quot; to get latest Hindi news.</p>
        </div>
      )}
    </div>
  );
}