import "server-only";
import { cookies } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  verifySession,
  type Session,
} from "@/lib/auth/session";
export type { Session } from "@/lib/auth/session";
import {
  getUser,
  isProfileComplete,
  primaryAddressFor,
} from "@/lib/data/store";

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  const user = await getUser(session.uid);
  if (user && user.isActive === false) {
    const store = await cookies();
    store.delete(SESSION_COOKIE);
    redirect("/login?error=disabled");
  }
  return session;
}

export async function requireCompleteProfile(): Promise<Session> {
  const session = await requireSession();
  if (session.role === "admin" || session.role === "grader") return session;
  const user = await getUser(session.uid);
  const address = await primaryAddressFor(session.uid);
  if (!isProfileComplete(user, address)) redirect("/onboarding");
  return session;
}

async function requireRole(allowedRoles: Session["role"][]): Promise<Session> {
  const session = await requireSession();
  const user = await getUser(session.uid);
  if (!user || !allowedRoles.includes(user.role)) forbidden();
  return session;
}

export async function requireGrader(): Promise<Session> {
  return requireRole(["grader", "admin"]);
}

export async function requireAdmin(): Promise<Session> {
  return requireRole(["admin"]);
}

export async function requireCollector(): Promise<Session> {
  return requireRole(["collector"]);
}

export async function requireCollectorOrAdmin(): Promise<Session> {
  return requireRole(["collector", "admin"]);
}

export async function getAdminSession(): Promise<Session | null> {
  const session = await getSession();
  if (!session) return null;
  const user = await getUser(session.uid);
  if (!user || user.isActive === false || user.role !== "admin") return null;
  return session;
}

export async function getGraderSession(): Promise<Session | null> {
  const session = await getSession();
  if (!session) return null;
  const user = await getUser(session.uid);
  if (!user || user.isActive === false) return null;
  if (user.role !== "grader" && user.role !== "admin") return null;
  return session;
}
