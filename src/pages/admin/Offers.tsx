import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Gift, ExternalLink, Pencil } from "lucide-react";
import Swal from "sweetalert2";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import { offers as offer_api } from "@/api/Index";
type Offer = {
  id: string; name: string; slug: string; coupon_code: string | null;
  status: string; created_at: string; offer_categories?: { name: string } | null;
};

export default function Offers() {
  const navigate = useNavigate();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(10);
const [page, setPage] = useState(1);
const [pagination, setPagination] = useState({
  total: 0,
  currentPage: 1,
  totalPages: 1,
  limit: 10,
});
const fetchOffers = async (
  pageNumber = 1,
  pageLimit = limit,
  searchValue = search
) => {
  setLoading(true);

  try {
    let url = `${offer_api}?include=offer_categories(name)&sort=created_at&order=ASC`;

    if (searchValue.trim()) {
      url += `&search=${encodeURIComponent(searchValue)}`;
    } else {
      url += `&page=${pageNumber}&limit=${pageLimit}`;
    }

    const res = await fetch(url);

    const data = await res.json();

    if (res.ok) {
      setOffers(data.data || []);

      if (data.pagination) {
        setPagination(data.pagination);
      } else {
        setPagination((prev) => ({
          ...prev,
          currentPage: 1,
          totalPages: 1,
          total: data.total || data.data?.length || 0,
        }));
      }

      setPage(pageNumber);
    }
  } catch (err) {
    console.error(err);
  }

  setLoading(false);
};

useEffect(() => {
  fetchOffers(page, limit, search);
}, [page, limit, search]);
  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Offer?", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (!r.isConfirmed) return;

  try {
    const res = await fetch(`${offer_api}/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.error);

    Swal.fire({
      icon: "success",
      title: "Deleted!",
    });

await fetchOffers(
  page,
  limit,
  search
);
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: err.message || "Error",
    });
  }
  };

  const columns: Column<Offer>[] = [
    { key: "name", label: "Name", render: (o) => <span className="font-semibold text-foreground">{o.name}</span>, searchable: (o) => o.name },
    { key: "category", label: "Category", hidden: "md", render: (o) => <span className="text-muted-foreground">{(o as any).offer_categories?.name ?? "—"}</span> },
    { key: "coupon", label: "Coupon", hidden: "md", render: (o) => <span className="text-muted-foreground">{o.coupon_code ?? "—"}</span>, searchable: (o) => o.coupon_code ?? "" },
    { key: "status", label: "Status", hidden: "sm", render: (o) => (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${o.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>{o.status}</span>
    )},
    { key: "actions", label: "Actions", render: (o) => (
      <div className="flex items-center justify-end gap-2">
        <button onClick={() => navigate(`/control/offers/edit/${o.id}`)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Pencil className="w-4 h-4" /></button>
        {o.status === "active" && (
          <a href={`/offer/${o.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors"><ExternalLink className="w-4 h-4" /></a>
        )}
        <button onClick={() => handleDelete(o.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Offer List</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {pagination.total} offers
          </p>
          </div>
        <button onClick={() => navigate("/control/offers/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add Offer</button>
      </div>
<AdminDataTable
  data={offers}
  columns={columns}
  loading={loading}
  pagination={!search ? pagination : undefined}
  searchValue={search}
  onSearchChange={(value) => {
    setPage(1);
    setSearch(value);
  }}
  onPageChange={(newPage) => setPage(newPage)}
  perPage={limit}
  onPerPageChange={(newLimit) => {
    setLimit(newLimit);
    setPage(1);
  }}
  searchPlaceholder="Search offers..."
  emptyIcon={<Gift className="w-12 h-12 mx-auto opacity-30" />}
  emptyText="No offers yet"
/>

 
    </div>
  );
}
