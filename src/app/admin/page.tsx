import Link from "next/link";
import { notFound } from "next/navigation";
import { publishArticle } from "@/src/app/admin/actions";
import { getAllArticles } from "@/src/lib/articles";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const articles = await getAllArticles();

  return (
    <main className="page">
      <div className="container">
        <div className="admin-header">
          <div>
            <div className="eyebrow">Editorial workspace</div>
            <h1>Admin</h1>
          </div>
          <Link href="/" className="meta">
            ← View site
          </Link>
        </div>
        <p className="dek">
          Drafts and published stories ordered by their latest editorial change.
        </p>
        {articles.length > 0 ? (
          <section aria-label="Editorial queue">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Status</th>
                  <th>Last changed</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((article) => (
                  <tr key={article.id}>
                    <td>
                      <Link href={`/article/${article.slug}`}>{article.title}</Link>
                      <div className="meta">{article.category}</div>
                    </td>
                    <td>
                      <span className={`status${article.published ? "" : " draft"}`}>
                        {article.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>
                      {article.updatedAt.toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td>
                      {!article.published && (
                        <form action={publishArticle}>
                          <input type="hidden" name="articleId" value={article.id} />
                          <button type="submit">Publish</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : (
          <section className="admin-empty" aria-live="polite">
            <h2>No articles loaded</h2>
            <p>
              Connect article records to Supabase and they will appear here in latest-change order.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
