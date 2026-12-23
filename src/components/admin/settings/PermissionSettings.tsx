import { useEffect, useState } from "react";
import { Shield, Save, ChevronDown, ChevronRight } from "lucide-react";
import Swal from "sweetalert2";
import { permissions } from "@/api/Index";
const ROLES = ["admin", "editor", "author"] as const;

type ModuleItem = { key: string; label: string; children?: { key: string; label: string }[] };

const MODULES: ModuleItem[] = [
  { key: "dashboard", label: "Dashboard" },

  {
    key: "pages",
    label: "Manage Page",
    children: [
      { key: "pages.list", label: "All Page List" },
      { key: "pages.add", label: "Add New Page" },
    ],
  },

  {
    key: "blogs",
    label: "Manage Blog",
    children: [
      { key: "blogs.list", label: "Blog List" },
      { key: "blogs.add", label: "Add Blog" },
      { key: "blogs.sub_categories", label: "Blog Sub Category List" },
      { key: "blogs.sub_categories.add", label: "Add Blog Sub Category" },
      { key: "blogs.categories", label: "Blog Category List" },
      { key: "blogs.categories.add", label: "Add Blog Category" },
    ],
  },

  {
    key: "offers",
    label: "Manage Offer",
    children: [
      { key: "offers.list", label: "Offer List" },
      { key: "offers.add", label: "Add New Offer" },
      { key: "offers.categories", label: "Offer Category List" },
      { key: "offers.categories.add", label: "Add Offer Category" },
    ],
  },

  {
    key: "testimonials",
    label: "Manage Testimonial",
    children: [
      { key: "testimonials.list", label: "Testimonial List" },
      { key: "testimonials.add", label: "Add Testimonial" },
    ],
  },

  { key: "menus", label: "Manage Menu" },

  { key: "permissions", label: "Permissions" },

  { key: "leads", label: "Leads" },

  { key: "signatures", label: "Signature Forms" },

  {
    key: "users",
    label: "Users",
    children: [
      {
        key: "users.customers",
        label: "Customer Users",
      },
      {
        key: "users.admins",
        label: "Admin Users",
      },
    ],
  },

  {
    key: "backup",
    label: "Manage Backup",
    children: [
      {
        key: "backup.database",
        label: "Database Backup",
      },
    ],
  },

  { key: "settings", label: "Settings" },
];

type PermMap = Record<string, Set<string>>;

export default function PermissionSettings() {
  const [perms, setPerms] = useState<PermMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

useEffect(() => {
  (async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(permissions, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message);
      }

      const map: PermMap = {};

      // ✅ initialize empty sets
      ROLES.forEach((r) => {
        map[r] = new Set();
      });

      // ✅ fill from DB
      data.permissions.forEach(
        (p: { role: string; module: string }) => {
          map[p.role]?.add(p.module);
        }
      );

      // ✅ if admin has no permissions then auto check all
      if (map.admin.size === 0) {
        MODULES.forEach((mod) => {
          map.admin.add(mod.key);

          mod.children?.forEach((child) => {
            map.admin.add(child.key);
          });
        });
      }

      setPerms(map);

    } catch (err) {
      console.error("Failed to fetch permissions", err);
    } finally {
      setLoading(false);
    }
  })();
}, []);

 const toggle = (role: string, mod: string) => {
  setPerms((prev) => {
    // ✅ deep clone all roles
    const next: PermMap = {};

    ROLES.forEach((r) => {
      next[r] = new Set(prev[r] || []);
    });

    // ✅ toggle
    if (next[role].has(mod)) {
      next[role].delete(mod);
    } else {
      next[role].add(mod);
    }

    return next;
  });
};

 const toggleParent = (role: string, parent: ModuleItem) => {
  setPerms((prev) => {
    const next: PermMap = {};

    ROLES.forEach((r) => {
      next[r] = new Set(prev[r] || []);
    });

    const s = next[role];

    const allKeys = [
      parent.key,
      ...(parent.children?.map((c) => c.key) || []),
    ];

    const allChecked = allKeys.every((k) => s.has(k));

    allKeys.forEach((k) => {
      if (allChecked) {
        s.delete(k);
      } else {
        s.add(k);
      }
    });

    return next;
  });
};

  const isParentChecked = (role: string, parent: ModuleItem) => {
    const s = perms[role];
    if (!s) return false;
    const allKeys = [parent.key, ...(parent.children?.map(c => c.key) || [])];
    return allKeys.every(k => s.has(k));
  };

  const isParentIndeterminate = (role: string, parent: ModuleItem) => {
    const s = perms[role];
    if (!s) return false;
    const allKeys = [parent.key, ...(parent.children?.map(c => c.key) || [])];
    const checkedCount = allKeys.filter(k => s.has(k)).length;
    return checkedCount > 0 && checkedCount < allKeys.length;
  };

  const toggleExpand = (key: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

const handleSave = async () => {
  setSaving(true);

  try {
    const token = localStorage.getItem("token"); 
    const rows: { role: string; module: string }[] = [];

    ROLES.forEach(role =>
      perms[role]?.forEach(mod =>
        rows.push({ role, module: mod })
      )
    );

    const res = await fetch(permissions, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, 
      },
      body: JSON.stringify({
        permissions: rows,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to save permissions");
    }

    Swal.fire({
      icon: "success",
      title: "Saved",
    });

  } catch (err: any) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: err.message,
    });
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const renderRow = (key: string, label: string, role: string, checked: boolean, indeterminate: boolean, onChange: () => void, isChild = false) => (
    <td key={role} className="text-center py-3 px-4">
      <label className="inline-flex items-center justify-center cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          ref={(el) => { if (el) el.indeterminate = indeterminate; }}
          onChange={onChange}
          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/30 cursor-pointer"
        />
      </label>
    </td>
  );

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Role Permissions</h2>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {saving ? "Saving…" : "Save Permissions"}
        </button>
      </div>

      <p className="text-sm text-muted-foreground">
        Toggle which modules each role can access in the admin panel.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-semibold text-foreground">Module</th>
              {ROLES.map(role => (
                <th key={role} className="text-center py-3 px-4 font-semibold text-foreground capitalize">{role}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MODULES.map(mod => {
              const hasChildren = mod.children && mod.children.length > 0;
              const isOpen = expanded.has(mod.key);

              return (
                <>
                  <tr key={mod.key} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        {hasChildren ? (
                          <button onClick={() => toggleExpand(mod.key)} className="p-0.5 rounded hover:bg-muted transition-colors">
                            {isOpen ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                          </button>
                        ) : (
                          <span className="w-5" />
                        )}
                        {mod.label}
                      </div>
                    </td>
                    {ROLES.map(role =>
                      hasChildren
                        ? renderRow(mod.key, mod.label, role, isParentChecked(role, mod), isParentIndeterminate(role, mod), () => toggleParent(role, mod))
                        : renderRow(mod.key, mod.label, role, perms[role]?.has(mod.key) ?? false, false, () => toggle(role, mod.key))
                    )}
                  </tr>
                  {hasChildren && isOpen && mod.children!.map(child => (
                    <tr key={child.key} className="border-b border-border/30 bg-muted/10 hover:bg-muted/20 transition-colors">
                      <td className="py-2.5 px-4 pl-12 text-muted-foreground text-xs font-medium">
                        {child.label}
                      </td>
                      {ROLES.map(role =>
                        renderRow(child.key, child.label, role, perms[role]?.has(child.key) ?? false, false, () => toggle(role, child.key), true)
                      )}
                    </tr>
                  ))}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
