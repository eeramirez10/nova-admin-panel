import { Outlet } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { AdminHeader } from "@/components/layout/AdminHeader";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { useSidebar } from "@/hooks/useSidebar";

export function AdminLayout() {
  const queryClient = useQueryClient();
  const { isMobile, isMobileOpen, isDesktopCollapsed, toggleSidebar, closeMobileSidebar } = useSidebar();

  const handleRefresh = () => {
    queryClient.invalidateQueries();
  };

  return (
    <div className="min-h-dvh bg-[radial-gradient(circle_at_top,_rgba(26,61,156,0.07),_transparent_55%),_var(--background)]">
      <div className="flex min-h-dvh">
        <div className="hidden md:block">
          <AdminSidebar collapsed={isDesktopCollapsed} />
        </div>

        <Sheet open={isMobileOpen} onOpenChange={(open) => (open ? toggleSidebar() : closeMobileSidebar())}>
          <SheetContent side="left" className="w-[290px] border-none p-0">
            <AdminSidebar collapsed={false} onNavigate={closeMobileSidebar} />
          </SheetContent>
        </Sheet>

        <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
          <AdminHeader
            isMobile={isMobile}
            collapsed={isDesktopCollapsed}
            onToggleSidebar={toggleSidebar}
            onRefresh={handleRefresh}
          />
          <main className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
