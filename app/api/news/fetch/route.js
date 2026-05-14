import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const query = searchParams.get("q") || "भारत";
    const page = searchParams.get("page") || 1;

    const API_KEY = process.env.NEWS_API_KEY;

    if (!API_KEY) {
      return NextResponse.json(
        {
          success: false,
          error: "NEWS_API_KEY missing hai .env.local mein",
        },
        { status: 500 }
      );
    }

    // Hindi + Indian keywords
    const hindiQuery = `
      ${query} AND (भारत OR हिंदी OR इंडिया OR दिल्ली OR मुंबई)
    `;

    const { data } = await axios.get(
      "https://newsapi.org/v2/everything",
      {
        params: {
          q: hindiQuery,
          language: "hi", // Hindi news only
          sortBy: "publishedAt",
          pageSize: 30,
          page,
          apiKey: API_KEY,
        },
        timeout: 10000,
      }
    );

    if (data.status !== "ok") {
      return NextResponse.json(
        {
          success: false,
          error: data.message || "NewsAPI error",
        },
        { status: 500 }
      );
    }

    // Hindi / Indian sources filtering
    const filteredArticles = data.articles.filter((article) => {
      const source = article.source?.name?.toLowerCase() || "";

      return (
        source.includes("aaj tak") ||
        source.includes("zee") ||
        source.includes("ndtv") ||
        source.includes("abp") ||
        source.includes("jagran") ||
        source.includes("bhaskar") ||
        source.includes("india") ||
        source.includes("news18")
      );
    });

    const articles = filteredArticles.map((article) => ({
      title: article.title || "",
      description: article.description || "",
      url: article.url || "",
      image: article.urlToImage || "",
      publishedAt: article.publishedAt || "",
      source: article.source?.name || "",
    }));

    return NextResponse.json({
      success: true,
      totalResults: articles.length,
      articles,
      source: "Hindi Indian News",
    });

  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}