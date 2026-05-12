import axios from "axios";
import * as cheerio from "cheerio";

// Elements to completely remove
const REMOVE_SELECTORS = [
  "script", "style", "noscript", "iframe", "svg",
  "nav", "header", "footer", "aside",
  "form", "button", "input", "select", "textarea",
  ".ad", ".ads", ".advertisement", ".advert",
  ".social-share", ".share-buttons", ".share",
  ".related-posts", ".related", ".recommended",
  ".comments", ".comment", ".comment-section",
  ".sidebar", ".widget", ".popup", ".modal",
  ".cookie", ".newsletter", ".subscription", ".signup",
  ".breadcrumb", ".breadcrumbs", ".pagination",
  ".menu", ".nav", ".navigation",
  ".author-bio", ".author-info",
  ".tags-list", ".tag-cloud",
  "[data-ad]", "[data-tracking]", "[aria-hidden='true']",
  ".tracking", ".analytics",
  ".footer", ".site-footer",
  ".header", ".site-header",
  "figure figcaption", ".caption",
  ".embed", ".video-embed",
  ".promo", ".promotion", ".banner",
];

// Where to look for the main article content
const CONTENT_SELECTORS = [
  "article .entry-content",
  "article .post-content",
  "article .article-body",
  "article .article-content",
  "article .story-body",
  ".post-content",
  ".article-content",
  ".article-body",
  ".entry-content",
  ".content-body",
  ".story-body",
  ".story-content",
  '[role="main"] article',
  "article",
  '[role="main"]',
  "main",
  ".main-content",
];

// Where to look for images
const IMAGE_SELECTORS = [
  'meta[property="og:image"]',
  'meta[name="twitter:image"]',
  ".featured-image img",
  ".post-thumbnail img",
  ".article-image img",
  "article img",
  "main img",
];

/**
 * Scrape and extract clean article content from a URL
 */
export async function scrapeArticle(url) {
  try {
    const { data: html } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeout: 15000,
    });

    const $ = cheerio.load(html);

    // --- Extract metadata BEFORE removing elements ---
    const title =
      $('meta[property="og:title"]').attr("content") ||
      $("h1").first().text().trim() ||
      $("title").text().trim();

    let coverImage = "";
    for (const selector of IMAGE_SELECTORS) {
      if (selector.includes("meta")) {
        coverImage = $(selector).attr("content");
      } else {
        coverImage = $(selector).first().attr("src");
      }
      if (coverImage) break;
    }

    // Make relative image URLs absolute
    if (coverImage && !coverImage.startsWith("http")) {
      const baseUrl = new URL(url);
      coverImage = new URL(coverImage, baseUrl.origin).href;
    }

    const publishDate =
      $('meta[property="article:published_time"]').attr("content") ||
      $("time").first().attr("datetime") ||
      "";

    // --- Now remove junk elements ---
    REMOVE_SELECTORS.forEach((sel) => $(sel).remove());

    // --- Find the main content area ---
    let contentEl = null;
    for (const selector of CONTENT_SELECTORS) {
      const el = $(selector).first();
      if (el.length && el.text().trim().length > 200) {
        contentEl = el;
        break;
      }
    }

    // --- Extract structured content ---
    let content = "";

    if (contentEl) {
      content = extractStructuredContent($, contentEl);
    } else {
      // Fallback: collect all substantial paragraphs from the page
      content = extractParagraphsFallback($);
    }

    // Final cleanup
    content = content.trim();

    return {
      success: true,
      title,
      content,
      coverImage: coverImage || "",
      publishDate,
      sourceUrl: url,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      title: "",
      content: "",
      coverImage: "",
      publishDate: "",
      sourceUrl: url,
    };
  }
}

/**
 * Extract structured HTML from a content element
 * Converts raw scraped HTML into clean, editor-friendly HTML
 * with proper <h2>, <h3>, <p>, <ul>, <ol> tags
 */
