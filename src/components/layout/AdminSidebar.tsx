import { NavLink } from "react-router-dom";
import { BriefcaseBusiness, CalendarDays, LayoutDashboard, MessageCircle, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

type AdminSidebarProps = {
  collapsed: boolean;
  onNavigate?: () => void;
};

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/appointments", label: "Appointments", icon: CalendarDays },
  { to: "/conversations", label: "Conversations", icon: MessageCircle },
  { to: "/services", label: "Services", icon: BriefcaseBusiness },
  { to: "/business", label: "Business", icon: Shield }
];

export function AdminSidebar({ collapsed, onNavigate }: AdminSidebarProps) {


  const centerIcons = collapsed ? 'justify-center ' : '';
  return (
    <aside
      className={cn(
        `h-full border-r border-white/10 bg-sidebar text-sidebar-foreground transition-all duration-300 `,
        collapsed ? "w-21" : "w-70"
      )}
    >
      <div className={`flex h-16 items-center ${centerIcons}  gap-3 border-b border-white/10 px-5`}>
        <div className="grid size-8 place-items-center rounded-xl bg-sidebar-accent text-accent-foreground">
          <Shield className="size-4" />
        </div>
        {!collapsed && (
          <div className="leading-tight">
            <p className="text-sm font-semibold">Operations Admin</p>
            <p className="text-xs ">Appointments panel</p>
          </div>
        )}
      </div>

      <nav className="space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  `flex items-center gap-5 rounded-xl px-3 py-2.5 text-sm transition-colors ${centerIcons}`,
                  isActive ? "bg-primary text-primary-foreground " : "text-foreground hover:bg-black/20 hover:text-white"
                )
              }
            >
              <Icon className="size-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
