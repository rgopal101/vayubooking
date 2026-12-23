import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Ticket, Gift, Wallet, Copy,HandCoins } from "lucide-react";
import { toast } from "sonner";
import { referral_transaction,profile as profile_Api, get_my_earning,booking } from "@/api/Index";
import { useNavigate } from "react-router-dom";
export default function DashboardHome() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [BookingCount, setBookingCount] = useState<any>(0);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [stats, setStats] = useState({ bookings: 0, referrals: 0 });
  const navigate = useNavigate();
useEffect(() => {
  if (!user) return;

  const load = async () => {
    try {

      const profRes = await fetch(
        `${profile_Api}/by-user/${user.user_id}`
      );

      const profData = await profRes.json();

      if (!profRes.ok) {
        toast.error(profData.message || "Failed to load profile");
        return;
      }

      const p = profData.data;

      setProfile(p);

      const bookingRes = await fetch(get_my_earning, {
          method: "POST",
          headers: {
  
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            client_id: user.crm_id,
          }),
        });
    
        const bookingData = await bookingRes.json();
        setCurrentBalance(Number(bookingData.balance || 0));

        const countRes = await fetch(booking, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: user.crm_id,
        }),
      });

      const countData = await countRes.json();
      setBookingCount(countData.count)

      let refCount = 0;

      if (p?.id) {
        const refRes = await fetch(
          `${referral_transaction}/by-id?referrer_id=${p.user_id}&referal_code=${p?.referral_code}`
        );

        const refData = await refRes.json();
console.log(refData)
        refCount = refData.total_referrals || 0;
      }

      setStats({
        bookings:
        //  bookData.count ||
          0,
        referrals: refCount,
      });

    } catch (err) {
      console.error(err);
    }
  };

  load();

}, [user]);

  const copyReferral = () => {
    if (profile?.referral_code) {
      navigator.clipboard.writeText(`${window.location.origin}/customer/signup?ref=${profile.referral_code}`);
      toast.success("Referral link copied!");
    }
  };

  const cards = [
    { label: "My Bookings",value: `${BookingCount}`, icon: Ticket, color: "bg-primary/10 text-primary", path: "/customer/dashboard/bookings",  },
    { label: "Referrals", value: stats.referrals, icon: Gift, color: "bg-green-100 text-green-600",path: "/customer/dashboard/referrals",},
    { label: "Wallet Balance/Earning", value: `$ ${currentBalance as any || 0}`, icon: Wallet, color: "bg-amber-100 text-amber-600", path: "/customer/dashboard/wallet", },
    { label: "Withdrawal Request", icon: HandCoins, color: "bg-amber-100 text-amber-600", path: "/customer/dashboard/withdrawl", },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-1">Welcome, {profile?.name || "User"}!</h1>
      <p className="text-sm text-muted-foreground mb-6">Here's your account overview</p>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        {cards.map(c => (
          <div   onClick={() => c.path && navigate(c.path)} key={c.label} className={`bg-card border border-border rounded-2xl p-5 flex items-center gap-4 ${
      c.path
        ? "cursor-pointer hover:shadow-md hover:-translate-y-1 transition-all"
        : ""
    }`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.color}`}>
              <c.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">{c.label}</p>
              <p className="text-xl font-bold text-foreground">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {profile?.referral_code && (
        <div className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-display text-lg font-bold text-foreground mb-2">Your Referral Code</h2>
          <p className="text-sm text-muted-foreground mb-3">Share your code and earn bonuses when friends sign up!</p>
          <div className="flex items-center gap-3">
            <div className="bg-muted px-4 py-2.5 rounded-xl font-mono text-lg font-bold text-foreground tracking-widest">{profile.referral_code}</div>
            <button onClick={copyReferral} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
              <Copy className="w-4 h-4" /> Copy Link
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
