import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

/**
 * Page-level guards for console modules that are admin-only (Leads, Brands,
 * Clients, Site Settings, Activity, Users, Team). Editorial roles are sent to
 * their workspace; the API enforces the same boundaries with 403s.
 */
export async function guardAdminOnly(): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (session.role !== "SUPER_ADMIN" && session.role !== "PRODUCT_ADMIN") {
    redirect("/admin/articles");
  }
}

/** Media library: admins + editors; authors only upload from article forms. */
export async function guardMediaAccess(): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (
    session.role !== "SUPER_ADMIN" &&
    session.role !== "PRODUCT_ADMIN" &&
    session.role !== "EDITOR"
  ) {
    redirect("/admin/articles");
  }
}
