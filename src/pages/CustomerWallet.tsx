import React from 'react'
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { get_my_earning } from "@/api/Index";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ArrowLeft, Wallet } from "lucide-react";
import { useNavigate } from 'react-router-dom';
type Booking = {
  id: string;
  client_id: string;
  docket_id: string;
  earning_date: string;
  amount: string | null;
  added_on: string;
  earning_type_name: string;
  full_name: string | null;
  [key: string]: any;
};
const CustomerWallet = () => {
  const navigate = useNavigate();
    const { user } = useAuth();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [currentBalance, setCurrentBalance] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [totalBookings, setTotalBookings] = useState(0);     
const bookingHeading = [
  { key: "earning_date", label: "Date" },
  { key: "earning_type_name", label: "Earning Type" },
  { key: "debit", label: "Debit" },
  { key: "credit", label: "Credit" },
    { key: "balance", label: "Balance" },
  { key: "remarks", label: "Remarks" },
  { key: "added_on", label: "Added On" },
];
const fetchData = async () => {
  setLoading(true);

  try {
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

    setTotalPages(bookingData.total_pages || 1);
    setBookings(bookingData.data || []);
    setTotalBookings(bookingData.total_records || 0);
setCurrentBalance(Number(bookingData.balance || 0));
  } catch (error) {
    console.error("Fetch Error:", error);
  } finally {
    setLoading(false);
  }
};
      useEffect(() => { fetchData(); }, [page]);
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

let runningBalance = currentBalance;

const bookingsWithBalance = bookings.map((row) => {
  const balanceForRow = runningBalance;

  if (row.earning_type_name?.toLowerCase() === "debit") {
    runningBalance += Number(row.amount || 0);
  } else if (row.earning_type_name?.toLowerCase() === "credit") {
    runningBalance -= Number(row.amount || 0);
  }

  return {
    ...row,
    balance: balanceForRow.toFixed(2),
  };
});
 if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return (
    <>
    <div >
<div className="mb-4">
  <div className="flex items-center justify-between mb-6">
  <div className="flex items-center gap-4">
    <button
      onClick={() => navigate(-1)}
      className="w-10 h-10 flex items-center justify-center rounded-full border border-border hover:bg-muted transition-colors"
    >
      <ArrowLeft className="w-5 h-5" />
    </button>

    <div>
      <h1 className="font-display text-2xl ">
        Wallet Transactions
      </h1>
      <p className="text-sm text-muted-foreground">
        View all credits, debits and account balance history.
      </p>
    </div>
  </div>

  <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 px-5 py-3 rounded-2xl">
    <Wallet className="w-5 h-5 text-primary" />
    <div>
      <p className="text-xs text-muted-foreground">
        Current Balance
      </p>
      <p className="text-xl font-bold text-primary">
        ${currentBalance.toFixed(2)}
      </p>
    </div>
  </div>
</div>
</div>
      <div className="bg-card border border-border rounded-3xl shadow-lg overflow-hidden">   
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            {bookingHeading.map((col) => (
              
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
        {bookingsWithBalance.length === 0  ? (
  <tr>
    <td
      colSpan={bookingHeading.length}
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
  {bookingsWithBalance.map((row, i) => (
    <tr
      key={row.id || i}
      className="hover:bg-primary/5 transition-colors duration-200"
    >
   {bookingHeading.map((col) => {
  let value = row[col.key];

  if (col.key === "debit") {
    value =
      row.earning_type_name?.toLowerCase() === "debit" ? (
        <span className="text-red-600 font-semibold">
          -${row.amount}
        </span>
      ) : (
        "-"
      );
  }

  if (col.key === "credit") {
    value =
      row.earning_type_name?.toLowerCase() === "credit" ? (
        <span className="text-green-600 font-semibold">
          +${row.amount}
        </span>
      ) : (
        "-"
      );
  }

  if (col.key === "balance") {
    value = (
      <span className="font-semibold text-primary">
        ${row.balance}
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
      {totalPages > 1 && (
  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t">
    <p className="text-sm text-muted-foreground">
      Page {page} of {totalPages}
      <span className="ml-2">
        ({totalBookings} records)
      </span>
    </p>

    <div className="flex items-center gap-1 flex-wrap">
      <button
        onClick={() => setPage(page - 1)}
        disabled={page === 1}
        className="flex items-center justify-center w-9 h-9 rounded-lg border border-border hover:bg-muted disabled:opacity-40"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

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
  </div>
  </div>
    </>
  )
}

export default CustomerWallet
