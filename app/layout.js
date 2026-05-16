import "./globals.css";

export const metadata = {
  title: "NewsNova — Newsroom Dashboard",
  description:
    "A lightweight newsroom dashboard to fetch, scrape, edit, and publish news articles.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen" suppressHydrationWarning>{children}</body>
    </html>
  );
}
