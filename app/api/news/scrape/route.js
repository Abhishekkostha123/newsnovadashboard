import { NextResponse } from "next/server";
import { scrapeArticle } from "@/utils/scraper";

/**
 * POST /api/news/scrape
 * Scrape full article content from a given URL
 */
export async function POST(request) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json(
        { success: false, error: "URL is required" },
        { status: 400 }
      );
    }

    const result = await scrapeArticle(url);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
