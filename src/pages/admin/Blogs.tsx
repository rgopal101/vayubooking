import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Plus,
  Edit,
  Trash2,
  Globe,
  FileText,
  Upload,
  X,
  ExternalLink,
} from "lucide-react";
import Swal from "sweetalert2";
import JoditEditor from "@/components/JoditEditor";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import {
  blog_categories,
  blog_subcategories,
  blogs as blogs_Api,
  upload,
} from "@/api/Index";

type Blog = {
  id: string;
  title: string;
  slug: string;
  status: string;
  featured_image: string | null;
  og_image: string | null;
  category_id: string | null;
  sub_category_id: string | null;
  added_by: string | null;
  short_description: string | null;
  long_description: string | null;
  sub_title: string | null;
  is_featured: boolean;
  meta_title: string | null;
  meta_keyword: string | null;
  meta_description: string | null;
  content: any;
  created_at: string;
};

type Category = { id: string; name: string; slug: string };
type SubCategory = {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
};

// --- Blog Editor (shared for Add & Edit) ---
export function BlogEditor({
  blogToEdit,
  onDone,
}: {
  blogToEdit?: Blog | null;
  onDone: () => void;
}) {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [allSubCategories, setAllSubCategories] = useState<SubCategory[]>([]);
  const [filteredSubCats, setFilteredSubCats] = useState<SubCategory[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [addedBy, setAddedBy] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [longDesc, setLongDesc] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaKeyword, setMetaKeyword] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingOg, setUploadingOg] = useState(false);
  const [showFlightForm, setShowFlightForm] = useState(true);
  const isNew = !blogToEdit?.id;

 
  const editorConfig = useMemo(
    () => ({
      readonly: false,
      height: 600,
      toolbarAdaptive: false,

      uploader: {
        url: upload, // your upload API endpoint
        method: "POST",
        format: "json", 
        filesVariableName: () => "file",

        process: (resp: any) => {
          return {
            files: [resp.url], // uploaded image URL
            path: "",
            baseurl: "",
          };
        },

        isSuccess: (resp: any) => !!resp.url,

        getMsg: (resp: any) => resp.message || "",

        defaultHandlerSuccess(this: any, data: any) {
          if (data.files && data.files.length) {
            this.selection.insertImage(data.files[0]);
          }
        },

        error: (e: any) => {
          console.error("Upload Error:", e);
        },
      },
    }),
    [],
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, subRes] = await Promise.all([
          fetch(`${blog_categories}?orderBy=name`),
          fetch(`${blog_subcategories}?orderBy=name`),
        ]);

        const catData = await catRes.json();
        const subData = await subRes.json();
        console.log(subData);
        setCategories(catData.data || []);
        setAllSubCategories(subData.data || []);
      } catch (err) {
        console.log(err);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    setFilteredSubCats(
      categoryId
        ? allSubCategories.filter((s) => s.category_id === categoryId)
        : [],
    );
  }, [categoryId, allSubCategories]);

  useEffect(() => {
    if (blogToEdit?.id) {
      setTitle(blogToEdit.title);
      setSlug(blogToEdit.slug);
      setFeaturedImage(blogToEdit.featured_image ?? "");
      setOgImage(blogToEdit.og_image ?? "");
      setCategoryId(blogToEdit.category_id ?? "");
      setSubCategoryId(blogToEdit.sub_category_id ?? "");
      setAddedBy(blogToEdit.added_by ?? "");
      setSubTitle(blogToEdit.sub_title ?? "");
      setShortDesc(blogToEdit.short_description ?? "");
      setLongDesc(blogToEdit.long_description ?? "");
      setIsFeatured(blogToEdit.is_featured ?? false);
      setMetaTitle(blogToEdit.meta_title ?? "");
      setMetaKeyword(blogToEdit.meta_keyword ?? "");
      setMetaDesc(blogToEdit.meta_description ?? "");
      setShowFlightForm((blogToEdit as any).show_flight_form ?? true);
    }
  }, [blogToEdit]);

  const handleFileUpload = async (
    file: File,
    setUrl: (u: string) => void,
    setUploading: (v: boolean) => void,
  ) => {
    if (file.size > 1024 * 1024) {
      Swal.fire({ icon: "error", title: "File too large" });
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(upload, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      // ✅ Set uploaded image URL
      setUrl(data.url);
    } catch (err: any) {
      console.log(err);
      Swal.fire({
        icon: "error",
        title: "Upload failed",
        text: err.message || "Something went wrong",
      });
    }

    setUploading(false);
  };
  const handleSave = async () => {
    if (!title.trim()) {
      Swal.fire({ icon: "warning", title: "Title is required" });
      return;
    }
    if (!categoryId) {
      Swal.fire({ icon: "warning", title: "Category is required" });
      return;
    }
  
    setSaving(true);
    const payload: any = {
      title: title.trim(),
      slug:
        slug.trim() ||
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      status: "active",
      featured_image: featuredImage || '',
      og_image: ogImage || '',
      category_id: categoryId || '',
      sub_category_id: subCategoryId || '',
      added_by: addedBy || '',
      short_description: shortDesc || '',
      long_description: longDesc || '',
      sub_title: subTitle || '',
      is_featured: isFeatured,
      meta_title: metaTitle || title.trim(),
      meta_keyword: metaKeyword || '',
      meta_description: metaDesc || '',
      author_id: user?.id || "admin",
      show_flight_form: showFlightForm,
    };
    try {
      const url = isNew ? blogs_Api : `${blogs_Api}/${blogToEdit?.id}`;

      const res = await fetch(url, {
        method: isNew ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      Swal.fire({
        icon: "success",
        title: isNew ? "Blog Created" : "Blog Updated",
      });

      onDone();
    } catch (err) {
      Swal.fire({ icon: "error", title: err.message });
    }

   finally {
  setSaving(false);
}
  };

  const FileUploadField = ({
    label,
    value,
    onChange,
    uploading,
    setUploading,
  }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    uploading: boolean;
    setUploading: (v: boolean) => void;
  }) => (
    <div>
      <label className="text-xs font-medium text-foreground mb-1 block">
        {label}
      </label>
      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-border">
          <img src={value} alt={label} className="w-full h-28 object-cover" />
          <button
            onClick={() => onChange("")}
            className="absolute top-1.5 right-1.5 p-1 rounded-full bg-background/80 hover:bg-destructive hover:text-destructive-foreground transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center gap-1.5 py-4 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors">
          {uploading ? (
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Upload className="w-5 h-5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                Upload (max 1MB)
              </span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileUpload(f, onChange, setUploading);
            }}
          />
        </label>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">
          {isNew ? "Add Blog" : "Edit Blog"}
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={onDone}
            className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 uppercase tracking-wide"
          >
            {saving ? "Saving…" : "Submit"}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">
                Title <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter blog title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (isNew)
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, ""),
                    );
                }}
                className="form-input"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">
                Slug
              </label>
              <input
                type="text"
                placeholder="blog-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="form-input text-sm"
              />
            </div>
            <FileUploadField
              label="Image"
              value={featuredImage}
              onChange={setFeaturedImage}
              uploading={uploadingImage}
              setUploading={setUploadingImage}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">
                  Category <span className="text-destructive">*</span>
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setSubCategoryId("");
                  }}
                  className="form-input text-sm"
                >
                  <option value="">Select Some Options</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">
                  Sub Category <span className="text-destructive">*</span>
                </label>
                <select
                  value={subCategoryId}
                  onChange={(e) => setSubCategoryId(e.target.value)}
                  className="form-input text-sm"
                  disabled={!categoryId}
                >
                  <option value="">Select Some Options</option>
                  {filteredSubCats.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">
                Added By
              </label>
              <input
                type="text"
                placeholder="Added By Name"
                value={addedBy}
                onChange={(e) => setAddedBy(e.target.value)}
                className="form-input text-sm"
              />
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Short Description
            </p>
            <JoditEditor
              value={shortDesc}
              config={editorConfig}
              onBlur={c => setShortDesc(c)}
            />
          </div>
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Long Description
            </p>
            <JoditEditor
              value={longDesc}
              config={editorConfig}
              onBlur={c => setLongDesc(c)}
            />
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Additional
            </p>
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">
                Sub Title (Optional)
              </label>
              <input
                type="text"
                placeholder="Enter Sub title"
                value={subTitle}
                onChange={(e) => setSubTitle(e.target.value)}
                className="form-input text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">
                Featured
              </label>
              <select
                value={isFeatured ? "yes" : "no"}
                onChange={(e) => setIsFeatured(e.target.value === "yes")}
                className="form-input text-sm"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">
                Show Flight Search Form
              </label>
              <select
                value={showFlightForm ? "yes" : "no"}
                onChange={(e) => setShowFlightForm(e.target.value === "yes")}
                className="form-input text-sm"
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              SEO
            </p>
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">
                Meta Title
              </label>
              <input
                type="text"
                placeholder="Enter meta title"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                className="form-input text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">
                Meta Keyword
              </label>
              <input
                type="text"
                placeholder="Enter meta keyword"
                value={metaKeyword}
                onChange={(e) => setMetaKeyword(e.target.value)}
                className="form-input text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">
                Meta Description
              </label>
              <textarea
                value={metaDesc}
                onChange={(e) => setMetaDesc(e.target.value)}
                className="form-input text-sm resize-none"
                rows={3}
                placeholder="Enter meta description"
              />
            </div>
            <FileUploadField
              label="OG Image"
              value={ogImage}
              onChange={setOgImage}
              uploading={uploadingOg}
              setUploading={setUploadingOg}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Blog List ---
export default function Blogs() {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
    limit: 10,
  });
  const [loading, setLoading] = useState(true);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
