import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Ticket, Download, Filter,ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import jsPDF from "jspdf";
import { booking } from "@/api/Index";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "@/hooks/useSettings";
import autoTable from "jspdf-autotable";
type Booking = {
  id: string; booking_id: string; travel_type_name: string; added_on: string;
  travel_date: string | null; origin: string | null; destination: string | null;
  passengers: Passenger[]; amount: number; sale_cur_name: string; tkt_status_name: string;
  payment_status: string; details: any; notes: string | null;id_title_name:string;first_name:string;last_name:string;
  email:string;phone1:string;departure_date:string;email1:string;return_date:string;id_source_name:string;psale_cur_name:string;
  follow_up_date:String;sale_pnr:sale[],adults:string,children:string;psale_pnr:string;infants:string
};
type Passenger = {
  id: string;
  docket_id: string;
  first_name: string;
  last_name: string;
  age: string;
  type: string;
  nationality: string;
  visa_status: string;
};
type sale={
  adult:	string;
child	:string;
infant:string;
pnr_topline:string
}

const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  confirmed: "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
};

export default function MyBookings() {
   const { settings } = useSettings();
      const site_logo = settings?.site_logo ;
      const company_phone = settings?.contact_phone ;

  const navigate=useNavigate()
  const { user,token } = useAuth();
  const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [totalBookings, setTotalBookings] = useState(0);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
const loadImage = async(src: string) =>
  new Promise<HTMLImageElement>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.src = src;
  });


useEffect(() => {
  if (!user) return;

  const load = async () => {
    setLoading(true);
    try {

      let url = booking;

      if (statusFilter !== "all") {
        url += `?tkt_status=${statusFilter}`;
      }

    const res = await fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    // Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    client_id: user.crm_id,
    page,
    limit: 5,
    // status:
    //   statusFilter !== "all"
    //     ? statusFilter
    //     : undefined,
  }),
});

      const data = await res.json();
console.log(data);

      if (res.ok) {
        setBookings(data.data || []);
         setTotalPages(data.total_pages || 1);
  setTotalBookings(data.total_records || 0);
      }

    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  load();
}, [user, statusFilter, page]);
const loadLogo =async (url: string) => {
  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0);

      resolve(canvas.toDataURL("image/png"));
    };

    img.onerror = reject;

    img.src = url;
  });
};

