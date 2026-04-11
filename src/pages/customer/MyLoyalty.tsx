import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Star, TrendingUp, ArrowDown, ArrowUp } from "lucide-react";
import { format } from "date-fns";

export default function MyLoyalty() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data: p } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
      setProfile(p);
      if (p) {
        const { data: txns } = await supabase
          .from("loyalty_transactions")
          .select("*")
          .eq("profile_id", p.id)
          .order("created_at", { ascending: false });
        setTransactions(txns || []);
      }
      const { data: r } = await supabase.from("loyalty_rules").select("*").eq("is_active", true);
      setRules(r || []);
      setLoading(false);
    };
    load();
  }, [user]);

  const totalEarned = transactions.filter(t => t.points_type === "earn").reduce((s, t) => s + t.points, 0);
  const totalRedeemed = transactions.filter(t => t.points_type === "redeem").reduce((s, t) => s + t.points, 0);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">Loyalty Points</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-xs text-muted-foreground font-medium mb-1">Available Points</p>
          <p className="text-3xl font-bold text-primary">{(profile as any)?.loyalty_points ?? 0}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-xs text-muted-foreground font-medium mb-1">Total Earned</p>
          <p className="text-2xl font-bold text-green-600">{totalEarned}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-xs text-muted-foreground font-medium mb-1">Total Redeemed</p>
          <p className="text-2xl font-bold text-amber-600">{totalRedeemed}</p>
        </div>
      </div>

      {/* How to earn */}
      <h2 className="font-display text-lg font-bold text-foreground mb-3">How to Earn Points</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        {rules.filter(r => r.points_type === "earn").map(r => (
          <div key={r.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Star className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">{r.label}</p>
              <p className="text-xs text-muted-foreground">Earn <span className="font-bold text-green-600">+{r.points}</span> points</p>
            </div>
          </div>
        ))}
      </div>

      {/* Transaction history */}
      <h2 className="font-display text-lg font-bold text-foreground mb-4">Points History</h2>
      {transactions.length === 0 ? (
        <div className="text-center py-12">
          <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-muted-foreground">No points activity yet. Start booking to earn!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map(t => (
            <div key={t.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.points_type === "earn" ? "bg-green-100" : "bg-amber-100"}`}>
                  {t.points_type === "earn" ? <ArrowUp className="w-5 h-5 text-green-600" /> : <ArrowDown className="w-5 h-5 text-amber-600" />}
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">{t.description || t.action_type}</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(t.created_at), "dd MMM yyyy")}</p>
                </div>
              </div>
              <span className={`text-sm font-bold ${t.points_type === "earn" ? "text-green-600" : "text-amber-600"}`}>
                {t.points_type === "earn" ? "+" : "-"}{t.points}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
