import { NextResponse } from "next/server";
import Parser from "rss-parser";

const ARTICLE_LIMIT = 30;
const CACHE_TTL_SECONDS = 300;

export async function GET() {
  try {
    const parser = new Parser();
    const feed = await parser.parseURL("https://news.google.com/rss?hl=hi&gl=IN&ceid=IN:hi");

    const items = feed.items || [];

    const articles = items.slice(0, ARTICLE_LIMIT).map((item, index) => {
      // Extract image if available in content
      let image = null;
      if (item.content) {
        const imgMatch = item.content.match(/<img[^>]+src="([^">]+)"/);
        if (imgMatch) {
          image = imgMatch[1];
        }
      }

      return {
        id: index + 1,
        title: item.title || "",
        description: item.contentSnippet || item.content || "",
        url: item.link, 
        publishedAt: item.pubDate || "",
        source: item.source || "Google News",
        image: image,
        category: "General",
      };
    });

    return NextResponse.json(
      {
        success: true,
        totalResults: articles.length,
        source: "google_news",
        articles,
      },
      {
        headers: {
          "Cache-Control": `public, s-maxage=${CACHE_TTL_SECONDS}, stale-while-revalidate=60`,
        },
      }
    );
  } catch (error) {
    console.error("Google News RSS ERROR:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}