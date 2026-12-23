import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Edit, Trash2, Tag, ExternalLink } from "lucide-react";
import Swal from "sweetalert2";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import { offer_categories } from "@/api/Index";

type Category = { id: string; name: string; slug: string; created_at: string };

export default function OfferCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState(""); const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);
const [page, setPage] = useState(1);
const [perPage, setPerPage] = useState(10);

const [pagination, setPagination] = useState({
  currentPage: 1,
  totalPages: 1,
  total: 0,
  limit: 10,
});
  const fetchCategories = async (
  currentPage = page,
  currentLimit = perPage
) => {
  setLoading(true);

  try {
    const res = await fetch(
      `${offer_categories}?page=${currentPage}&limit=${currentLimit}&orderBy=name`
    );

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message);
    }

    setCategories(result.data || []);

    setPagination(
      result.pagination || {
        currentPage: 1,
        totalPages: 1,
        total: 0,
        limit: currentLimit,
      }
    );
  } catch (err: any) {
    console.log(err);

    Swal.fire({
      icon: "error",
      title: err.message || "Failed to load categories",
    });
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchCategories(page, perPage);
}, [page, perPage]);

  const handleSave = async () => {
    if (!name.trim()) return;
    const finalSlug = slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaving(true);
   try {
    let res;

    if (editingId) {
      // ✏️ Update
      res = await fetch(`${offer_categories}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: finalSlug,
        }),
      });
    } else {
      // ➕ Create
      res = await fetch(offer_categories, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: finalSlug,
        }),
      });
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    setName("");
    setSlug("");
    setEditingId(null);
   fetchCategories(page, perPage);

  } catch (err) {
    Swal.fire({ icon: "error", title: err.message });
  } setSaving(false);
fetchCategories(page, perPage);
};

  const handleEdit = (cat: Category) => { setEditingId(cat.id); setName(cat.name); setSlug(cat.slug); };
  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Category?", text: "Offers using this will be unlinked.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
  if (r.isConfirmed) {
    try {
      const res = await fetch(`${offer_categories}/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      fetchCategories();

    } catch (err) {
      Swal.fire({ icon: "error", title: err.message });
    }
  }
  };

  const columns: Column<Category>[] = [
    { key: "name", label: "Name", render: (c) => <span className="font-semibold text-foreground">{c.name}</span>, searchable: (c) => c.name },
    { key: "slug", label: "Slug", hidden: "md", render: (c) => <span className="text-muted-foreground">/{c.slug}</span>, searchable: (c) => c.slug },
    { key: "actions", label: "Actions", render: (c) => (
      <div className="flex items-center justify-end gap-2">
        <a href={`/offers?category=${c.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors"><ExternalLink className="w-4 h-4" /></a>
        <button onClick={() => handleEdit(c)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(c.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Offer Category List</h1>
        <button onClick={() => navigate("/control/offer-categories/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add Category</button>
      </div>

      {editingId && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 flex flex-col sm:flex-row gap-3">
          <input type="text" placeholder="Category name" value={name} onChange={e => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input flex-1" />
          <input type="text" placeholder="Slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input sm:w-48" />
          <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 whitespace-nowrap">{saving ? "Saving…" : "Update"}</button>
          <button onClick={() => { setEditingId(null); setName(""); setSlug(""); }} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
        </div>
      )}

     <AdminDataTable
  data={categories}
  columns={columns}
  loading={loading}
  pagination={pagination}
  onPageChange={setPage}
  perPage={perPage}
  onPerPageChange={(limit) => {
    setPerPage(limit);
    setPage(1);
  }}
  emptyIcon={<Tag className="w-12 h-12 mx-auto opacity-30" />}
  emptyText="No categories yet"
  searchPlaceholder="Search categories…"
/>
    </div>
  );
}
