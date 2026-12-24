"use server";

import { redirect } from "next/navigation";
import {
  authenticateAdmin,
  clearAdminSession,
  isAdminAuthConfigured,
  setAdminSession,
} from "@/src/lib/admin-auth";

export async function loginAdmin(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");
  if (
    !isAdminAuthConfigured() ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !authenticateAdmin(email, password)
  ) {
    redirect("/admin/login?error=invalid");
  }

  const identity = authenticateAdmin(email as string, password as string);
  if (!identity) redirect("/admin/login?error=invalid");
  await setAdminSession(identity.email, identity.role);
  redirect("/admin");
}

export async function logoutAdmin() {
  await clearAdminSession();
  redirect("/admin/login");
}