const fetchData = async (
  page = pagination.currentPage,
  limit = pagination.limit,
  searchValue = search
) => {
  setLoading(true);

  try {
    let url = `${blogs_Api}?short_description=false&long_description=false`;

    if (searchValue.trim()) {
      url += `&search=${encodeURIComponent(searchValue)}`;
    } else {
      url += `&page=${page}&limit=${limit}`;
    }

    const [blogRes, catRes] = await Promise.all([
      fetch(url, { cache: "no-store" }),
      fetch(blog_categories),
    ]);

    const blogData = await blogRes.json();
    const catData = await catRes.json();

    setBlogs(blogData.data || []);

  if (blogData.pagination) {
  setPagination((prev) => ({
    ...prev,
    currentPage: blogData.pagination.currentPage,
    totalPages: blogData.pagination.totalPages,
    total: blogData.pagination.total,
    limit: blogData.pagination.limit,
  }));
} else if (searchValue) {
  setPagination((prev) => ({
    ...prev,
    currentPage: 1,
    totalPages: 1,
    total: blogData.total || blogData.data?.length || 0,
  }));
}

    setCategories(catData.data || []);
  } catch (err) {
    console.log(err);
  }

  setLoading(false);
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
    const r = await Swal.fire({
      title: "Delete Blog?",
      text: "This cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "hsl(0 84% 60%)",
      confirmButtonText: "Delete",
    });
    if (!r.isConfirmed) return;

    try {
      const res = await fetch(`${blogs_Api}/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Delete failed");
      }

      Swal.fire({
        icon: "success",
        title: "Deleted!",
      });

     fetchData(
  pagination.currentPage,
  pagination.limit,
  search
);
    } catch (err) {
      console.log(err);
      Swal.fire({
        icon: "error",
        title: err.message || "Something went wrong",
      });
    }
  };

  if (editingBlog) {
    return (
      <BlogEditor
        blogToEdit={editingBlog}
        onDone={() => {
          setEditingBlog(null);
          fetchData(
    pagination.currentPage,
    pagination.limit,
    search
  );
        }}
      />
    );
  }

  const columns: Column<Blog>[] = [
    {
      key: "title",
      label: "Title",
      render: (b) => (
        <span className="font-semibold text-foreground">{b.title}</span>
      ),
      searchable: (b) => b.title,
    },
    {
      key: "category",
      label: "Category",
      hidden: "md",
      render: (b) => (
        <span className="text-muted-foreground">
          {categories.find((c) => c.id === b.category_id)?.name ?? "—"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (b) => (
        <span
          className={`inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 ${b.status === "active" || b.status === "published" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}
        >
          {b.status === "active" || b.status === "published" ? (
            <Globe className="w-3 h-3" />
          ) : (
            <FileText className="w-3 h-3" />
          )}
          {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (b) => (
        <div className="flex items-center justify-end gap-2">
          {(b.status === "active" || b.status === "published") && (
            <a
              href={`/${b.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          <button
            onClick={async () => {
              try {
                const res = await fetch(`${blogs_Api}/${b.id}`);
                const data = await res.json();

                if (!res.ok) {
                  throw new Error(data.error);
                }

                setEditingBlog(data.data);
              } catch (err: any) {
                Swal.fire({
                  icon: "error",
                  title: err.message,
                });
              }
            }}
            className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(b.id)}
            className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Blog List
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {pagination.total} posts
          </p>
        </div>
        <button
          onClick={() => navigate("/control/blogs/add")}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Blog
        </button>
      </div>
 <AdminDataTable
  data={blogs}
  columns={columns}
  loading={loading}
  pagination={!search ? pagination : undefined}
  searchValue={search}
 onSearchChange={(value) => {
  if (value !== search) {
    setPagination((prev) => ({
      ...prev,
      currentPage: 1,
      limit:10
    }));
  }

  setSearch(value);
}}

  perPage={pagination.limit}
 onPageChange={(page) => {
  console.log("Clicked Page:", page);

  setPagination((prev) => ({
    ...prev,
    currentPage: page,
  }));
}}
  onPerPageChange={(limit) =>
    setPagination((prev) => ({
      ...prev,
      limit,
      currentPage: 1,
    }))
  }
  searchPlaceholder="Search blogs..."
  emptyText="No blogs yet"
  emptyIcon={<FileText className="w-12 h-12 mx-auto opacity-30" />}
/>
    </div>
  );
}
