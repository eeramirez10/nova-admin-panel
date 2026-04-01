import { Menu, PanelLeftClose, RefreshCcw } from "lucide-react";
import { useLocation } from "react-router-dom";
import { ThemePresetSelector } from "@/components/layout/ThemePresetSelector";
import { ThemeSelector } from "@/components/layout/ThemeSelector";
import { Button } from "@/components/ui/button";

type AdminHeaderProps = {
  isMobile: boolean;
  collapsed: boolean;
  onToggleSidebar: () => void;
  onRefresh: () => void;
};

const routeTitle: Record<string, string> = {
  "/": "Dashboard",
  "/appointments": "Appointments",
  "/conversations": "Conversaciones",
  "/services": "Servicios",
  "/business": "Business info"
};

export function AdminHeader({ isMobile, collapsed, onToggleSidebar, onRefresh }: AdminHeaderProps) {
  const location = useLocation();
  const title = routeTitle[location.pathname] ?? "Operations Admin Panel";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/85 px-4 backdrop-blur-lg md:px-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={onToggleSidebar}>
          {isMobile ? <Menu className="size-4" /> : <PanelLeftClose className={`size-4 ${collapsed ? "rotate-180" : ""}`} />}
        </Button>

        <div>
          <p className="text-sm text-muted-foreground">Operations Admin</p>
          <h1 className="text-base font-semibold text-foreground">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ThemePresetSelector />
        <ThemeSelector />
        <Button variant="outline" className="gap-2" onClick={onRefresh}>
          <RefreshCcw className="size-4" />
          <span className="hidden sm:inline">Refrescar</span>
        </Button>
      </div>
    </header>
  );
}
