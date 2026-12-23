import React from 'react'
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { get_my_earning,get_my_account,save_account,save_withdraw ,get_my_withdraw} from "@/api/Index";
import { ChevronLeft, ChevronRight,ArrowLeft } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import Swal from "sweetalert2";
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
const WithDrawlRequest = () => {
  
   const initialWithDrawlForm = {
    amount:"",

};
    const { user } = useAuth();
    const navigate=useNavigate()
    const [withDrawData, setWithDrawData] = useState<Booking[]>([]);
    const [paymentData, setPaymentData] = useState<Booking[]>([]);
    const[accountId,setAccountId]=useState("")
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [activeTab, setActiveTab] = useState("zelle");
    const [mainTab, setMainTab] = useState("payment");
    const [withdrawalForm, setWithdrawalForm] = useState(initialWithDrawlForm);
    const [currentBalance, setCurrentBalance] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [totalBookings, setTotalBookings] = useState(0);  
    
 useEffect(() => {
  // Clear all forms first
  setZelleForm({
    account_name: "",
    email: "",
    phone: "",
  });

  setInteracForm({
    account_name: "",
    email: "",
    phone: "",
  });

  setWireUSAForm({
    account_name: "",
    account_number: "",
    bank_name: "",
    routing_number: "",
  });

  setWireCanadaForm({
    account_name: "",
    transit_number: "",
    institution_number: "",
    account_number: "",
  });

  // Load selected account if exists
  const selectedAccount = paymentData.find(
    (item) => item.payment_type === activeTab
  );

  if (!selectedAccount) {
    setAccountId("");
    return;
  }

  setAccountId(selectedAccount.id);

  switch (activeTab) {
    case "zelle":
      setZelleForm({
        account_name: selectedAccount.account_name || "",
        email: selectedAccount.email || "",
        phone: selectedAccount.phone || "",
      });
      break;

    case "interac":
      setInteracForm({
        account_name: selectedAccount.account_name || "",
        email: selectedAccount.email || "",
        phone: selectedAccount.phone || "",
      });
      break;

    case "wire_usa":
      setWireUSAForm({
        account_name: selectedAccount.account_name || "",
        account_number: selectedAccount.account_number || "",
        bank_name: selectedAccount.bank_name || "",
        routing_number: selectedAccount.routing_number || "",
      });
      break;

    case "wire_canada":
      setWireCanadaForm({
        account_name: selectedAccount.account_name || "",
        transit_number: selectedAccount.transit_number || "",
        institution_number: selectedAccount.institution_number || "",
        account_number: selectedAccount.account_number || "",
      });
      break;
  }
}, [activeTab, paymentData]);
useEffect(() => {
  if (paymentData.length > 0) {
    const savedMethod = paymentData[0].payment_type;

    setActiveTab(savedMethod);
    setAccountId(paymentData[0].id);
  }
}, [paymentData]);

const [zelleForm, setZelleForm] = useState({
  account_name: "",
  email: "",
  phone: "",
});

const [interacForm, setInteracForm] = useState({
  account_name: "",
  email: "",
  phone: "",
});

const [wireUSAForm, setWireUSAForm] = useState({
  account_name: "",
  account_number: "",
  bank_name: "",
  routing_number: "",
});

const [wireCanadaForm, setWireCanadaForm] = useState({
  account_name: "",
  transit_number: "",
  institution_number: "",
  account_number: "",
});

const handleWithdrawalChange = (
  e: React.ChangeEvent<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >
) => {
  setWithdrawalForm({
    ...withdrawalForm,
    [e.target.name]: e.target.value,
  });
};
const handleSubmit = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault();

  let payload: any = {};
  if (mainTab === "withdraw") {

     const withdrawAmount = Number(withdrawalForm.amount);

  if (withdrawAmount <= 0) {
  Swal.fire({
    icon: "warning",
    title: "Invalid Amount",
    text: "Please enter a valid withdrawal amount.",
    confirmButtonText: "OK",
  });
  return;
}

if (withdrawAmount > currentBalance) {
  Swal.fire({
    icon: "error",
    title: "Insufficient Balance",
    html: `
      Withdrawal amount cannot be greater than your available balance.<br/>
      <strong>Current Balance: $${currentBalance.toFixed(2)}</strong>
    `,
    confirmButtonText: "OK",
  });
  return;
}

    payload = {
      client_id: user.crm_id,
      amount: withdrawalForm.amount,
      id_account:accountId,
      remarks:"",
      id_status:'',
      approved_by:"",
      approved_on:"",
      request_date:new Date(),
      payment_date:new Date(),
      added_on:new Date(),
      updated_on:new Date()
      // payment_method: withdrawalForm.payment_method,
      // remarks: withdrawalForm.remarks,
    };
  }
   else if ( activeTab === "zelle") {
     if (
      !zelleForm.account_name.trim() ||
      !zelleForm.email.trim() ||
      !zelleForm.phone.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields Missing",
        text: "Please fill all Zelle fields.",
      });
      return;
    }
    payload = {
      client_id: user.crm_id,
      payment_type: activeTab,
      account_name: zelleForm.account_name,
      email: zelleForm.email,
      phone: zelleForm.phone,
    };
  }
  else if (activeTab === "interac" ) {
      if (
      !interacForm.account_name.trim() ||
      !interacForm.email.trim() ||
      !interacForm.phone.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields Missing",
        text: "Please fill all Interac fields.",
      });
      return;
    }
    payload = {
      client_id: user.crm_id,
      payment_type: activeTab,
      account_name: interacForm.account_name,
      email: interacForm.email,
      phone: interacForm.phone,
    };

  }
  else if (activeTab === "wire_usa") {
     if (
      !wireUSAForm.account_name.trim() ||
      !wireUSAForm.account_number.trim() ||
      !wireUSAForm.bank_name.trim() ||
      !wireUSAForm.routing_number.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields Missing",
        text: "Please fill all Wire USA fields.",
      });
      return;
    }
    payload = {
      client_id: user.crm_id,
      payment_type: activeTab,
      account_name: wireUSAForm.account_name,
      account_number: wireUSAForm.account_number,
      bank_name: wireUSAForm.bank_name,
      routing_number: wireUSAForm.routing_number,
    };
  }
  else if (activeTab === "wire_canada") {
       if (
      !wireCanadaForm.account_name.trim() ||
      !wireCanadaForm.transit_number.trim() ||
      !wireCanadaForm.institution_number.trim() ||
      !wireCanadaForm.account_number.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields Missing",
        text: "Please fill all Wire Canada fields.",
      });
      return;
    }
    payload = {
      client_id: user.crm_id,
      payment_type: activeTab,
      account_name: wireCanadaForm.account_name,
      transit_number: wireCanadaForm.transit_number,
      institution_number: wireCanadaForm.institution_number,
      account_number: wireCanadaForm.account_number,
    };
  }
  console.log("Payload:", payload);
  const apiUrl=mainTab==='withdraw'?save_withdraw:save_account
  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    console.log("Response:", data);

    if (res.ok) {
      if (mainTab === "withdraw") {
        setWithdrawalForm(initialWithDrawlForm);
            fetchWithdrawalHistory();
      } else {
        setAccountId(data.account_id)
         
        // setFormData(initialForm);
         fetchPaymentHistory();
      }
Swal.fire({
  icon: "success",
  title: "Success",
  text: data.message || "Submitted Successfully",
  confirmButtonText: "OK",
});
    } else {
     Swal.fire({
  icon: "error",
  title: "Error",
  text: data.message || "Something went wrong",
  confirmButtonText: "OK",
});
    }
  } catch (error) {
    console.error("Submit Error:", error);
    alert("Server Error");
  }
};
const handleCancel = () => {
  if (mainTab === "withdraw") {
    setWithdrawalForm(initialWithDrawlForm);
    return;
  }

  if (activeTab === "zelle") {
    setZelleForm({
      account_name: "",
      email: "",
      phone: "",
    });
  }

  if (activeTab === "interac") {
    setInteracForm({
      account_name: "",
      email: "",
      phone: "",
    });
  }

  if (activeTab === "wire_usa") {
    setWireUSAForm({
      account_name: "",
      account_number: "",
      bank_name: "",
      routing_number: "",
    });
  }

  if (activeTab === "wire_canada") {
    setWireCanadaForm({
      account_name: "",
      transit_number: "",
      institution_number: "",
      account_number: "",
    });
  }
};
const withDrawHeading = [
    { key: "id", label: "ID" },
  { key: "amount", label: "Amount" },
  { key: "request_date", label: "Request date" },
  { key: "added_on", label: "added_on" },
];

