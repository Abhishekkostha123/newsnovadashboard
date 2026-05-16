import { NextResponse } from "next/server";
import { scrapeArticle } from "../../../../utils/scraper";

export async function POST(request) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { success: false, error: "Valid URL is required" },
        { status: 400 }
      );
    }

    console.log("Scraping URL:", url);
    const article = await scrapeArticle(url);

    if (article.success) {
      return NextResponse.json({ success: true, ...article });
    } else {
      return NextResponse.json(
        { success: false, error: article.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Scrape error:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}