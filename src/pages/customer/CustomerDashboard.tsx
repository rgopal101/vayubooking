import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Ticket, Gift, User, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/hooks/useSettings";
import { profile as profileApi } from "@/api/Index";
import fallbackLogo from "@/assets/logo.png";
const navItems = [
  { label: "Dashboard", href: "/customer/dashboard", icon: LayoutDashboard },
  { label: "My Bookings", href: "/customer/dashboard/bookings", icon: Ticket },
  { label: "Referrals", href: "/customer/dashboard/referrals", icon: Gift },
  { label: "Profile", href: "/customer/dashboard/profile", icon: User },
];

export default function CustomerDashboard() {
  const{user,token,logout}=useAuth()
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [mobileOpen, setMobileOpen] = useState(false); 
  const { settings } = useSettings();
      const site_logo = settings.site_logo || fallbackLogo;

useEffect(() => {
  const fetchProfile = async () => {
    if (!user) return;

    try {
      const res = await fetch(profileApi, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // ✅ important
        },
      });

      const data = await res.json();

      if (!res.ok) {
        console.error(data.message);
        return;
      }

      setProfile(data.profile); // or data (depends on API)

    } 
    catch (err) {
      console.error("Failed to fetch profile");
    }
  };

  fetchProfile();
}, [user, token]);

const displayName = user?.name || profile?.name || "Account"
  const handleLogout =  () => {
   logout()
    navigate("/customer/login");
  };
  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center">
            <img src={site_logo} alt="Vayubooking" className="h-9 w-auto object-contain" />
          </Link>
          <div className="hidden md:flex items-center gap-6">
            {navItems.map(item => (
              <Link key={item.href} to={item.href} className={`flex items-center gap-2 text-sm font-medium transition-colors ${location.pathname === item.href ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                <item.icon className="w-4 h-4" /> {item.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm font-medium text-foreground">  {displayName}</span>
            <button onClick={handleLogout} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
            <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-card px-4 py-3 space-y-1">
            {navItems.map(item => (
              <Link key={item.href} to={item.href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${location.pathname === item.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"}`}>
                <item.icon className="w-4 h-4" /> {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
