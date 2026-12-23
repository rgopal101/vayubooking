import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, MessageCircle } from "lucide-react";
import Swal from "sweetalert2";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import { testimonials } from "@/api/Index";

type Testimonial = {
  id: string; name: string; company_name: string | null; rating: number;
  type: string; status: string; created_at: string;
};

export default function Testimonials() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

const [pagination, setPagination] = useState({
  currentPage: 1,
  totalPages: 1,
  total: 0,
  limit: 10,
});

const fetchData = async (
  pageNumber = 1,
  pageLimit = pagination.limit,
  searchValue = search
) => {
  setLoading(true);

  try {
    let url = `${testimonials}?orderBy=created_at&order=DESC`;

    if (searchValue.trim()) {
      // Full data
    } else {
      url += `&page=${pageNumber}&limit=${pageLimit}`;
    }

    const res = await fetch(url);
    const data = await res.json();

    setItems(data.data || []);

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
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Failed to fetch testimonials",
    });
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchData(
    pagination.currentPage,
    pagination.limit,
    search
  );
}, [
  pagination.currentPage,
  pagination.limit,
  search,
]);
  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Testimonial?", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
     if (r.isConfirmed) {
      try {
        const res = await fetch(`${testimonials}/${id}`, {
          method: "DELETE",
        });

        if (!res.ok) throw new Error();

        Swal.fire({ icon: "success", title: "Deleted" });

         fetchData(
        pagination.currentPage,
        pagination.limit,
        search
      );
      } catch (err) {
        Swal.fire({ icon: "error", title: "Delete failed" });
      }
    }
  };

  const renderStars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

  const columns: Column<Testimonial>[] = [
    { key: "name", label: "Name", render: (t) => <span className="font-semibold text-foreground">{t.name}</span>, searchable: (t) => t.name },
    { key: "company", label: "Company", hidden: "md", render: (t) => <span className="text-muted-foreground">{t.company_name ?? "—"}</span>, searchable: (t) => t.company_name ?? "" },
    { key: "rating", label: "Rating", hidden: "md", render: (t) => <span className="text-amber-500">{renderStars(t.rating)}</span> },
    { key: "type", label: "Type", hidden: "sm", render: (t) => <span className="text-muted-foreground">{t.type}</span> },
    { key: "actions", label: "Actions", render: (t) => (
      <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Testimonial List</h1>
         <p className="text-sm text-muted-foreground mt-1">
            {pagination.total} Testimonials
          </p>
          </div>
        <button onClick={() => navigate("/control/testimonials/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add Testimonial</button>
      </div>
<AdminDataTable
  data={items}
  columns={columns}
  loading={loading}
  pagination={!search ? pagination : undefined}
  searchValue={search}
onSearchChange={(value) => {
  setSearch(value);

  setPagination((prev) => ({
    ...prev,
    currentPage: 1,
  }));
}}
  onPageChange={(page) =>
    fetchData(page, pagination.limit, search)
  }
  emptyIcon={<MessageCircle className="w-12 h-12 mx-auto opacity-30" />}
  emptyText="No testimonials yet"
  searchPlaceholder="Search testimonials..."
/>
  </div>
  );
}
