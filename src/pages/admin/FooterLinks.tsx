import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Edit, Trash2, Link2, X } from "lucide-react";
import Swal from "sweetalert2";
import { toast } from "sonner";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import { useRole } from "@/hooks/useRole";

type FooterLink = {
  id: string;
  section: string;
  title: string;
  url: string;
  type: string;
  source_id: string | null;
  status: string;
  sort_order: number;
  column_group: number | null;
  created_at: string;
};

type PageOpt = { id: string; title: string; slug: string };
type BlogOpt = { id: string; title: string; slug: string };

const SECTIONS = [
  { key: "popular_flights", label: "Popular Flight Links" },
];

export default function FooterLinks() {
  const { role } = useRole();
  const canManage = role === "admin" || role === "editor" || role === "author";
  const canDelete = role === "admin";

  const [items, setItems] = useState<FooterLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState<PageOpt[]>([]);
  const [blogs, setBlogs] = useState<BlogOpt[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [section, setSection] = useState("popular_flights");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"page" | "blog" | "custom">("custom");
  const [url, setUrl] = useState("/");
  const [sourceId, setSourceId] = useState("");
  const [status, setStatus] = useState("active");
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [columnGroup, setColumnGroup] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("footer_links")
      .select("*")
      .order("section")
      .order("sort_order");
    if (data) setItems(data as FooterLink[]);
    setLoading(false);
  };

  const fetchSources = async () => {
    const [p, b] = await Promise.all([
      supabase.from("pages").select("id, title, slug").order("title"),
      supabase.from("blogs").select("id, title, slug").order("title"),
    ]);
    if (p.data) setPages(p.data as PageOpt[]);
    if (b.data) setBlogs(b.data as BlogOpt[]);
  };

  useEffect(() => {
    fetchAll();
    fetchSources();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setSection("popular_flights");
    setTitle("");
    setType("custom");
    setUrl("/");
    setSourceId("");
    setStatus("active");
    setSortOrder(items.length);
    setColumnGroup("");
  };

  const openAdd = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (row: FooterLink) => {
    setEditingId(row.id);
    setSection(row.section);
    setTitle(row.title);
    setType(row.type as any);
    setUrl(row.url);
    setSourceId(row.source_id ?? "");
    setStatus(row.status);
    setSortOrder(row.sort_order);
    setColumnGroup(row.column_group?.toString() ?? "");
    setShowForm(true);
  };

  const onSourceChange = (id: string) => {
    setSourceId(id);
    if (type === "page") {
      const p = pages.find(x => x.id === id);
      if (p) {
        if (!title) setTitle(p.title);
        setUrl(`/${p.slug}`);
      }
    } else if (type === "blog") {
      const b = blogs.find(x => x.id === id);
      if (b) {
        if (!title) setTitle(b.title);
        setUrl(`/blog/${b.slug}`);
      }
    }
  };

  const handleSave = async () => {
    if (!title.trim()) { toast.error("Title is required"); return; }
    if (!url.trim()) { toast.error("URL is required"); return; }

    setSaving(true);
    const payload = {
      section,
      title: title.trim(),
      url: url.trim(),
      type,
      source_id: type === "custom" ? null : (sourceId || null),
      status,
      sort_order: Number(sortOrder) || 0,
      column_group: columnGroup ? Number(columnGroup) : null,
    };

    const res = editingId
      ? await supabase.from("footer_links").update(payload).eq("id", editingId)
      : await supabase.from("footer_links").insert(payload);

    setSaving(false);
    if (res.error) { toast.error(res.error.message); return; }
    toast.success(editingId ? "Link updated" : "Link added");
    setShowForm(false);
    resetForm();
    fetchAll();
  };

  const handleDelete = async (id: string) => {
    const r = await Swal.fire({
      title: "Delete this link?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "hsl(0 84% 60%)",
      confirmButtonText: "Delete",
    });
    if (!r.isConfirmed) return;
    const { error } = await supabase.from("footer_links").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted");
    fetchAll();
  };

  const toggleStatus = async (row: FooterLink) => {
    const next = row.status === "active" ? "inactive" : "active";
    const { error } = await supabase.from("footer_links").update({ status: next }).eq("id", row.id);
    if (error) { toast.error(error.message); return; }
    fetchAll();
  };

  const columns: Column<FooterLink>[] = [
    {
      key: "title", label: "Title",
      render: r => (
        <div>
          <div className="font-semibold text-foreground">{r.title}</div>
          <div className="text-xs text-muted-foreground">{r.url}</div>
        </div>
      ),
      searchable: r => `${r.title} ${r.url}`,
    },
    {
      key: "section", label: "Section", hidden: "md",
      render: r => <span className="text-muted-foreground">{SECTIONS.find(s => s.key === r.section)?.label ?? r.section}</span>,
    },
    {
      key: "type", label: "Type", hidden: "sm",
      render: r => <span className="capitalize text-muted-foreground">{r.type}</span>,
    },
    {
      key: "sort", label: "Order", hidden: "md",
      render: r => <span className="text-muted-foreground">{r.sort_order}</span>,
    },
    {
      key: "status", label: "Status",
      render: r => (
        <button
          onClick={() => canManage && toggleStatus(r)}
          disabled={!canManage}
          className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
            r.status === "active"
              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
              : "bg-muted text-muted-foreground hover:bg-muted/70"
          } ${!canManage ? "cursor-default opacity-70" : ""}`}
        >
          {r.status === "active" ? "Active" : "Inactive"}
        </button>
      ),
    },
    {
      key: "actions", label: "Actions",
      render: r => (
        <div className="flex items-center justify-end gap-1">
          {canManage && (
            <button
              onClick={() => openEdit(r)}
              className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              title="Edit"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => handleDelete(r.id)}
              className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Footer Flight Section</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage links shown in the footer flight section.</p>
        </div>
        {canManage && (
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Link
          </button>
        )}
      </div>

      <AdminDataTable
        data={items}
        columns={columns}
        loading={loading}
        emptyIcon={<Link2 className="w-12 h-12 mx-auto opacity-30" />}
        emptyText="No footer links yet"
        searchPlaceholder="Search links…"
      />

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div
            className="bg-card rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="font-display text-lg font-bold text-foreground">
                {editingId ? "Edit Link" : "Add Link"}
              </h2>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-muted">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Section *</label>
                  <select className="form-input" value={section} onChange={e => setSection(e.target.value)}>
                    {SECTIONS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Link Type *</label>
                  <select className="form-input" value={type} onChange={e => { setType(e.target.value as any); setSourceId(""); }}>
                    <option value="custom">Custom URL</option>
                    <option value="page">Page</option>
                    <option value="blog">Blog</option>
                  </select>
                </div>
              </div>

              {type !== "custom" && (
                <div>
                  <label className="form-label">Select {type === "page" ? "Page" : "Blog"} *</label>
                  <select className="form-input" value={sourceId} onChange={e => onSourceChange(e.target.value)}>
                    <option value="">— Select —</option>
                    {(type === "page" ? pages : blogs).map(o => (
                      <option key={o.id} value={o.id}>{o.title}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="form-label">Title *</label>
                <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Cheap Flights To Mumbai" />
              </div>

              <div>
                <label className="form-label">URL *</label>
                <input className="form-input" value={url} onChange={e => setUrl(e.target.value)} placeholder="/flights?to=BOM" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="form-label">Sort Order</label>
                  <input type="number" className="form-input" value={sortOrder} onChange={e => setSortOrder(Number(e.target.value))} />
                </div>
                <div>
                  <label className="form-label">Column Group (optional)</label>
                  <input type="number" min="1" max="4" className="form-input" value={columnGroup} onChange={e => setColumnGroup(e.target.value)} placeholder="Auto" />
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select className="form-input" value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 p-5 border-t border-border">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition-colors">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {saving ? "Saving…" : editingId ? "Update" : "Add Link"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}