const fetchCurrentBalance  = async () => {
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
    setTotalBookings(bookingData.total_records || 0);
setCurrentBalance(Number(bookingData.balance || 0));
  } catch (error) {
    console.error("Fetch Error:", error);
  } finally {
    setLoading(false);
  }
};
const fetchPaymentHistory = async () => {
  setLoading(true);

  try {
    const res = await fetch(get_my_account, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: user.crm_id,
        // page,
        // limit: 10,
      }),
    });

    const data = await res.json();

    setPaymentData(data.data || []);
    setTotalPages(data.total_pages || 1);
    setTotalBookings(data.total_records || 0);
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};
const fetchWithdrawalHistory = async () => {
  setLoading(true);

  try {
    const res = await fetch(get_my_withdraw, {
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

    const data = await res.json();

    setWithDrawData(data.data || []);
    setTotalPages(data.total_pages || 1);
    setTotalBookings(data.total_records || 0);
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};
    useEffect(() => {
  if (mainTab === "payment") {
    fetchPaymentHistory();
  } else {
    fetchCurrentBalance();
    fetchWithdrawalHistory();
  }
}, [page, mainTab]);

      const maxVisiblePages = 5;
      const startPage = Math.max(1,page - Math.floor(maxVisiblePages / 2));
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
   <div className="flex items-center gap-4 mb-6">
  <button
 onClick={() => navigate(-1)} 
    className="w-10 h-10 flex items-center justify-center rounded-full border border-border hover:bg-muted transition-colors"
  >
    <ArrowLeft className="w-5 h-5" />
  </button>

  <div>
    <h1 className="font-display text-2xl ">
      Wallet & Payment Management
    </h1>
    <p className="text-sm text-muted-foreground">
      Manage payment methods and withdrawal requests
    </p>
  </div>
</div>
<div className="flex gap-2 mb-6">
  <button
    onClick={() => setMainTab("payment")}
    className={`px-4 py-2 rounded-xl ${
      mainTab === "payment"
        ? "bg-primary text-white"
        : "bg-muted"
    }`}
  >
    Payment Method
  </button>

  <button
    onClick={() => {
if (!paymentData?.length) {
  Swal.fire({
    icon: "warning",
    title: "Payment Method Required",
    text: "Please save a payment method first.",
  });
  return;
}
    setMainTab("withdraw");
  }}
    className={`px-4 py-2 rounded-xl ${
      mainTab === "withdraw"
        ? "bg-primary text-white"
        : "bg-muted"
    }`}
  >
    Withdraw Money
  </button>
</div>
      {mainTab === "payment" && (
        <>
       <div className="flex flex-wrap gap-6 mb-6">
  <label className="flex items-center gap-2">
    <input
      type="radio"
      name="payment_method"
      value="zelle"
      checked={activeTab === "zelle"}
onChange={(e) => {
  setActiveTab(e.target.value);

  const account = paymentData.find(
    (item) => item.payment_type === e.target.value
  );

  if (account) {
    setAccountId(account.id);
  }
}}    />
    Zelle
  </label>

  <label className="flex items-center gap-2">
    <input
      type="radio"
      name="payment_method"
      value="interac"
      checked={activeTab === "interac"}
onChange={(e) => {
  setActiveTab(e.target.value);

  const account = paymentData.find(
    (item) => item.payment_type === e.target.value
  );

  if (account) {
    setAccountId(account.id);
  }
}}    />
    Interac
  </label>

  <label className="flex items-center gap-2">
    <input
      type="radio"
      name="payment_method"
      value="wire_usa"
      checked={activeTab === "wire_usa"}
onChange={(e) => {
  setActiveTab(e.target.value);

  const account = paymentData.find(
    (item) => item.payment_type === e.target.value
  );

  if (account) {
    setAccountId(account.id);
  }
}}    />
    Wire USA
  </label>

  <label className="flex items-center gap-2">
    <input
      type="radio"
      name="payment_method"
      value="wire_canada"
      checked={activeTab === "wire_canada"}
onChange={(e) => {
  setActiveTab(e.target.value);

  const account = paymentData.find(
    (item) => item.payment_type === e.target.value
  );

  if (account) {
    setAccountId(account.id);
  }
}}    />
    Wire Canada
  </label>
</div>
   
       {activeTab === "zelle" && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">for zelle</p>
            <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input  value={zelleForm.account_name}  onChange={(e) =>
    setZelleForm({
      ...zelleForm,
      account_name: e.target.value,
    })
  } type="text" placeholder="name" name="account_name" className="form-input text-sm" />
            <input value={zelleForm.email} onChange={(e) =>
    setZelleForm({  ...zelleForm,email: e.target.value,
    }) } type="email" placeholder="email" name="email"   className="form-input text-sm" />
            <input value={zelleForm.phone} onChange={(e) =>
    setZelleForm({ ...zelleForm, phone: e.target.value,}) } 
    type="phone" placeholder="phone" name="phone"   className="form-input text-sm" />
          
            <div className="flex gap-2 justify-end">
            <button type="submit" className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">Save payment Method</button>
            <button type="button" onClick={handleCancel}  className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
          </div>
          </div>
          </form>
        </div>
       )}
 {activeTab === "interac" && (
          <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">for interac</p>
          <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={interacForm.account_name}   onChange={(e) =>
    setInteracForm({
      ...interacForm,
      account_name: e.target.value,
    })
  } type="text" placeholder="name" name="account_name" className="form-input text-sm" />
            <input value={interacForm.email}    onChange={(e) =>
    setInteracForm({
      ...interacForm,
      email: e.target.value,
    })
  } type="email" placeholder="email" name="email"   className="form-input text-sm" />
            <input value={interacForm.phone}  onChange={(e) =>
    setInteracForm({
      ...interacForm,
      phone: e.target.value,
    })
  } type="phone" placeholder="phone" name="phone"   className="form-input text-sm" />
             <div className="flex gap-2 justify-end">
            <button type="submit" className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">Save payment Method</button>
            <button type="button" onClick={handleCancel}  className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
          </div>
          </div>
          </form>
        </div>
 )}
   {activeTab === "wire_usa" && (
          <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">for wire transfer in usa</p>
          <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={wireUSAForm.account_number}   onChange={(e) =>
    setWireUSAForm({
      ...wireUSAForm,
      account_number: e.target.value,
    })
  } type="text" placeholder="Account Number" name="account_number" className="form-input text-sm" />
            <input value={wireUSAForm.bank_name}  onChange={(e) =>
    setWireUSAForm({
      ...wireUSAForm,
      bank_name: e.target.value,
    })
  } type="text" placeholder="Bank Name" name="bank_name"   className="form-input text-sm" />
            <input value={wireUSAForm.account_name}   onChange={(e) =>
    setWireUSAForm({
      ...wireUSAForm,
      account_name: e.target.value,
    })
  } type="text" placeholder="Account Name" name="account_name"   className="form-input text-sm" />
        
            <input value={wireUSAForm.routing_number}   onChange={(e) =>
    setWireUSAForm({
      ...wireUSAForm,
      routing_number: e.target.value,
    })
  } type="text" placeholder="Routing Number" name="routing_number"   className="form-input text-sm" />
           
            
             <div className="flex gap-2 justify-end sm:col-span-2">
            <button type='submit' className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">Save payment Method</button>
            <button type="button" onClick={handleCancel}   className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
          </div>
        </div>
        </form>
          </div>
   )}
    {activeTab === "wire_canada" && (
          <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">for wire transfer in canada</p>
                    <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={wireCanadaForm.account_name}  onChange={(e) =>
    setWireCanadaForm({
      ...wireCanadaForm,
      account_name: e.target.value,
    })
  } type="text" placeholder="Account Name" name="account_name" className="form-input text-sm" />
            <input value={wireCanadaForm.transit_number}  onChange={(e) =>
    setWireCanadaForm({
      ...wireCanadaForm,
      transit_number: e.target.value,
    })
  } type="text" placeholder="Transit Number" name="transit_number"   className="form-input text-sm" />
            <input value={wireCanadaForm.institution_number}  onChange={(e) =>
    setWireCanadaForm({
      ...wireCanadaForm,
      institution_number: e.target.value,
    })
  } type="text" placeholder="Institution Number" name="institution_number"   className="form-input text-sm" />
            <input value={wireCanadaForm.account_number}  onChange={(e) =>
    setWireCanadaForm({
      ...wireCanadaForm,
      account_number: e.target.value,
    })
  } type="text" placeholder="Account Number:" name="account_number"   className="form-input text-sm" />
           
             <div className="flex gap-2  justify-end sm:col-span-2">
            <button type="submit" className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">Save payment Method</button>
            <button type="button" onClick={handleCancel}  className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
          </div>
        </div>
        </form>
        </div>
    )}
     {/* {paymentData.length > 0 && (
   <div>
    <h1 className="font-display text-2xl font-bold text-foreground py-3">
  Payment Method
</h1>

<div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
  <div className="overflow-x-auto">
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-border bg-muted/40">
          {paymentColumns.map((col) => (
            <th
              key={col.key}
              className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              {col.label}
            </th>
          ))}
        </tr>
      </thead>

      <tbody className="divide-y divide-border">
        {filteredPaymentData.length > 0 ? (
          filteredPaymentData.map((row, index) => (
            <tr
              key={row.id || index}
              className="hover:bg-muted/30 transition-colors"
            >
              {paymentColumns.map((col) => (
                <td
                  key={col.key}
                  className="px-5 py-4 whitespace-nowrap"
                >
                  {row[col.key] !== null &&
                  row[col.key] !== undefined &&
                  row[col.key] !== ""
                    ? row[col.key]
                    : "-"}
                </td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td
              colSpan={paymentColumns.length}
              className="text-center py-6 text-muted-foreground"
            >
              No {activeTab.replace("_", " ").toUpperCase()} records found
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</div>
   </div>
     )} */}
  </>
   )}

{mainTab==='withdraw' &&(
  <>
     <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">WithDraw Money</p>
            <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input  value={withdrawalForm.amount}
  onChange={handleWithdrawalChange}   type="text" placeholder="Amount" name="amount" className="form-input text-sm" />   
            <div className="flex gap-2 justify-end">
            <button type="submit" className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">Withdraw Money</button>
            <button type="button" onClick={handleCancel}  className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
          </div>
          </div>
          </form>
        </div> 
        {withDrawData.length>0 &&
       
        <div>
        <h1 className="font-display text-2xl font-bold text-foreground py-3">Withdrawl History</h1>

         <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">   

    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            {withDrawHeading.map((col) => (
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
  {withDrawData.map((row, i) => (
    <tr
      key={row.id || i}
      className="hover:bg-muted/30 transition-colors"
    >
      {withDrawHeading.map((col) => {
        let value = row[col.key];
        return (
          <td
            key={col.key}
            className="px-5 py-4"
          >
            {value ?? "-"}
          </td>
        );
      })}
    </tr>
  ))}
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
   }
  </>
)}

  </div>
    </>
  )
}

export default WithDrawlRequest
