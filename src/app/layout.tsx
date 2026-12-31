import type { Metadata } from "next";
import Link from "next/link";
import { getLatestArticles } from "@/src/lib/articles";
import { site } from "@/src/lib/site";
import { CATEGORIES, categorySlug } from "@/src/lib/taxonomy";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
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

export const revalidate = 300;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const latestArticles = await getLatestArticles();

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
          <div className="editorial-disclosure" role="note">
            <div className="container">
              Our coverage is created by experts using proprietary research unique to WealthScape
              Finance.
            </div>
          </div>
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
                        <span>{article.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
          <footer className="footer">
            <div className="container">
              Independent reporting on markets, companies, and technology.
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
