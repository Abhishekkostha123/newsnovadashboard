import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "india";
    const page = searchParams.get("page") || 1;

    const API_KEY = process.env.NEWS_API_KEY;

    if (!API_KEY) {
      return NextResponse.json(
        { success: false, error: "NEWS_API_KEY missing hai .env.local mein" },
        { status: 500 }
      );
    }

    const { data } = await axios.get("https://newsapi.org/v2/everything", {
      params: {
        q: "india OR भारत",
        pageSize: 30,
        page,
        sortBy: "publishedAt",
        apiKey: API_KEY,
      },
      timeout: 10000,
    });

    if (data.status !== "ok") {
      return NextResponse.json(
        { success: false, error: data.message || "NewsAPI error" },
        { status: 500 }
      );
    }

    const articles = data.articles.map((article) => ({
      title: article.title || "",
      description: article.description || "",
      url: article.url || "",
      image: article.urlToImage || "",
      publishedAt: article.publishedAt || "",
      source: article.source?.name || "",
    }));

    return NextResponse.json({
      success: true,
      articles,
      totalResults: data.totalResults,
      source: "newsapi",
    });

  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
// ✅ Sample articles Hindi mein
function getSampleArticles() {
  return [
    {
      title: "2026 में भारत की अर्थव्यवस्था नई ऊंचाइयों पर",
      description:
        "वित्त मंत्रालय के अनुसार इस वर्ष GDP विकास दर 7% से अधिक रहने का अनुमान है।",
      url: "https://example.com/economy-2026",
      image: "",
      publishedAt: new Date().toISOString(),
      source: "आर्थिक समाचार",
    },
    {
      title: "दिल्ली में मानसून जल्दी दस्तक देगा",
      description:
        "मौसम विभाग ने जून के पहले सप्ताह में मानसून आने की संभावना जताई है।",
      url: "https://example.com/monsoon-delhi",
      image: "",
      publishedAt: new Date().toISOString(),
      source: "मौसम समाचार",
    },
    {
      title: "भारतीय शेयर बाजार ने तोड़े सभी रिकॉर्ड",
      description:
        "सेंसेक्स और निफ्टी ने आज ऐतिहासिक ऊंचाई छुई, निवेशकों में उत्साह।",
      url: "https://example.com/stock-market",
      image: "",
      publishedAt: new Date().toISOString(),
      source: "बिज़नेस टुडे",
    },
    {
      title: "ISRO का नया मिशन चंद्रमा की कक्षा में सफल",
      description:
        "भारतीय अंतरिक्ष अनुसंधान संगठन ने एक और कामयाबी हासिल की है।",
      url: "https://example.com/isro-mission",
      image: "",
      publishedAt: new Date().toISOString(),
      source: "विज्ञान समाचार",
    },
    {
      title: "स्वास्थ्य मंत्रालय ने जारी की नई स्वास्थ्य गाइडलाइन",
      description:
        "नई गाइडलाइन में मानसिक स्वास्थ्य और पोषण पर विशेष ध्यान दिया गया है।",
      url: "https://example.com/health-guidelines",
      image: "",
      publishedAt: new Date().toISOString(),
      source: "स्वास्थ्य समाचार",
    },
  ];
}