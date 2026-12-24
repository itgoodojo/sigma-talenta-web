import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { AdminTopbarTitle } from "@/components/admin/admin-topbar-title";
import { UserMenu } from "@/components/admin/user-menu";
import { ForcePasswordChange } from "@/components/admin/force-password-change";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();
  if (!user) redirect("/admin/login");

  // Restore the sidebar's expanded/collapsed state from the cookie written by
  // SidebarProvider (switching it to icon-collapse keeps a 48px rail).
  const cookieStore = await cookies();
  const sidebarDefaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={sidebarDefaultOpen}>
        <AppSidebar user={user} />
        <SidebarInset className="min-w-0">
          <ForcePasswordChange mustChange={user.mustChangePassword} />
          <header className="no-print sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md sm:px-6">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-1 h-4" />
            <AdminTopbarTitle />
            <div className="ml-auto flex items-center gap-2">
              <ThemeToggle label="Toggle light / dark mode" />
              <UserMenu user={user} />
            </div>
          </header>
          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