function extractStructuredContent($, contentEl) {
  const blocks = [];

  contentEl.children().each((_, child) => {
    const el = $(child);
    const tagName = child.tagName?.toLowerCase();
    const text = el.text().trim();

    // Skip empty or very short elements (likely junk)
    if (!text || text.length < 10) return;

    // Skip elements that look like junk
    if (isJunkText(text)) return;

    switch (tagName) {
      case "h1":
      case "h2":
        blocks.push(`<h2>${text}</h2>`);
        break;
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        blocks.push(`<h3>${text}</h3>`);
        break;
      case "ul":
        blocks.push(extractList($, el, "ul"));
        break;
      case "ol":
        blocks.push(extractList($, el, "ol"));
        break;
      case "blockquote":
        blocks.push(`<blockquote><p>${text}</p></blockquote>`);
        break;
      case "figure":
        // Extract image from figure
        const img = el.find("img").first();
        if (img.length) {
          const src = img.attr("src") || img.attr("data-src") || "";
          if (src) blocks.push(`<p><img src="${src}" alt="${img.attr("alt") || ""}" /></p>`);
        }
        break;
      case "div":
      case "section":
        // Recursively extract from nested divs
        const nestedContent = extractStructuredContent($, el);
        if (nestedContent.trim()) blocks.push(nestedContent);
        break;
      default:
        // Treat everything else as a paragraph
        // Split long text blocks into multiple paragraphs
        const paragraphs = splitIntoParagraphs(text);
        paragraphs.forEach((p) => {
          if (p.length >= 20 && !isJunkText(p)) {
            blocks.push(`<p>${p}</p>`);
          }
        });
        break;
    }
  });

  // If children-based extraction didn't get much, try direct text extraction
  if (blocks.length < 2) {
    return extractParagraphsFromElement($, contentEl);
  }

  return blocks.join("\n");
}

/**
 * Extract paragraphs directly from an element's <p> tags
 */
function extractParagraphsFromElement($, el) {
  const blocks = [];

  el.find("p").each((_, p) => {
    const text = $(p).text().trim();
    if (text.length >= 30 && !isJunkText(text)) {
      blocks.push(`<p>${text}</p>`);
    }
  });

  // Also grab headings
  el.find("h1, h2, h3, h4").each((_, h) => {
    const text = $(h).text().trim();
    const tag = h.tagName?.toLowerCase();
    if (text.length >= 5) {
      const outTag = tag === "h1" || tag === "h2" ? "h2" : "h3";
      // Insert at roughly the right position (before the paragraphs)
      blocks.unshift(`<${outTag}>${text}</${outTag}>`);
    }
  });

  return blocks.join("\n");
}

/**
 * Fallback: grab all paragraphs from the entire page
 */
function extractParagraphsFallback($) {
  const blocks = [];

  $("p").each((_, p) => {
    const text = $(p).text().trim();
    if (text.length >= 40 && !isJunkText(text)) {
      blocks.push(`<p>${text}</p>`);
    }
  });

  return blocks.join("\n");
}

/**
 * Extract a list (ul/ol) element cleanly
 */
function extractList($, el, type) {
  const items = [];
  el.find("li").each((_, li) => {
    const text = $(li).text().trim();
    if (text) items.push(`<li>${text}</li>`);
  });
  return items.length > 0 ? `<${type}>${items.join("")}</${type}>` : "";
}

/**
 * Split a big block of text into paragraphs at sentence boundaries
 */
function splitIntoParagraphs(text) {
  // If already short enough, return as-is
  if (text.length < 300) return [text];

  // Split on double newlines, or periods followed by capital letters
  const parts = text
    .split(/\n\n+/)
    .flatMap((part) => {
      if (part.length < 300) return [part];
      // Split on sentence boundaries (period + space + capital letter)
      return part.split(/(?<=\.)\s+(?=[A-Z])/).filter((s) => s.trim());
    });

  // Group short sentences into reasonable paragraphs (~2-3 sentences)
  const paragraphs = [];
  let current = "";

  for (const part of parts) {
    if (current.length + part.length > 400 && current.length > 100) {
      paragraphs.push(current.trim());
      current = part;
    } else {
      current += (current ? " " : "") + part;
    }
  }
  if (current.trim()) paragraphs.push(current.trim());

  return paragraphs;
}

/**
 * Check if text looks like junk (nav items, footer text, ads, etc.)
 */
function isJunkText(text) {
  const lower = text.toLowerCase();
  const junkPatterns = [
    "sign up", "subscribe", "newsletter", "cookie",
    "privacy policy", "terms of service", "terms and conditions",
    "all rights reserved", "copyright ©",
    "follow us", "share this", "click here",
    "advertisement", "sponsored",
    "loading", "please wait",
    "accept cookies", "manage preferences",
    "recaptcha", "protected by",
    "email (required)", "submit your email",
  ];
  return junkPatterns.some((pattern) => lower.includes(pattern));
}
