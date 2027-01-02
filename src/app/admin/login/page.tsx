import type { Metadata } from "next";
import { loginAdmin } from "@/src/app/admin/login/actions";
import { getAdminSession, isAdminAuthConfigured } from "@/src/lib/admin-auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ error?: string }> };

export default async function AdminLoginPage({ searchParams }: Props) {
  if (await getAdminSession()) redirect("/admin");
  const { error } = await searchParams;

  return (
    <main className="page">
      <div className="container admin-login">
        <div className="eyebrow">Private editorial workspace</div>
        <h1>Admin login</h1>
        {!isAdminAuthConfigured() ? (
          <p className="notice" role="alert">
            Admin authentication is not configured. Set the required server-side admin environment
            variables before signing in.
          </p>
        ) : (
          <form action={loginAdmin} className="admin-login-form">
            <label>
              Email
              <input name="email" type="email" autoComplete="username" required />
            </label>
            <label>
              Password
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
            {error === "invalid" && (
              <p className="notice" role="alert">
                Invalid admin credentials.
              </p>
            )}
            <button type="submit">Sign in</button>
          </form>
        )}
      </div>
    </main>
  );
}