const downloadInvoice = async(b: Booking) => {
  const doc = new jsPDF();
  // ===== Header =====
  doc.setFillColor(45, 111, 183);
doc.rect(0, 0, 210, 42, "F");
doc.setFillColor(255, 255, 255);
doc.roundedRect(10, 6, 46, 16, 3, 3, "F");
let logo = await loadLogo(site_logo.replace("http://", "https://"));
if (logo) {
  doc.addImage(logo, "PNG", 13, 8, 40, 12);
}
 // Website
doc.setFont("helvetica", "normal");
doc.setFontSize(8);
doc.setTextColor(255);
doc.text(" Vayubooking ", 10, 28);
doc.text("Web:- www.vayubooking.com", 10, 32);
doc.text(`Phone:- ${company_phone}`, 10, 36);
doc.text(`Email:- ${settings.notification_emails_signature}` || "info@vayubooking.com", 10,40);

// Invoice title
doc.setFont("helvetica", "bold");
doc.setFontSize(16);
doc.text("INVOICE", 155, 16);

doc.setFont("helvetica", "normal");
doc.setFontSize(9);
doc.text(`Invoice # INV-${b.id}`, 155, 24);
doc.text(`Status:- ${b.tkt_status_name}`, 155, 28);

  // Reset text color
  doc.setTextColor(0);

 const contactY = 48;

const nameLines =(b.first_name) || (b.last_name) ||(b.id_title_name) ?doc.splitTextToSize(
  `Name : ${b.id_title_name || ""} ${b.first_name || ""} ${b.last_name || ""}`,
  75
):[];

const emailLines =b.email1? doc.splitTextToSize(
  `Email : ${b.email1 || "-"}`,
  75
):[];

const phoneLines = b.phone1
  ? doc.splitTextToSize(`Phone : ${b.phone1}`, 75)
  : [];
  
// Height of each row
const contactRow1Height =
  Math.max(nameLines.length, emailLines.length) > 0
    ? Math.max(nameLines.length, emailLines.length) * 6
    : 0;
    const contactRow2Height =
  phoneLines.length > 0
    ? phoneLines.length * 6
    : 0;
// Total box height
const contactHeight = 7 + contactRow1Height +  (contactRow2Height ? contactRow2Height + 2 : 0) + 7;

// Draw box
doc.setFillColor(240, 248, 255);
doc.roundedRect(15, contactY, 180, contactHeight, 2, 2, "FD");

// Heading
doc.setFont("helvetica", "bold");
doc.setFontSize(10);
doc.text("Contact Information", 20, contactY + 8);

// Content
doc.setFont("helvetica", "normal");
doc.setFontSize(8);

const contactRow1Y  = contactY + 13;

if(nameLines.length){
    doc.text(nameLines, 20, contactRow1Y)
  };
  if(emailLines.length){
doc.text(emailLines, 110, contactRow1Y);
  }

const contactRow2Y   = contactRow1Y + contactRow1Height  + 1;

if(phoneLines.length>0){
doc.text(phoneLines, 20, contactRow2Y);

}

  // ===== Journey =====
const journeyY = contactY + contactHeight + 4; // or any dynamic Y

const originLines = doc.splitTextToSize(
  `Origin : ${b.origin || "-"}`,
  75
);

const destinationLines = doc.splitTextToSize(
  `Destination : ${b.destination || "-"}`,
  75
);

const departureLines = doc.splitTextToSize(
  `Departure : ${
    b.departure_date
      ? format(new Date(b.departure_date), "dd MMM yyyy")
      : "-"
  }`,
  75
);
const returnText =
  b.return_date && b.return_date !== "0000-00-00"
    ? `Return : ${format(new Date(b.return_date), "dd MMM yyyy")}`
    : "";

const returnLines = returnText
  ? doc.splitTextToSize(returnText, 75)
  : [];


// Calculate row heights
const journeyRow1Height  = Math.max(originLines.length, destinationLines.length) * 4;
const journeyRow2Height = returnLines.length
  ? Math.max(departureLines.length, returnLines.length) * 4
  : departureLines.length * 4;
// Total card height
const journeyHeight = 7 + journeyRow1Height + journeyRow2Height+7;

// Draw Card
doc.setFillColor(248, 248, 248);
doc.roundedRect(15, journeyY, 180, journeyHeight, 2, 2, "FD");

// Heading
doc.setFont("helvetica", "bold");
doc.setFontSize(10);
doc.text("Journey Details", 20, journeyY + 8);

// Content
doc.setFont("helvetica", "normal");
doc.setFontSize(8);

const journeyRow1Y  = journeyY + 13;

doc.text(originLines, 20, journeyRow1Y);
doc.text(destinationLines, 110, journeyRow1Y);

const journeyRow2Y  = journeyRow1Y + journeyRow1Height  + 1;

doc.text(departureLines, 20, journeyRow2Y);
if (returnLines.length > 0) {
  doc.text(returnLines, 110, journeyRow2Y);
}
// Next section starts here
const bookingStartY = journeyY + journeyHeight + 4;

// Content lines
const bookingIdLines = doc.splitTextToSize(`Booking ID : ${b.id}`, 75);
const currencyLines = doc.splitTextToSize(`Currency : ${b.psale_cur_name || "-"}`, 75);

const statusLines = doc.splitTextToSize(`Status : ${b.tkt_status_name}`, 75);
const bookingDateLines = doc.splitTextToSize(
  `Booking Date : ${format(new Date(b.added_on), "dd MMM yyyy")}`,
  75
);

// Calculate row heights
const row1Height = Math.max(bookingIdLines.length, currencyLines.length) * 4;
const row2Height = Math.max(statusLines.length, bookingDateLines.length) * 4;

// Dynamic card height
const bookingHeight = 7 + row1Height + row2Height+7;

// Draw card
doc.setFillColor(248, 248, 248);
doc.roundedRect(15, bookingStartY, 180, bookingHeight, 2, 2, "FD");

// Heading
doc.setFont("helvetica", "bold");
doc.setFontSize(10);
doc.text("Booking Details", 20, bookingStartY + 8);

// Content
doc.setFont("helvetica", "normal");
doc.setFontSize(8);

const row1Y = bookingStartY + 13;

doc.text(bookingIdLines, 20, row1Y);
doc.text(currencyLines, 110, row1Y);

const row2Y = row1Y + row1Height + 2;

doc.text(statusLines, 20, row2Y);
doc.text(bookingDateLines, 110, row2Y);
// =========================
// PASSENGER INFORMATION
// =========================
const passengerStartY = bookingStartY + bookingHeight + 10;
if(b?.passengers?.length >0){

doc.setFont("helvetica", "bold");
doc.setFontSize(10);
doc.text("Passenger Information", 15, passengerStartY);

autoTable(doc, {
  startY: passengerStartY+5,
  theme: "grid",
    pageBreak: "auto",
  rowPageBreak: "avoid",
  tableWidth: "auto",
  head: [["Sr.", "First Name", "Last Name", "Age"]],
  body:
    b.passengers?.map((p: any, index: number) => [
      index + 1,
      p.first_name || "-",
      p.last_name || "-",
      p.age || "-"
    ]) || [],
  styles: {
     fontSize: 7,          // Smaller text
    cellPadding: 1.5,     // Less padding
    minCellHeight: 5,
    halign: "center",
    valign: "middle",
     lineWidth: 0.2,
  },
  headStyles: {
    fillColor: [45, 111, 183],
    textColor: 255,
    fontStyle: "bold",
  },
   columnStyles: {
    0: { cellWidth: 18 },
    1: { cellWidth: "auto" },
    2: { cellWidth: "auto" },
    3: { cellWidth: 18 },
  },
});
}


// AFTER autoTable
// let tableEndY = (doc as any).lastAutoTable.finalY;
let currentY =(doc as any).lastAutoTable?.finalY? (doc as any).lastAutoTable.finalY + 10: passengerStartY;
const pnrData = [
  ...(b.sale_pnr || []),
  ...(b.psale_pnr || []),
];
const pageHeight = doc.internal.pageSize.getHeight();
if (pnrData.length > 0) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Sale PNR Information", 15, currentY);

  autoTable(doc, {
    startY: currentY + 5,
     pageBreak: "auto",
  rowPageBreak: "avoid",
    theme: "grid",
    head: [[
      "PNR",
      "Adult",
      "Child",
      "Infant",
      "Amount"
    ]],
    body: pnrData?.map((p: any) => [
      p.pnr || "-",
      p.adult || "0",
      p.child || "0",
      p.infant || "0",
  `${b.sale_cur_name || b.sale_cur_name} ${Number(p.pnr_topline).toFixed(2)}`    ]),
    styles: {
      fontSize: 7,
  cellPadding: 1.5,
  minCellHeight: 5,
      halign: "center",
    },
    headStyles: {
      fillColor: [45, 111, 183],
      textColor: 255,
      fontStyle: "bold",
    },
    

  didParseCell: (data) => {
    // Make Amount column bold
     if (data.section === "body" && data.column.index === 4) {
    data.cell.styles.fontStyle = "bold";
    data.cell.styles.fontSize = 8.5;
    data.cell.styles.textColor = [0, 0, 0];
  }
  },
  });

  currentY = (doc as any).lastAutoTable.finalY + 12;
}
const footerHeight = 55; // Total height occupied by footer

