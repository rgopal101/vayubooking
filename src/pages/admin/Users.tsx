import { useEffect, useState } from "react";
import { useRole } from "@/hooks/useRole";
import { Plus, Edit, Trash2, Users as UsersIcon, Shield } from "lucide-react";
import Swal from "sweetalert2";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import { profile as profile_Api  } from "@/api/Index";
type Profile = { id: string; user_id: string; name: string; mobile: string | null; profile_picture: string | null; gender: string | null; created_at: string,role:string };

export default function UsersPage() {
  const { role: myRole } = useRole();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState(""); const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState(""); const [formMobile, setFormMobile] = useState("");
  const [formGender, setFormGender] = useState(""); const [formRole, setFormRole] = useState("editor");
  const [saving, setSaving] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [search, setSearch] = useState("");
const [page, setPage] = useState(1);
const PAGE_SIZE = 10;
const [pagination, setPagination] = useState({
  currentPage: 1,
  totalPages: 1,
  total: 0,

  limit: PAGE_SIZE,
});
const fetchData = async (
  pageNumber = pagination.currentPage,
  limit = pagination.limit,
  searchValue = search
) => {
  setLoading(true);

  try {
    let url = `${profile_Api}?order=created_at.desc`;

    if (searchValue.trim()) {
      // Search mode
      url += `&search=${encodeURIComponent(searchValue)}`;
    } else {
      // Normal pagination
      url += `&page=${pageNumber}&limit=${limit}`;
    }

    const profRes = await fetch(url, {
      cache: "no-store",
    }).then((res) => res.json());

    setProfiles(profRes.data || []);

    if (!searchValue.trim() && profRes.pagination) {
  setPagination((prev) => ({
    ...prev,
    currentPage: profRes.pagination.currentPage,
    totalPages: profRes.pagination.totalPages,
    total: profRes.pagination.total,
    limit: profRes.pagination.limit,
  }));
} else {
  setPagination((prev) => ({
    ...prev,
    total: profRes.total || profRes.data?.length || 0,
  }));
}
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  const loadData = async () => {
    if (search.trim()) {
      await fetchData(
        1,
        pagination.limit,
        search.trim()
      );
    } else {
      await fetchData(
        pagination.currentPage,
        pagination.limit
      );
    }
  };

  loadData();
}, [
  pagination.currentPage,
  pagination.limit,
  search,
]);

  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile); setFormName(profile.name); setFormMobile(profile.mobile ?? "");
    setFormGender(profile.gender ?? "");setFormRole(profile.role || "customer"); setShowForm(true);
  };


