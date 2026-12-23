import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { blog_categories } from "@/api/Index";

export default function AddBlogCategory() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { Swal.fire({ icon: "warning", title: "Name required" }); return; }
    const finalSlug = slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaving(true);
    try {
    const res = await fetch(blog_categories, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
        slug: finalSlug,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Failed to create category");
    }

    Swal.fire({
      icon: "success",
      title: "Category Created",
    });

    navigate("/control/blog-categories");

  } catch (err) {
    console.log(err);
    Swal.fire({
      icon: "error",
      title: err.message || "Something went wrong",
    });
  }

    setSaving(false);
    navigate("/control/blog-categories");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Add Blog Category</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/control/blog-categories")} className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 uppercase tracking-wide">
            {saving ? "Saving…" : "Submit"}
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 space-y-4 max-w-lg">
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Category Name</label>
          <input type="text" placeholder="Category name" value={name} onChange={e => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Slug</label>
          <input type="text" placeholder="category-slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input" />
        </div>
      </div>
    </div>
  );
}
