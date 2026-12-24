import "server-only";

import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ADMIN_SESSION_COOKIE = "wsf_admin_session";
const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;
const ROLES = ["admin", "editor", "operator"] as const;

export type AdminRole = (typeof ROLES)[number];

type AdminSession = {
  email: string;
  role: AdminRole;
  expiresAt: number;
};

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET ?? "";
}

function configuredRole(): AdminRole | undefined {
  const role = process.env.ADMIN_ROLE;
  return ROLES.includes(role as AdminRole) ? (role as AdminRole) : undefined;
}

function encode(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(payload: string) {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function createSession(email: string, role: AdminRole) {
  const payload = encode(
    JSON.stringify({
      email,
      role,
      expiresAt: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    } satisfies AdminSession),
  );
  return `${payload}.${sign(payload)}`;
}

function readSession(value: string | undefined): AdminSession | undefined {
  if (!value || !getSessionSecret()) return undefined;
  const [payload, signature] = value.split(".");
  if (!payload || !signature || !safeEqual(sign(payload), signature)) return undefined;

  try {
    const session = JSON.parse(decode(payload)) as AdminSession;
    if (
      typeof session.email !== "string" ||
      !ROLES.includes(session.role) ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= Date.now()
    ) {
      return undefined;
    }
    return session;
  } catch {
    return undefined;
  }
}

function verifyPassword(password: string, encodedHash: string) {
  const [algorithm, salt, expectedHash] = encodedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !expectedHash) return false;

  try {
    const actualHash = scryptSync(password, salt, 64).toString("base64url");
    return safeEqual(actualHash, expectedHash);
  } catch {
    return false;
  }
}

export function isAdminAuthConfigured() {
  return Boolean(
    process.env.ADMIN_EMAIL &&
    process.env.ADMIN_PASSWORD_HASH &&
    process.env.ADMIN_SESSION_SECRET &&
    configuredRole(),
  );
}

export function authenticateAdmin(email: string, password: string) {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const role = configuredRole();
  if (
    !configuredEmail ||
    !role ||
    !process.env.ADMIN_PASSWORD_HASH ||
    !safeEqual(email.trim().toLowerCase(), configuredEmail) ||
    !verifyPassword(password, process.env.ADMIN_PASSWORD_HASH)
  ) {
    return undefined;
  }
  return { email: configuredEmail, role } satisfies Omit<AdminSession, "expiresAt">;
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  return readSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function requireAdminRole(allowedRoles: AdminRole[]) {
  const session = await getAdminSession();
  if (!session || !allowedRoles.includes(session.role)) redirect("/admin/login");
  return session;
}

export async function setAdminSession(email: string, role: AdminRole) {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, createSession(email, role), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/admin",
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/admin",
  });
}