// Keep footer at bottom if content is short
let footerY = Math.max(currentY + 15, pageHeight - footerHeight);

// If content reaches the bottom, move footer to a new page
if (footerY + footerHeight > pageHeight) {
  doc.addPage();
  footerY = pageHeight - footerHeight;
}
 // =========================
// FOOTER
// =========================

const pageWidth = doc.internal.pageSize.getWidth();

// Top divider
doc.setDrawColor(210);
doc.line(15, footerY - 8, 195, footerY - 8);

// Thank You (Centered)
doc.setTextColor(45, 111, 183);
doc.setFont("helvetica", "bold");
doc.setFontSize(10);
doc.text("Thank You for Choosing Vayubooking!", pageWidth / 2, footerY, {
  align: "center",
});

// Subtitle
doc.setFont("helvetica", "normal");
doc.setFontSize(8);
doc.setTextColor(120);
doc.text(
  "We appreciate your trust and wish you a pleasant journey.",
  pageWidth / 2,
  footerY + 6,
  { align: "center" }
);

// Bottom divider
doc.setDrawColor(230);
doc.line(15, footerY + 12, 195, footerY + 12);

// ===== Logo =====
try {
  const footerLogo = await loadLogo(site_logo.replace("http://", "https://"));
  if (footerLogo) {
  doc.addImage(footerLogo, "PNG", 15, footerY + 16, 28, 9);
  }
} catch {}

