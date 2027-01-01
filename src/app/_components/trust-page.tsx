import type { ReactNode } from "react";
import Link from "next/link";

export function TrustPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <main className="page">
      <div className="container">
        <nav className="meta breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span>{title}</span>
        </nav>
        <header className="category-header">
          <div className="eyebrow">{eyebrow}</div>
          <h1>{title}</h1>
          <p className="dek">{intro}</p>
        </header>
        <div className="article-body trust-body">{children}</div>
      </div>
    </main>
  );
}
