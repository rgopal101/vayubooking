import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Gift, Copy, Users } from "lucide-react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { referral_transaction,profile as profile_APi,get_my_earning } from "@/api/Index";
import { ChevronLeft, ChevronRight ,ArrowLeft} from "lucide-react";
export default function MyReferrals() {
  
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [totalReferrals, setTotalReferrals] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
      const [currentBalance, setCurrentBalance] = useState(0);
  const [referalBonus, setReferalBonus] =  useState<number>(0);
  const [refereeNames, setRefereeNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
const navigate=useNavigate()
useEffect(() => {
  if (!user) return;
  const load = async () => {
    try {
      setLoading(true);
const bookingRes = await fetch(get_my_earning, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: user.crm_id,
        page,
        limit: 10,
      }),
    });

    const bookingData = await bookingRes.json();
setCurrentBalance(Number(bookingData.balance || 0));
      const profRes = await fetch(
  `${profile_APi}/by-user/${user.user_id}`,
  {
    cache: "no-store",
  }
);
      const profData = await profRes.json();

      const p = profData.data;
      console.log(p.referral_code)
      setProfile(p);

      if (p) {

        // ✅ Get referral transactions
      const txnRes = await fetch(
   `${referral_transaction}/by-id?referrer_id=${p.user_id}&order=created_at.desc&page=${page}&limit=10&referal_code=${p?.referral_code}`,
  {
    cache: "no-store",
  }
);
        const txnData = await txnRes.json();
        console.log(txnData)
        setReferalBonus(txnData.referral_bonus_earned)
        setTotalPages(txnData.total_pages || 1);
        setTotalReferrals(
          txnData.total_referrals || 0
        );
        const txns = txnData.data || [];
        setTransactions(txns);

        // ✅ Get referee names
        // const refereeIds = txns.map((t: any) => t.referee_id);

        // if (refereeIds.length > 0) {

        //   const refRes = await fetch(
        //     `${profile_APi}?fields=id,name`
        //   );

        //   const refData = await refRes.json();

        //   const refs = refData.data || [];

        //   const filteredRefs = refs.filter((r: any) =>
        //     refereeIds.includes(r.id)
        //   );

        //   const nameMap: Record<string, string> = {};

        //   filteredRefs.forEach((r: any) => {
        //     nameMap[r.id] = r.name;
        //   });

        //   setRefereeNames(nameMap);
        // }
      }

    } catch (err) {
      console.error(err);

    } finally {
      setLoading(false);
    }
  };

  load();

}, [user,page]);

  const copyLink = () => {
    if (profile?.referral_code) {
      navigator.clipboard.writeText(`${window.location.origin}/customer/signup?ref=${profile.referral_code}`);
      toast.success("Referral link copied!");
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
const maxVisiblePages = 5;

const startPage = Math.max(
  1,
  page - Math.floor(maxVisiblePages / 2)
);

let endPage = startPage + maxVisiblePages - 1;

if (endPage > totalPages) {
  endPage = totalPages;
}

const adjustedStartPage = Math.max(
  1,
  endPage - maxVisiblePages + 1
);

const visiblePages = Array.from(
  { length: endPage - adjustedStartPage + 1 },
  (_, i) => adjustedStartPage + i
);
const referalHeading = [
  { key: "name", label: "Name" },
  { key: "mobile", label: "Mobile" },
  { key: "email", label: "Email" },
  { key: "referral_code", label: "Referral code" },
    { key: "referred_by", label: "Referred By" },
  { key: "created_at", label: "Added Date" },
];
  return (
    <div>
      <div className="flex items-center justify-start gap-4 mb-6">
  <button
    onClick={() => navigate(-1)}
    className="w-10 h-10 flex items-center justify-center rounded-full border border-border hover:bg-muted transition-colors"
  >
    <ArrowLeft className="h-5 w-5" />
  </button>

  <h1 className="font-display text-2xl">
    My Referrals
  </h1>

  <div className="h-10 w-10" />
</div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-xs text-muted-foreground font-medium mb-1">Referral Code</p>
          <p className="text-2xl font-mono font-bold text-primary tracking-widest">{profile?.referral_code || "-"}</p>
          <button onClick={copyLink} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
            <Copy className="w-3 h-3" /> Copy Link
          </button>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-xs text-muted-foreground font-medium mb-1">Total Referrals</p>
          <p className="text-2xl font-bold text-foreground">  {totalReferrals}</p>
        </div>
        <div onClick={() => navigate("/customer/dashboard/wallet")} className="bg-card cursor-pointer border border-border rounded-2xl p-5 text-center">
          <p className="text-xs text-muted-foreground font-medium mb-1">Total Earned</p>
          <p className="text-2xl font-bold text-green-600">${currentBalance}
            {/* { (profile as any)?.referral_bonus_earned || 0} */}
          </p>
        </div>
      </div>

      {/* <h2 className="font-display text-lg font-bold text-foreground mb-4">Referral History</h2> */}
      {transactions.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-muted-foreground">No referrals yet. Share your code to earn bonuses!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* {transactions.map((t: any) => (
            <div key={t.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">{t.name || "User"} signed up</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(t.created_at), "dd MMM yyyy")}</p>
                </div>
              </div>
              <span className="text-sm font-bold text-green-600">+₹{t.earned_bonus}</span>
            </div>
          ))} */}
            <div className="bg-card border border-border rounded-3xl shadow-lg overflow-hidden">   
    <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      {referalHeading.map((col) => (
                        
                        <th
                          key={col.key}
                          className={`text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide`}
                    >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
          
                <tbody className="divide-y divide-border">
                  {transactions.length < 0 ? (
            <tr>
              <td
                colSpan={referalHeading.length}
                className="text-center py-6"
              >
              <div className="py-8">
            <p className="text-lg font-medium">
              No Transactions Found
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Your wallet activity will appear here.
            </p>
          </div>
              </td>
            </tr>
          ) : (
            <>
            {transactions.map((row, i) => (
              <tr
                key={row.id || i}
                className="hover:bg-primary/5 transition-colors duration-200"
              >
             {referalHeading.map((col) => {
            let value = row[col.key];
          
          
          
            if (col.key === "created_at") {
              value = (
                <span >
                 {row.created_at.split("T")[0]}
                </span>
              );
            }
          
            return (
              <td
                key={col.key}
                className="px-5 py-4 whitespace-nowrap"
              >
                {value ?? "-"}
              </td>
            );
          })}
              </tr>
            ))}
            </>
          )}
          </tbody>
                </table>
                </div>
                </div>
        </div>
      )}
{totalPages > 1 && (
  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
    <p className="text-sm text-muted-foreground">
      Page {page} of {totalPages}
      <span className="ml-2">
        ({totalReferrals} records)
      </span>
    </p>

    <div className="flex items-center gap-1 flex-wrap">
      {/* Prev */}
      <button
        onClick={() => setPage(page - 1)}
        disabled={page === 1}
        className="flex items-center justify-center w-9 h-9 rounded-lg border border-border hover:bg-muted disabled:opacity-40"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* First Page */}
      {adjustedStartPage > 1 && (
        <>
          <button
            onClick={() => setPage(1)}
            className="px-3 py-1 text-sm rounded-lg border border-border"
          >
            1
          </button>

          {adjustedStartPage > 2 && (
            <span className="px-2 text-muted-foreground">
              ...
            </span>
          )}
        </>
      )}

      {/* Visible Pages */}
      {visiblePages.map((pageNumber) => (
        <button
          key={pageNumber}
          onClick={() => setPage(pageNumber)}
          className={`px-3 py-1 text-sm rounded-lg border ${
            page === pageNumber
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border hover:bg-muted"
          }`}
        >
          {pageNumber}
        </button>
      ))}

      {/* Last Page */}
      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && (
            <span className="px-2 text-muted-foreground">
              ...
            </span>
          )}

          <button
            onClick={() => setPage(totalPages)}
            className="px-3 py-1 text-sm rounded-lg border border-border"
          >
            {totalPages}
          </button>
        </>
      )}

      {/* Next */}
      <button
        onClick={() => setPage(page + 1)}
        disabled={page === totalPages}
        className="flex items-center justify-center w-9 h-9 rounded-lg border border-border hover:bg-muted disabled:opacity-40"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  </div>
)}
    </div>
  );
}