const handleSave = async () => {
  setSaving(true);

  try {
    if (editingProfile) {
      // ✅ UPDATE PROFILE
 const res = await fetch(`${profile_Api}/${editingProfile.user_id}`, {
  method: "PUT",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: formName.trim(),
    mobile: formMobile || null,
    gender: formGender || null,
    role: formRole,
  }),
});

const data = await res.json();

console.log("UPDATE RESPONSE:", data);

if (!res.ok) {
  throw new Error(data.message || data.error || "Update failed");
}



    } else {
      // ✅ CREATE USER
      if (!formEmail || !formPassword) {
        setSaving(false);
        return Swal.fire("Error", "Email and password are required.", "error");
      }

      const res = await fetch(`${profile_Api}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
    email: formEmail,
    password: formPassword,
    name: formName,
    mobile: formMobile,
    gender: formGender,
    role: formRole,
        }),
      });

      const signupData = await res.json();

      if (!res.ok) {
        setSaving(false);
        return Swal.fire("Error", signupData.message || "Signup failed", "error");
      }
setProfiles(prev => [signupData.data, ...prev]);
      const userId = signupData.data.user_id;

      // ✅ UPDATE PROFILE
      // await fetch(`${profile_Api}/by-user/${userId}`, {
      //   method: "PUT",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({
      //     name: formName.trim(),
      //     mobile: formMobile || null,
      //     gender: formGender || null,
      //   }),
      // });

      // ✅ INSERT ROLE
   
    }
Swal.fire({
  icon: "success",
  title: editingProfile ? "User Updated" : "User Created",
});
    resetForm();
 await fetchData(
  pagination.currentPage,
  pagination.limit,
  search
);
  } catch (err) {
    console.error(err);
    Swal.fire("Error", "Something went wrong", "error");
  }

  setSaving(false);
};

  const resetForm = () => { setShowForm(false); setEditingProfile(null); setFormName(""); setFormEmail(""); setFormPassword(""); setFormMobile(""); setFormGender(""); setFormRole("customer"); };

const handleDelete = async (profile: Profile) => {
  const r = await Swal.fire({
    title: "Delete User?",
    text: "This will remove the user permanently.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "hsl(0 84% 60%)",
    confirmButtonText: "Delete",
  });
  if (r.isConfirmed) {
    try {
     
      // Delete profile
      await fetch(`${profile_Api}/${profile.user_id}`, {
        method: "DELETE",
      });

      await fetchData(
  pagination.currentPage,
  pagination.limit,
  search
);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to delete user", "error");
    }
  }
};

  if (myRole !== "admin") {
    return <div className="text-center py-24 text-muted-foreground"><Shield className="w-12 h-12 mx-auto mb-3 opacity-30" /><p className="font-medium">Admin access required</p></div>;
  }
  const columns: Column<Profile>[] = [

    { key: "name", label: "Name", render: (p) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">{p.name?.charAt(0).toUpperCase() || "?"}</div>
        <span className="font-semibold text-foreground">{p.name || "Unnamed"}</span>
      </div>
    ), searchable: (p) => p.name },
    { key: "mobile", label: "Mobile", hidden: "md", render: (p) => <span className="text-muted-foreground">{p.mobile ?? "—"}</span>, searchable: (p) => p.mobile ?? "" },
    { key: "gender", label: "Gender", hidden: "md", render: (p) => <span className="text-muted-foreground capitalize">{p.gender ?? "—"}</span> },
    { key: "role", label: "Role", render: (p) => (
      <span className="inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 bg-primary/10 text-primary border-primary/20 capitalize">
        <Shield className="w-3 h-3" />   {p.role || "—"}
      </span>
    )},
    { key: "actions", label: "Actions", render: (p) => (
      <div className="flex items-center justify-end gap-2">
        <button onClick={() => handleEditProfile(p)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(p)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold text-foreground">Users</h1><p className="text-sm text-muted-foreground mt-1">{pagination.total} users</p></div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add User</button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">{editingProfile ? "Edit User" : "New User"}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" placeholder="Name" value={formName} onChange={e => setFormName(e.target.value)} className="form-input text-sm" />
            {!editingProfile && <input type="email" placeholder="Email" value={formEmail} onChange={e => setFormEmail(e.target.value)} className="form-input text-sm" />}
            {!editingProfile && <input type="password" placeholder="Password" value={formPassword} onChange={e => setFormPassword(e.target.value)} className="form-input text-sm" />}
            <input type="text" placeholder="Mobile" value={formMobile} onChange={e => setFormMobile(e.target.value)} className="form-input text-sm" />
            <select value={formGender} onChange={e => setFormGender(e.target.value)} className="form-input text-sm"><option value="">Gender</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select>
            <select value={formRole} onChange={e => setFormRole(e.target.value)} className="form-input text-sm"><option value="admin">Admin</option><option value="editor">Editor</option><option value="author">Author</option><option value="customer">Customer</option></select>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">{saving ? "Saving…" : editingProfile ? "Update" : "Create User"}</button>
            <button onClick={resetForm} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
          </div>
        </div>
      )}

{/* <AdminDataTable
  data={profiles}
  columns={columns}
  loading={loading}
  pagination={pagination}
  onPageChange={(newPage) => {
    setPage(newPage);
  }}
  emptyIcon={<UsersIcon className="w-12 h-12 mx-auto opacity-30" />}
  emptyText="No users yet"
  searchPlaceholder="Search users…"
/> */}
<AdminDataTable
  data={profiles}
  columns={columns}
  loading={loading}
  pagination={!search ? pagination : undefined}
  searchValue={search}
  onSearchChange={(value) => {
  setSearch(value);

  if (value.trim()) {
    setPagination((prev) => ({
      ...prev,
      currentPage: 1,
    }));
  }
}}
  perPage={pagination.limit}
  onPageChange={(page) =>
    setPagination((prev) => ({
      ...prev,
      currentPage: page,
    }))
  }
  onPerPageChange={(limit) =>
    setPagination((prev) => ({
      ...prev,
      limit,
      currentPage: 1,
    }))
  }
  emptyIcon={<UsersIcon className="w-12 h-12 mx-auto opacity-30" />}
  emptyText="No users yet"
  searchPlaceholder="Search users…"
/>
    </div>
  );
}