// ===== Company Details =====
doc.setFontSize(8);
doc.setTextColor(80);

doc.text("Vayubooking Travel & Tourism", 50, footerY + 19);
doc.text(`Phone: ${company_phone}`, 50, footerY + 24);
doc.text(settings.canonical_base_url, 50, footerY + 29);

// ===== Right Side =====
doc.setFont("helvetica", "bold");
doc.setTextColor(45, 111, 183);
doc.text("Need Help?", 155, footerY + 19);

doc.setFont("helvetica", "normal");
doc.setTextColor(80);
doc.text(settings.notification_emails_signature || "info@vayubooking.com", 155, footerY + 24);

// Copyright
doc.setFontSize(7);
doc.setTextColor(140);
doc.text(
  "This is a computer-generated invoice and does not require a signature.",
  pageWidth / 2,
   footerY + 38,
  { align: "center" }
);
  doc.save(`Invoice_${b.id}.pdf`);
};
 const cancelBooking = async (b: Booking) => {
  if (!confirm("Are you sure you want to cancel this booking?")) return;

  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`/api/bookings/${b.id}/cancel`, {
      method: "PUT", // or PATCH (depends on your backend)
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ important if protected API
      },
      body: JSON.stringify({
        status: "cancelled",
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Failed to cancel booking");
      return;
    }

    // ✅ Update UI instantly
    setBookings(prev =>
      prev.map(bk =>
        bk.id === b.id ? { ...bk, status: "cancelled" } : bk
      )
    );

  } catch (err) {
    alert("Something went wrong");
  }
};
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
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
         <div className="flex items-center gap-4 mb-6">
          <button
          onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-full border border-border hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        <h1 className="font-display text-2xl ">My Bookings</h1>
        </div>
        <div className="flex items-center gap-2">
       
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select value={statusFilter}   onChange={(e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  }} className="form-input text-sm py-1.5 w-auto">
            <option value="all">All</option>
            <option value="36">Follow Up</option>
            <option value="33">Sold</option>
            <option value="34">Hold</option>
            <option value="35">Lost</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20">
          <Ticket className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium text-muted-foreground">No bookings yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => (
            <div key={b.id} className="bg-card border border-border rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs text-muted-foreground">#{b.id}</p>
                  <p className="font-display font-bold text-foreground capitalize">{b.travel_type_name} Booking</p>
                </div>
                <span className={`inline-flex text-xs font-semibold border rounded-full px-3 py-1 capitalize ${statusColors[b.tkt_status_name] || "bg-muted text-muted-foreground"}`}>{b.tkt_status_name}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm mb-4">
                <div><p className="text-xs text-muted-foreground">Date</p><p className="font-medium text-foreground">{format(new Date(b.added_on), "dd MMM yyyy")}</p></div>
                <div><p className="text-xs text-muted-foreground">Route</p><p className="font-medium text-foreground"> {(b.origin?.split(" - ")[0] || "-")} → {(b.destination?.split(" - ")[0] || "-")}</p></div>
<div>
  <p className="text-xs text-muted-foreground">Currency</p>
  <p className="font-medium text-foreground">
    {b.sale_cur_name === null ? "-" : b.sale_cur_name}
  </p>
</div>              </div>
              <div className="flex items-center gap-2">
                {b.tkt_status_name==='Sold' &&
                <button onClick={() => downloadInvoice(b)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors">
                  <Download className="w-3 h-3" /> Invoice
                </button>
}
                {b.tkt_status_name === "pending" && (
                  <button onClick={() => cancelBooking(b)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
          {totalPages > 1 && (
  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6">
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
      )}
    </div>
  );
}
