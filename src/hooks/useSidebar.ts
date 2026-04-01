import { useEffect, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const SIDEBAR_KEY = "operations-admin-panel-sidebar-collapsed";

export function useSidebar() {
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [isMobileOpen, setMobileOpen] = useState(false);
  const [isDesktopCollapsed, setDesktopCollapsed] = useState(() => {
    const persisted = localStorage.getItem(SIDEBAR_KEY);
    return persisted === "true";
  });

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, String(isDesktopCollapsed));
  }, [isDesktopCollapsed]);

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileOpen((value) => !value);
      return;
    }

    setDesktopCollapsed((value) => !value);
  };

  const closeMobileSidebar = () => {
    setMobileOpen(false);
  };

  return {
    isMobile,
    isMobileOpen,
    isDesktopCollapsed,
    toggleSidebar,
    closeMobileSidebar
  };
}
