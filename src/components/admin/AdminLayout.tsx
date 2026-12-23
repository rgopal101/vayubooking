import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import { useAuth } from "@/contexts/AuthContext";

import {
  LayoutDashboard,
  FileText,
  PenLine,
  Menu as MenuIcon,
  Users,
  FileSignature,
  MessageSquare,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  PanelLeft,
  ChevronDown,
  List,
  PlusCircle,
  Tag,
  Gift,
  MessageCircle,
  Shield,
  UserCircle,
  Database,
  HardDrive,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useSettings } from "@/hooks/useSettings";
import fallbackLogo from "@/assets/logo.png";

type MenuItem = {
  label: string;
  icon: any;
  path: string;
  permission: string;
  children?: {
    label: string;
    icon: any;
    path: string;
    permission: string;
  }[];
};

const menuItems: MenuItem[] = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/control",
    permission: "dashboard",
  },

  {
    label: "Manage Page",
    icon: FileText,
    path: "/control/pages",
    permission: "pages",
    children: [
      {
        label: "All Page List",
        icon: List,
        path: "/control/pages",
        permission: "pages.list",
      },
      {
        label: "Add New Page",
        icon: PlusCircle,
        path: "/control/pages/add",
        permission: "pages.add",
      },
    ],
  },

  {
    label: "Manage Blog",
    icon: PenLine,
    path: "/control/blogs",
    permission: "blogs",
    children: [
      {
        label: "Blog List",
        icon: List,
        path: "/control/blogs",
        permission: "blogs.list",
      },
      {
        label: "Add Blog",
        icon: PlusCircle,
        path: "/control/blogs/add",
        permission: "blogs.add",
      },
      {
        label: "Blog Sub Category List",
        icon: Tag,
        path: "/control/blog-sub-categories",
        permission: "blogs.sub_categories",
      },
      {
        label: "Add Blog Sub Category",
        icon: PlusCircle,
        path: "/control/blog-sub-categories/add",
        permission: "blogs.sub_categories.add",
      },
      {
        label: "Blog Category List",
        icon: Tag,
        path: "/control/blog-categories",
        permission: "blogs.categories",
      },
      {
        label: "Add Blog Category",
        icon: PlusCircle,
        path: "/control/blog-categories/add",
        permission: "blogs.categories.add",
      },
    ],
  },

  {
    label: "Manage Offer",
    icon: Gift,
    path: "/control/offers",
    permission: "offers",
    children: [
      {
        label: "Offer List",
        icon: List,
        path: "/control/offers",
        permission: "offers.list",
      },
      {
        label: "Add New Offer",
        icon: PlusCircle,
        path: "/control/offers/add",
        permission: "offers.add",
      },
      {
        label: "Offer Category List",
        icon: Tag,
        path: "/control/offer-categories",
        permission: "offers.categories",
      },
      {
        label: "Add Offer Category",
        icon: PlusCircle,
        path: "/control/offer-categories/add",
        permission: "offers.categories.add",
      },
    ],
  },

  {
    label: "Manage Testimonial",
    icon: MessageCircle,
    path: "/control/testimonials",
    permission: "testimonials",
    children: [
      {
        label: "Testimonial List",
        icon: List,
        path: "/control/testimonials",
        permission: "testimonials.list",
      },
      {
        label: "Add Testimonial",
        icon: PlusCircle,
        path: "/control/testimonials/add",
        permission: "testimonials.add",
      },
    ],
  },

  {
    label: "Manage Menu",
    icon: MenuIcon,
    path: "/control/menus",
    permission: "menus",
    children: [
      {
        label: "Menu List",
        icon: List,
        path: "/control/menus",
        permission: "menus",
      },
    ],
  },

  {
    label: "Permissions",
    icon: Shield,
    path: "/control/permissions",
    permission: "permissions",
  },

  {
    label: "Leads",
    icon: MessageSquare,
    path: "/control/leads",
    permission: "leads",
  },

  {
    label: "Signature Forms",
    icon: FileSignature,
    path: "/control/signatures",
    permission: "signatures",
  },

  {
    label: "Bookings",
    icon: List,
    path: "/control/bookings",
    permission: "bookings",
  },

  {
    label: "Referrals",
    icon: Gift,
    path: "/control/referrals",
    permission: "referrals",
  },

  {
    label: "Currency Rates",
    icon: Tag,
    path: "/control/currency-rates",
    permission: "currency_rates",
  },

  {
  label: "Users",
  icon: Users,
  path: "/control/users/admins",
  permission: "users",
  children: [
    {
      label: "Customer Users",
      icon: UserCircle,
      path: "/control/users/customers",
      permission: "users.customers",
    },
    {
      label: "Admin Users",
      icon: Shield,
      path: "/control/users/admins",
      permission: "users.admins",
    },
  ],
},

  {
    label: "Manage Backup",
    icon: Database,
    path: "/control/backup",
    permission: "backup",
    children: [
      {
        label: "Database Backup",
        icon: HardDrive,
        path: "/control/backup",
        permission: "backup.database",
      },
    ],
  },

  {
    label: "Settings",
    icon: Settings,
    path: "/control/settings",
    permission: "settings",
  },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [openMenus, setOpenMenus] = useState<string[]>([
    "Blog Management",
  ]);

  const { role, hasPermission } = useRole();

  // COMMON AUTH
  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const { settings } = useSettings();
  const site_logo = settings.site_logo || fallbackLogo;

  // -----------------------------
  // LOGOUT
  // -----------------------------
  const handleSignOut = () => {
    logout();

    navigate("/control/login", {
      replace: true,
    });
  };

  const visibleItems = menuItems
    .filter((item) => hasPermission(item.permission))
    .map((item) => ({
      ...item,
      children: item.children?.filter((child) =>
        hasPermission(child.permission)
      ),
    }));

  const isActive = (path: string) => {
    if (path === "/admin") {
      return (
        location.pathname === "/admin" ||
        location.pathname === "/control/dashboard"
      );
    }

    return location.pathname === path;
  };

  const isParentActive = (item: MenuItem) => {
    if (!item.children) return false;

    return (
      item.children.some(
        (c) => location.pathname === c.path
      ) ||
      location.pathname.startsWith(item.path)
    );
  };

  const toggleMenu = (label: string) => {
    setOpenMenus((prev) =>
      prev.includes(label) ? [] : [label]
    );
  };

  return (
    <div className="min-h-screen flex bg-background">

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full z-50 flex flex-col transition-all duration-300 bg-brand-gradient text-white ${
          collapsed ? "w-16" : "w-60"
        }`}
      >

        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-3 border-b border-white/10">
          {!collapsed && (
            <img
              src={site_logo}
              alt="Logo"
              className="h-8 w-auto object-contain brightness-0 invert"
            />
          )}

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors mx-auto"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">

          {visibleItems.map((item) => {
            const {
              label,
              icon: Icon,
              path,
              children,
            } = item;

            const hasChildren =
              children && children.length > 0;

            const isOpen =
              openMenus.includes(label);

            const parentActive =
              isParentActive(item);

            if (hasChildren) {
              return (
                <div key={label}>

                  <button
                    type="button"
                    onClick={() =>
                      collapsed
                        ? navigate(path)
                        : toggleMenu(label)
                    }
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 border-l-[3px] ${
                      parentActive
                        ? "bg-white/20 text-white shadow-sm border-white"
                        : "text-white/70 border-transparent hover:bg-white/15 hover:text-white hover:border-white"
                    }`}
                    title={
                      collapsed ? label : undefined
                    }
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />

                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left">
                          {label}
                        </span>

                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isOpen
                              ? "rotate-180"
                              : ""
                          }`}
                        />
                      </>
                    )}
                  </button>

                  {!collapsed && isOpen && (
                    <div className="ml-4 mt-1 space-y-0.5 border-l border-white/15 pl-3">

                      {children.map((child) => (
                        <button
                          type="button"
                          key={child.path}
                          onClick={() =>
                            navigate(child.path)
                          }
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                            isActive(child.path)
                              ? "bg-white/20 text-white"
                              : "text-white/60 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <child.icon className="w-3.5 h-3.5 flex-shrink-0" />

                          <span>
                            {child.label}
                          </span>
                        </button>
                      ))}

                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                type="button"
                key={path}
                onClick={() => navigate(path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 border-l-[3px] ${
                  isActive(path)
                    ? "bg-white/20 text-white shadow-sm border-white"
                    : "text-white/70 border-transparent hover:bg-white/15 hover:text-white hover:border-white"
                }`}
                title={
                  collapsed ? label : undefined
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />

                {!collapsed && (
                  <span>{label}</span>
                )}
              </button>
            );
          })}

        </nav>

        {/* Bottom */}
        <div className="px-2 py-3 border-t border-white/10">

          {!collapsed && (
            <div className="px-3 mb-2">
              <p className="text-xs text-white/60 truncate">
                {user?.email}
              </p>

              <p className="text-[10px] text-white/40 capitalize">
                {role ?? "..."}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-all"
            title={
              collapsed ? "Sign Out" : undefined
            }
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />

            {!collapsed && (
              <span>Sign Out</span>
            )}
          </button>

        </div>
      </aside>

      {/* Main */}
      <div
        className={`flex-1 transition-all duration-300 ${
          collapsed ? "ml-16" : "ml-60"
        }`}
      >

        <header className="sticky top-0 z-40 h-14 bg-card border-b border-border flex items-center justify-between px-6 shadow-sm">

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() =>
                setCollapsed(!collapsed)
              }
              className="p-1.5 rounded-lg hover:bg-muted transition-colors lg:hidden"
            >
              <PanelLeft className="w-5 h-5 text-muted-foreground" />
            </button>

            <h2 className="text-sm font-semibold text-foreground capitalize">
              {menuItems.find(
                (m) =>
                  isActive(m.path) ||
                  m.children?.some((c) =>
                    isActive(c.path)
                  )
              )?.label ?? "Admin"}
            </h2>

          </div>

          <DropdownMenu>

            <DropdownMenuTrigger className="flex items-center gap-3 outline-none cursor-pointer">

              <span className="text-xs text-muted-foreground hidden sm:block">
                {user?.email}
              </span>

              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                {user?.email
                  ?.charAt(0)
                  .toUpperCase()}
              </div>

            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="w-48"
            >

              <DropdownMenuItem
                onClick={() =>
                  navigate("/control/my-profile")
                }
                className="cursor-pointer gap-2"
              >
                <UserCircle className="w-4 h-4" />
                My Profile
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleSignOut}
                className="cursor-pointer gap-2 text-destructive focus:text-destructive"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </DropdownMenuItem>

            </DropdownMenuContent>

          </DropdownMenu>

        </header>

        <main className="p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
}