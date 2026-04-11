import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Star, Settings, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import Swal from "sweetalert2";

export default function AdminLoyalty() {
  const [rules, setRules] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [newRule, setNewRule] = useState({ action_type: "", label: "", points: 10, points_type: "earn", min_amount: 0 });

  const fetchData = async () => {
    setLoading(true);
    const [{ data: r }, { data: t }, { data: p }] = await Promise.all([
      supabase.from("loyalty_rules").select("*").order("created_at", { ascending: true }),
      supabase.from("loyalty_transactions").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("profiles").select("id, name"),
    ]);
    setRules(r || []);
    setTransactions(t || []);
    const map: Record<string, string> = {};
    (p || []).forEach((pr: any) => { map[pr.id] = pr.name; });
    setProfiles(map);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const toggleRule = async (id: string, is_active: boolean) => {
    await supabase.from("loyalty_rules").update({ is_active: !is_active } as any).eq("id", id);
    toast.success("Rule updated");
    fetchData();
  };

  const deleteRule = async (id: string) => {
    const result = await Swal.fire({ title: "Delete rule?", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(var(--destructive))" });
    if (!result.isConfirmed) return;
    await supabase.from("loyalty_rules").delete().eq("id", id);
    toast.success("Rule deleted");
    fetchData();
  };

  const addRule = async () => {
    if (!newRule.action_type || !newRule.label) return toast.error("Fill all fields");
    await supabase.from("loyalty_rules").insert(newRule as any);
    toast.success("Rule added");
    setNewRule({ action_type: "", label: "", points: 10, points_type: "earn", min_amount: 0 });
    fetchData();
  };

  const totalPoints = transactions.reduce((s, t) => s + (t.points_type === "earn" ? t.points : -t.points), 0);

  const columns: Column<any>[] = [
    { key: "user", label: "User", render: t => <span className="font-medium text-foreground">{profiles[t.profile_id] || "-"}</span>, searchable: t => profiles[t.profile_id] || "" },
    { key: "action", label: "Action", render: t => <span className="text-foreground">{t.description || t.action_type}</span> },
    { key: "type", label: "Type", render: t => <span className={`text-xs rounded-full px-2 py-1 font-semibold ${t.points_type === "earn" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{t.points_type}</span> },
    { key: "points", label: "Points", render: t => <span className={`font-semibold ${t.points_type === "earn" ? "text-green-600" : "text-amber-600"}`}>{t.points_type === "earn" ? "+" : "-"}{t.points}</span> },
    { key: "balance", label: "Balance After", render: t => <span className="text-foreground">{t.balance_after}</span> },
    { key: "date", label: "Date", hidden: "md", render: t => <span className="text-xs text-muted-foreground">{format(new Date(t.created_at), "dd MMM yy")}</span> },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Loyalty Points</h1>
          <p className="text-sm text-muted-foreground mt-1">{transactions.length} transactions · {totalPoints} net points issued</p>
        </div>
        <button onClick={() => setShowRules(!showRules)} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">
          <Settings className="w-4 h-4" /> Rules
        </button>
      </div>

      {showRules && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">Loyalty Rules</p>

          <div className="space-y-2">
            {rules.map(r => (
              <div key={r.id} className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-3">
                <div>
                  <span className="font-medium text-sm text-foreground">{r.label}</span>
                  <span className="text-xs text-muted-foreground ml-2">({r.action_type})</span>
                  <span className={`ml-2 text-xs font-bold ${r.points_type === "earn" ? "text-green-600" : "text-amber-600"}`}>{r.points_type === "earn" ? "+" : "-"}{r.points} pts</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleRule(r.id, r.is_active)} className={`text-xs px-3 py-1 rounded-full font-medium ${r.is_active ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                    {r.is_active ? "Active" : "Inactive"}
                  </button>
                  <button onClick={() => deleteRule(r.id)} className="p-1 text-destructive hover:bg-destructive/10 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-xs font-semibold text-muted-foreground mb-2">Add New Rule</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <input placeholder="Action type" value={newRule.action_type} onChange={e => setNewRule({ ...newRule, action_type: e.target.value })} className="form-input text-sm" />
              <input placeholder="Label" value={newRule.label} onChange={e => setNewRule({ ...newRule, label: e.target.value })} className="form-input text-sm" />
              <input type="number" placeholder="Points" value={newRule.points} onChange={e => setNewRule({ ...newRule, points: +e.target.value })} className="form-input text-sm" />
              <select value={newRule.points_type} onChange={e => setNewRule({ ...newRule, points_type: e.target.value })} className="form-input text-sm">
                <option value="earn">Earn</option>
                <option value="redeem">Redeem</option>
              </select>
              <button onClick={addRule} className="flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </div>
        </div>
      )}

      <AdminDataTable data={transactions} columns={columns} loading={loading} emptyIcon={<Star className="w-12 h-12 mx-auto opacity-30" />} emptyText="No loyalty transactions yet" searchPlaceholder="Search transactions…" />
    </div>
  );
}
