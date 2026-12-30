import { guardMediaAccess } from "@/lib/role-guard";

export default async function MediaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await guardMediaAccess();
  return <>{children}</>;
}
