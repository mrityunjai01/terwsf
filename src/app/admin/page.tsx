import Link from "next/link";
import { publishArticle, unpublishArticle } from "@/src/app/admin/actions";
import { logoutAdmin } from "@/src/app/admin/login/actions";
import { requireAdminRole } from "@/src/lib/admin-auth";
import { getRawArticlesForAdmin } from "@/src/lib/articles";
import { getPipelineSummaries, type PipelineStageStatus } from "@/src/lib/pipeline";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

function stageLabel(status: PipelineStageStatus) {
  return status.replace("_", " ");
}

export default async function AdminPage() {
  const session = await requireAdminRole(["admin", "editor"]);

  const articles = await getRawArticlesForAdmin();
  const pipelineSummaries = await getPipelineSummaries();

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
        <div className="admin-session-bar">
          <span className="meta">
            Signed in as {session.email} ({session.role})
          </span>
          <form action={logoutAdmin}>
            <button type="submit">Sign out</button>
          </form>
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
                  <th>Pipeline</th>
                  <th>Last changed</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((article) => (
                  <tr key={article.id}>
                    <td>
                      <Link href={`/article/${article.slug}`}>{article.title}</Link>
                      <div className="meta">{article.section}</div>
                    </td>
                    <td>
                      <span className={`status${article.published ? "" : " draft"}`}>
                        {article.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>
                      {(() => {
                        const pipeline = pipelineSummaries.get(article.id);
                        if (!pipeline) {
                          return <span className="pipeline-unavailable">Unavailable</span>;
                        }
                        return (
                          <div className="pipeline-panel" aria-label="Pipeline status">
                            <span>
                              <b>Text</b> {stageLabel(pipeline.text)}
                            </span>
                            <span>
                              <b>Image</b> {stageLabel(pipeline.image)}
                            </span>
                            <span>
                              <b>Notify</b> {stageLabel(pipeline.notification)}
                            </span>
                            {pipeline.lastError && (
                              <span className="pipeline-error" title={pipeline.lastError}>
                                Latest error
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td>
                      {article.updatedAt.toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td>
                      <form action={article.published ? unpublishArticle : publishArticle}>
                        <input type="hidden" name="articleId" value={article.id} />
                        <button type="submit">{article.published ? "Unpublish" : "Publish"}</button>
                      </form>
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
