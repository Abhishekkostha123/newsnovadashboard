import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata = {
  title: "NewsNova — Newsroom Dashboard",
  description: "A lightweight, modern newsroom dashboard to fetch, scrape, edit, and publish news articles seamlessly.",
  keywords: ["news", "dashboard", "newsroom", "journalism", "newsnova", "admin panel"],
  authors: [{ name: "NewsNova Team" }],
  openGraph: {
    title: "NewsNova — Newsroom Dashboard",
    description: "A lightweight, modern newsroom dashboard to fetch, scrape, edit, and publish news articles seamlessly.",
    url: "https://newsnova.online",
    siteName: "NewsNova",
    images: [
      {
        url: "https://newsnova.online/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "NewsNova Dashboard",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NewsNova — Newsroom Dashboard",
    description: "A lightweight, modern newsroom dashboard to fetch, scrape, edit, and publish news articles seamlessly.",
    images: ["https://newsnova.online/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen" suppressHydrationWarning>{children}</body>
    </html>
  );
}
