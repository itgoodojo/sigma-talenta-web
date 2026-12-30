import { guardAdminOnly } from "@/lib/role-guard";

export default async function AdminOnlyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await guardAdminOnly();
  return <>{children}</>;
}
