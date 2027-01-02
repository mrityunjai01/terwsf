import type { Metadata } from "next";
import Link from "next/link";
import { getArticleDisplayTitle } from "@/src/lib/articles";
import { getCachedLatestArticles } from "@/src/lib/cached-articles";
import { site } from "@/src/lib/site";
import { CATEGORIES, categorySlug } from "@/src/lib/taxonomy";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon.svg",
  },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
};

export const revalidate = 120;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const latestArticles = await getCachedLatestArticles();

  return (
    <html lang="en">
      <body>
        <div className="site-shell">
          <header className="masthead">
            <div className="container masthead-inner">
              <Link href="/" className="brand">
                <span className="brand-mark">W</span>ealthScape Finance
              </Link>
              <nav className="nav" aria-label="Primary navigation">
                {CATEGORIES.map((category) => (
                  <Link href={`/${categorySlug(category)}`} key={category}>
                    {category}
                  </Link>
                ))}
                <Link href="/market-pulse">Market Pulse</Link>
                <Link href="/authors">Authors</Link>
                {process.env.NODE_ENV !== "production" && <Link href="/admin">Admin</Link>}
              </nav>
            </div>
          </header>
          {children}
          {latestArticles.length > 0 && (
            <section className="latest-news" aria-labelledby="latest-news-heading">
              <div className="container">
                <div className="section-heading">
                  <div>
                    <div className="eyebrow">Fresh coverage</div>
                    <h2 id="latest-news-heading">Latest news</h2>
                  </div>
                  <Link href="/">View all latest coverage</Link>
                </div>
                <ul className="latest-news-list">
                  {latestArticles.map((article) => (
                    <li key={article.id}>
                      <Link href={`/article/${article.slug}`}>
                        <span className="eyebrow">{article.category}</span>
                        <span>{getArticleDisplayTitle(article)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
          <footer className="footer">
            <div className="container">
              <p>Independent reporting on markets, companies, and technology.</p>
              <p>
                WealthScape Finance is not affiliated with, endorsed by, or operated by Fidelity
                Investments, Wealthscape, or Wealthscape Investor.
              </p>
              <nav className="footer-links" aria-label="Trust and legal links">
                <Link href="/about">About</Link>
                <Link href="/editorial-standards">Editorial standards</Link>
                <Link href="/corrections">Corrections</Link>
                <Link href="/disclosures">Disclosures</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/privacy-policy">Privacy</Link>
                <Link href="/terms">Terms</Link>
              </nav>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
