"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import slugify from "slugify";
import "react-quill-new/dist/quill.snow.css";
import AIAssistant from "@/components/AIAssistant"; // <-- Import AI sidebar
import Image from "next/image";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "link", "image"],
    ["clean"],
  ],
};

export default function ReviewPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rescraping, setRescraping] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [message, setMessage] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryMode, setCategoryMode] = useState("Category"); // "dropdown" | "new"
  const [newCategory, setNewCategory] = useState({ name: "", slug: "", description: "", color: "#c0392b" });
  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverImage: "",
    imageType: "auto",
    category: "",
    seoTitle: "",
    metaDescription: "",
    tags: "",
    sourceUrl: "",
    sourceName: "",
    language: "hi",
    published: false,
  });

  async function fetchCategories() {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      if (data.success) setCategories(data.categories);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  }

  async function fetchPost() {
    try {
      const res = await fetch(`/api/posts/${id}`);
      const data = await res.json();
      if (data.success) {
        const post = data.post;
        setForm({
          title: post.title || "",
          slug: post.slug || "",
          excerpt: post.excerpt || "",
          content: post.content || "",
          coverImage: post.coverImage || "",
          imageType: post.imageType || "auto",
          seoTitle: post.seoTitle || "",
          metaDescription: post.metaDescription || "",
          tags: (post.tags || []).join(", "),
          category: post.category?._id || post.category || "",
          sourceUrl: post.sourceUrl || "",
          sourceName: post.sourceName || "",
          language: post.language || "hi",
          published: post.published || false,
        });
      }
    } catch (err) {
      console.error("Failed to fetch post:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPost();
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === "title") {
      setForm((prev) => ({
        ...prev,
        [field]: value,
        slug: slugify(value, { lower: true, strict: true }),
      }));
    }
  }

  async function handleSave(publish = false) {
    setSaving(true);
    setMessage("");
    try {
      const payload = {
        ...form,
        published: publish,
        tags: typeof form.tags === "string"
          ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : form.tags || [],
      };

      const res = await fetch(`/api/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setMessage(publish ? "✅ Article published successfully!" : "✅ Draft saved!");
        if (publish) {
          setTimeout(() => router.push("/dashboard/published"), 1500);
        }
      } else {
        setMessage("❌ Failed: " + data.error);
      }
    } catch (err) {
      setMessage("❌ Error: " + err.message);
    } finally {
      setSaving(false);
    }
  }
  async function handleCreateCategory() {
    if (!newCategory.name || !newCategory.slug) {
      setMessage("❌ Category name aur slug required hai.");
      return;
    }
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCategory),
      });
      const data = await res.json();
      if (data.success) {
        setCategories((prev) => [...prev, data.category]);
        setForm((prev) => ({ ...prev, category: data.category._id }));
        setCategoryMode("dropdown"); // switch back to dropdown
        setNewCategory({ name: "", slug: "", description: "", color: "#c0392b" });
        setMessage("✅ Category create ho gayi aur select ho gayi!");
      } else {
        setMessage("❌ " + data.error);
      }
    } catch (err) {
      setMessage("❌ " + err.message);
    }
  }
  function handleNewCategoryName(value) {
    setNewCategory((prev) => ({
      ...prev,
      name: value,
      slug: slugify(value, { lower: true, strict: true }),
    }));
  }
  async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingImage(true);
    setMessage("⏳ Uploading image...");
    
    try {
      const formData = new FormData();
      formData.append("image", file);
      
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      
      const data = await res.json();
      if (data.success) {
        setForm((prev) => ({
          ...prev,
          coverImage: data.url,
          imageType: "upload",
        }));
        setMessage("✅ Image uploaded successfully!");
      } else {
        setMessage("❌ Upload failed: " + data.error);
      }
    } catch (err) {
      setMessage("❌ Upload error: " + err.message);
    } finally {
      setUploadingImage(false);
      e.target.value = null; // reset input
    }
  }

  async function handleRescrape() {
    if (!form.sourceUrl) {
      setMessage("❌ No source URL available to re-scrape.");
      return;
    }
    setRescraping(true);
    setMessage("");
    try {
      const res = await fetch("/api/news/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: form.sourceUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setForm((prev) => ({
          ...prev,
          content: data.content || prev.content,
          coverImage: data.coverImage || prev.coverImage,
        }));
        setMessage("✅ Article re-scraped with clean formatting!");
      } else {
        setMessage("❌ Re-scrape failed: " + data.error);
      }
    } catch (err) {
      setMessage("❌ Error: " + err.message);
    } finally {
      setRescraping(false);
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
  console.log(form.content);
  return (
    <>
      {/* Main content with right padding for sidebar */}
      <div className="pr-[380px]">
        <div className="animate-fade-in max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
                Review Article
              </h1>
              <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
                Edit content, optimize SEO, and approve.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleRescrape}
                disabled={rescraping || !form.sourceUrl}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 disabled:opacity-50 border"
                style={{ borderColor: "var(--accent)", color: "var(--accent-light)", background: "rgba(108,92,231,0.1)" }}
              >
                {rescraping ? "Re-scraping..." : "🔄 Re-scrape"}
              </button>
              <button
                onClick={() => handleSave(false)}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 disabled:opacity-50 border"
                style={{ borderColor: "var(--border)", color: "var(--text-primary)", background: "var(--bg-card)" }}
              >
                Save Draft
              </button>
              <button
                onClick={() => handleSave(true)}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all duration-200 hover:scale-105 disabled:opacity-50"
                style={{
                  background: "linear-gradient(135deg, var(--success), #00b894)",
                  boxShadow: "0 4px 15px rgba(0,214,126,0.3)",
                }}
              >
                {saving ? "Saving..." : "Approve & Publish"}
              </button>
            </div>
          </div>

          {/* Message */}
          {message && (
            <div
              className="px-5 py-3 rounded-xl mb-6 text-sm border"
              style={{
                background: message.includes("✅") ? "rgba(0,214,126,0.1)" : "rgba(255,71,87,0.1)",
                borderColor: message.includes("✅") ? "rgba(0,214,126,0.3)" : "rgba(255,71,87,0.3)",
                color: message.includes("✅") ? "var(--success)" : "var(--danger)",
              }}
            >
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content - Left */}
            <div className="lg:col-span-2 space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>
                  Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all focus:ring-2"
                  style={{
                    background: "var(--bg-card)",
                    borderColor: "var(--border)",
                    color: "var(--text-primary)",
                    "--tw-ring-color": "var(--accent)",
                  }}
                />
              </div>

              {/* Content Editor */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>
                  Content
                </label>
                <ReactQuill
                  value={form.content}
                  onChange={(val) => handleChange("content", val)}
                  modules={quillModules}
                  theme="snow"
                />
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>
                  Excerpt
                </label>
                <textarea
                  value={form.excerpt}
                  onChange={(e) => handleChange("excerpt", e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none resize-none transition-all focus:ring-2"
                  style={{
                    background: "var(--bg-card)",
                    borderColor: "var(--border)",
                    color: "var(--text-primary)",
                    "--tw-ring-color": "var(--accent)",
                  }}
                />
              </div>
            </div>

            {/* Sidebar - Right (metadata) */}
            <div className="space-y-6">
              {/* Cover Image */}
              <div className="rounded-2xl border p-5" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
                <label className="block text-sm font-medium mb-3" style={{ color: "var(--text-secondary)" }}>
                  Cover Image
                </label>
                {form.coverImage && (
                  <div className="relative w-full h-40 mb-3 rounded-xl overflow-hidden">
                    <Image
                      src={form.coverImage}
                      alt="Cover"
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 33vw"
                    />
                  </div>
                )}
                <input
                  type="text"
                  value={form.coverImage}
                  onChange={(e) => handleChange("coverImage", e.target.value)}
                  placeholder="Image URL..."
                  className="w-full px-3 py-2 rounded-lg border text-xs outline-none mb-2"
                  style={{
                    background: "var(--bg-secondary)",
                    borderColor: "var(--border)",
                    color: "var(--text-primary)",
                  }}
                />
                <label
                  className={`block w-full text-center px-4 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-all ${uploadingImage ? 'opacity-50' : 'hover:scale-[1.02]'}`}
                  style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "var(--bg-secondary)" }}
                >
                  {uploadingImage ? "Uploading..." : "Upload Image"}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                </label>
                <p className="text-xs mt-2" style={{ color: "var(--text-secondary)" }}>
                  Type: <span className="font-medium" style={{ color: "var(--accent-light)" }}>{form.imageType}</span>
                </p>
              </div>

              {/* SEO Fields */}
              <div className="rounded-2xl border p-5" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
                <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                  <svg className="w-4 h-4" style={{ color: "var(--accent)" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  SEO Settings
                </h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-secondary)" }}>SEO Title</label>
                    <input
                      type="text"
                      value={form.seoTitle}
                      onChange={(e) => handleChange("seoTitle", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
                      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                    />
                    <p className="text-xs mt-1" style={{ color: form.seoTitle.length > 60 ? "var(--danger)" : "var(--text-secondary)" }}>
                      {form.seoTitle.length}/60
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-secondary)" }}>Meta Description</label>
                    <textarea
                      value={form.metaDescription}
                      onChange={(e) => handleChange("metaDescription", e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 rounded-lg border text-xs outline-none resize-none"
                      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                    />
                    <p className="text-xs mt-1" style={{ color: form.metaDescription.length > 160 ? "var(--danger)" : "var(--text-secondary)" }}>
                      {form.metaDescription.length}/160
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-secondary)" }}>Slug</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => handleChange("slug", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
                      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-secondary)" }}>Tags (comma separated)</label>
                    <input
                      type="text"
                      value={form.tags}
                      onChange={(e) => handleChange("tags", e.target.value)}
                      placeholder="tech, ai, news"
                      className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
                      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                    />
                  </div>


                  {/* Category */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                        Category
                      </label>
                      <button
                        type="button"
                        onClick={() => setCategoryMode(categoryMode === "dropdown" ? "new" : "dropdown")}
                        className="text-xs underline"
                        style={{ color: "var(--accent-light)" }}
                      >
                        {categoryMode === "dropdown" ? "+ New Category" : "← Existing Select Karein"}
                      </button>
                    </div>

                    {categoryMode === "dropdown" ? (
                      <select
                        value={form.category}
                        onChange={(e) => handleChange("category", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
                        style={{ background: "var(--bg-secondary)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                      >
                        <option value="">-- Category Select Karein --</option>
                        {categories.map((cat) => (
                          <option key={cat._id} value={cat._id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="space-y-2 p-3 rounded-lg border" style={{ borderColor: "var(--border)", background: "var(--bg-secondary)" }}>
                        <input
                          type="text"
                          placeholder="Category Name *"
                          value={newCategory.name}
                          onChange={(e) => handleNewCategoryName(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
                          style={{ background: "var(--bg-card)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                        />
                        <input
                          type="text"
                          placeholder="Slug (auto-fill)"
                          value={newCategory.slug}
                          onChange={(e) => setNewCategory((prev) => ({ ...prev, slug: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
                          style={{ background: "var(--bg-card)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                        />
                        <input
                          type="text"
                          placeholder="Description (optional)"
                          value={newCategory.description}
                          onChange={(e) => setNewCategory((prev) => ({ ...prev, description: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
                          style={{ background: "var(--bg-card)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                        />
                        <div className="flex items-center gap-2">
                          <label className="text-xs" style={{ color: "var(--text-secondary)" }}>Color:</label>
                          <input
                            type="color"
                            value={newCategory.color}
                            onChange={(e) => setNewCategory((prev) => ({ ...prev, color: e.target.value }))}
                            className="w-8 h-8 rounded cursor-pointer border-0"
                          />
                          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{newCategory.color}</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCreateCategory}
                          className="w-full py-2 rounded-lg text-xs font-semibold text-white transition-all hover:scale-[1.02]"
                          style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-light))" }}
                        >
                          ✅ Create & Select
                        </button>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-secondary)" }}>Language</label>
                    <select
                      value={form.language}
                      onChange={(e) => handleChange("language", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
                      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                    >
                      <option value="hi">Hindi</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Source Info */}
              <div className="rounded-2xl border p-5" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
                <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Source</h3>
                <p className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                  {form.sourceName || "Unknown source"}
                </p>
                {form.sourceUrl && (
                  <a
                    href={form.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs underline break-all"
                    style={{ color: "var(--accent-light)" }}
                  >
                    View original article ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Assistant Sidebar (fixed on right) */}
      <AIAssistant articleContext={form} />
    </>
  );
}