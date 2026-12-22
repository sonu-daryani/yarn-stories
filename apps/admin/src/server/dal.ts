import "server-only";
import { notFound, redirect } from "next/navigation";
import { can, type Permission } from "./permissions";
import { currentSession, type SessionAdmin } from "./session";

// Every page and every server action calls one of these itself. A layout check
// alone is not enough, because actions can be invoked without rendering the layout.
export async function requireAdmin(): Promise<SessionAdmin> {
  const session = await currentSession();
  if (!session) redirect("/login");
  return session;
}

export async function requirePermission(permission: Permission): Promise<SessionAdmin> {
  const session = await requireAdmin();
  // 404, not 403: do not confirm that the page exists to someone who may not see it.
  if (!can(session.role, permission)) notFound();
  return session;
}
