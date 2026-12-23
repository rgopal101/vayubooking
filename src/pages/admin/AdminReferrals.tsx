import { useEffect, useState } from "react";
import { Gift, Settings } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import { referral_transaction,referral_settings,profile } from "@/api/Index";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminReferrals() {
    const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
 const [total_referrals, setTotal_referrals] = useState(0);
const [total_bonus, setTotal_bonus] = useState(0);
  const [profiles, setProfiles] = useState<Record<string, string>>({});
  // const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [formSettings, setFormSettings] = useState({ referral_enabled: "true", referrer_bonus: "100", referee_bonus: "50" });

const fetchData = async () => {
   if (!user) return;
  setLoading(true);

  try {

    // ✅ Transactions
    const txnRes = await fetch(
        `${referral_transaction}/by-id?referrer_id=${user.user_id}&order=created_at.desc&page=${page}&limit=10`,

    );

    const txns = await txnRes.json();

    setTransactions(txns.data || []);
    setTotalPages(txns.total_pages || 1);
    setTotal_bonus(
      txns.overall_total_bonus
    );

    setTotal_referrals(
      txns.overall_total_referrals
    );

    // ✅ Profiles
    const profRes = await fetch(
      `${profile}?field=id,name`
    );

    const profs = await profRes.json();

    const map = {};

    (profs.data || []).forEach((p) => {
      map[p.id] = p.name;
    });

    setProfiles(map);

    // ✅ Referral Settings
    const setRes = await fetch(
      `${referral_transaction}/detail`, {
    cache: "no-store",
  }
    );

    const sets = await setRes.json();

    const sMap = sets.data || {};

    setFormSettings({
      referral_enabled:
        sMap.referral_enabled || "true",

      referrer_bonus:
        sMap.referrer_bonus || "100",

      referee_bonus:
        sMap.referee_bonus || "50",
    });

  } catch (err) {

    console.error(err);

    toast.error("Failed to load data");

  } finally {

    setLoading(false);

  }
};

  useEffect(() => { fetchData(); }, [page]);

const saveSettings = async () => {
   try {
    for (const [key, value] of Object.entries(formSettings)) {

      const res = await fetch(`${referral_transaction}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          key,
          value,
        }),
      });

      if (!res.ok) {
        throw new Error(`Failed to update ${key}`);
      }
    }

    toast.success("Referral settings saved!");

    setShowSettings(false);

    fetchData();

  } catch (err) {
    console.error(err);
    toast.error("Failed to save settings");
  }
};

  const totalEarnings = transactions.reduce((sum: number, t: any) => sum + (t.referrer_bonus || 0) + (t.referee_bonus || 0), 0);

  // const columns: Column<any>[] = [
  //   { key: "referrer", label: "Referrer", render: t => <span className="font-medium text-foreground">{profiles[t.name] || "-"}</span>, searchable: t => profiles[t.referrer_id] || "" },
  //   { key: "referee", label: "Referred User", render: t => <span className="text-foreground">{profiles[t.referred_by] || "-"}</span> },
  //   { key: "referrer_bonus", label: "Referrer Bonus", render: t => <span className="text-green-600 font-semibold">₹{t.referrer_bonus}</span> },
  //   { key: "referee_bonus", label: "Referee Bonus", render: t => <span className="text-blue-600 font-semibold">₹{t.referee_bonus}</span> },
  //   { key: "status", label: "Status", render: t => <span className="text-xs bg-green-100 text-green-700 rounded-full px-2 py-1 capitalize">{t.status}</span> },
  //   { key: "date", label: "Date", hidden: "md", render: t => <span className="text-xs text-muted-foreground">{format(new Date(t.created_at), "dd MMM yy")}</span> },
  // ];
  const columns: Column<any>[] = [

  {
    key: "referrer",
    label: "Referrer",
    render: (t) => (
      <span className="font-medium text-foreground">
        {t.name || "-"}
      </span>
    ),
  },

{
  key: "referee",
  label: "Referred User",

  render: (t) => (
    <span className="text-foreground whitespace-pre-line">
      {t.referred_users?.length > 0
        ? t.referred_users
            .map((item: any) => item.name)
            .join(",")
        : "-"}
    </span>
  ),
},
  {
    key: "referrer_bonus",
    label: "Referrer Bonus",
    render: (t) => (
      <span className="text-green-600 font-semibold">
        ₹{t.referral_bonus_earned || 0}
      </span>
    ),
  },
   {
    key: "total_referee_bonus",
    label: "Referee Bonus",
    render: (t) => (
      <span className="text-green-600 font-semibold">
        ₹{t.total_referee_bonus || 0}
      </span>
    ),
  },

  {
    key: "total_referrals",
    label: "Total Referrals",
    render: (t) => (
      <span className="font-semibold">
        {t.total_referrals || 0}
      </span>
    ),
  },

  {
    key: "date",
    label: "Date",
    hidden: "md",
    render: (t) => (
      <span className="text-xs text-muted-foreground">
        {format(
          new Date(t.created_at),
          "dd MMM yy"
        )}
      </span>
    ),
  },
];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Referrals</h1>
          <p className="text-sm text-muted-foreground mt-1">{total_referrals} referrals · ₹{total_bonus} total bonuses</p>
        </div>
        <button onClick={() => setShowSettings(!showSettings)} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">
          <Settings className="w-4 h-4" /> Settings
        </button>
      </div>

      {showSettings && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">Referral Settings</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">System</label>
              <select value={formSettings.referral_enabled} onChange={e => setFormSettings({ ...formSettings, referral_enabled: e.target.value })} className="form-input text-sm">
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Referrer Bonus (₹)</label>
              <input type="number" value={formSettings.referrer_bonus} onChange={e => setFormSettings({ ...formSettings, referrer_bonus: e.target.value })} className="form-input text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Referee Bonus (₹)</label>
              <input type="number" value={formSettings.referee_bonus} onChange={e => setFormSettings({ ...formSettings, referee_bonus: e.target.value })} className="form-input text-sm" />
            </div>
          </div>
          <button onClick={saveSettings} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">Save Settings</button>
        </div>
      )}

<AdminDataTable
  data={transactions}
  columns={columns}
  loading={loading}
  pagination={{
    currentPage: page,
    totalPages,
    limit: 10,
    total: total_referrals,
  }}
  onPageChange={setPage}
  emptyIcon={
    <Gift className="w-12 h-12 mx-auto opacity-30" />
  }
  emptyText="No referrals yet"
  searchPlaceholder="Search referrals…"
/>
    </div>
  );
}
