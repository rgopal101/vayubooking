import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Users as UsersIcon,
  Shield,
} from "lucide-react";
import Swal from "sweetalert2";

import { useRole } from "@/hooks/useRole";
import AdminDataTable, {
  Column,
} from "@/components/admin/AdminDataTable";

import { profile as profile_Api } from "@/api/Index";

type Profile = {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  mobile: string | null;
  profile_picture: string | null;
  gender: string | null;
  created_at: string;
  role: string;
};

type UserManagementPageProps = {
  type: "admin" | "customer";
};

const ADMIN_ROLES = ["admin", "editor", "author"];
const CUSTOMER_ROLES = ["customer", "user"];

const PAGE_SIZE = 10;

export default function UserManagementPage({
  type,
}: UserManagementPageProps) {
  const { role: myRole } = useRole();

  const isAdminPage = type === "admin";

  const allowedRoles = isAdminPage
    ? ADMIN_ROLES
    : CUSTOMER_ROLES;

  /* =========================================================
     STATE
  ========================================================= */

  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);

  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formMobile, setFormMobile] = useState("");
  const [formGender, setFormGender] = useState("");

  const [formRole, setFormRole] = useState(
    isAdminPage ? "editor" : "customer"
  );

  const [saving, setSaving] = useState(false);

  const [editingProfile, setEditingProfile] =
    useState<Profile | null>(null);

  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [perPage, setPerPage] = useState(PAGE_SIZE);

  /* =========================================================
     FETCH USERS
  ========================================================= */

  const fetchData = async () => {
    setLoading(true);

    try {
      /*
       * We intentionally do not send page/limit here.
       *
       * We need the complete user list first so that:
       *
       * Admin:
       * admin + editor + author
       *
       * Customer:
       * customer + user
       *
       * are filtered BEFORE pagination.
       */

      const url =
        `${profile_Api}?order=created_at.desc&limit=10000`;

      const response = await fetch(url, {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
          result.error ||
          "Failed to load users"
        );
      }

      const data: Profile[] =
        Array.isArray(result.data)
          ? result.data
          : [];

      setAllProfiles(data);

      /*
       * Always start from page 1 after reload.
       */
      setCurrentPage(1);
    } catch (error) {
      console.error(
        "USER FETCH ERROR:",
        error
      );

      Swal.fire(
        "Error",
        error instanceof Error
          ? error.message
          : "Failed to load users",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  /* =========================================================
     FILTER BY ROLE
  ========================================================= */

  const filteredByRole = useMemo(() => {
    return allProfiles.filter((profile) => {
      const role = (
        profile.role || ""
      )
        .trim()
        .toLowerCase();

      return allowedRoles.includes(role);
    });
  }, [allProfiles, type]);

  /* =========================================================
     SEARCH
  ========================================================= */

  const searchedProfiles = useMemo(() => {
    const value = search
      .trim()
      .toLowerCase();

    if (!value) {
      return filteredByRole;
    }

    return filteredByRole.filter(
      (profile) => {
        const name = (
          profile.name || ""
        ).toLowerCase();

        const email = (
          profile.email || ""
        ).toLowerCase();

        const mobile = (
          profile.mobile || ""
        ).toLowerCase();

        const role = (
          profile.role || ""
        ).toLowerCase();

        return (
          name.includes(value) ||
          email.includes(value) ||
          mobile.includes(value) ||
          role.includes(value)
        );
      }
    );
  }, [
    filteredByRole,
    search,
  ]);

  /* =========================================================
     TOTAL PAGES
  ========================================================= */

  const totalPages = Math.max(
    1,
    Math.ceil(
      searchedProfiles.length /
      perPage
    )
  );

  /* =========================================================
     KEEP PAGE VALID
  ========================================================= */

  useEffect(() => {
    if (
      currentPage > totalPages
    ) {
      setCurrentPage(totalPages);
    }
  }, [
    currentPage,
    totalPages,
  ]);

  /* =========================================================
     CURRENT PAGE DATA
  ========================================================= */

  const profiles = useMemo(() => {
    const start =
      (currentPage - 1) *
      perPage;

    const end =
      start + perPage;

    return searchedProfiles.slice(
      start,
      end
    );
  }, [
    searchedProfiles,
    currentPage,
    perPage,
  ]);

  /* =========================================================
     EDIT USER
  ========================================================= */

  const handleEditProfile = (
    profile: Profile
  ) => {
    setEditingProfile(profile);

    setFormName(
      profile.name || ""
    );

    setFormEmail(
      profile.email || ""
    );

    setFormMobile(
      profile.mobile || ""
    );

    setFormGender(
      profile.gender || ""
    );

    const profileRole = (
      profile.role || ""
    )
      .trim()
      .toLowerCase();

    setFormRole(
      allowedRoles.includes(
        profileRole
      )
        ? profileRole
        : isAdminPage
          ? "editor"
          : "customer"
    );

    setShowForm(true);
  };

  /* =========================================================
     SAVE USER
  ========================================================= */

  const handleSave = async () => {
    setSaving(true);

    try {
      /* -----------------------------------------------------
         UPDATE
      ----------------------------------------------------- */

      if (editingProfile) {
        const response =
          await fetch(
            `${profile_Api}/${editingProfile.user_id}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                name:
                  formName.trim(),

                email:
                  formEmail.trim() ||
                  null,

                mobile:
                  formMobile ||
                  null,

                gender:
                  formGender ||
                  null,

                role:
                  formRole,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            data.error ||
            "Update failed"
          );
        }
      }

      /* -----------------------------------------------------
         CREATE
      ----------------------------------------------------- */

      else {
        if (
          !formEmail.trim() ||
          !formPassword.trim()
        ) {
          setSaving(false);

          return Swal.fire(
            "Error",
            "Email and password are required.",
            "error"
          );
        }

        const response =
          await fetch(
            profile_Api,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                email:
                  formEmail.trim(),

                password:
                  formPassword,

                name:
                  formName.trim(),

                mobile:
                  formMobile ||
                  null,

                gender:
                  formGender ||
                  null,

                role:
                  formRole,

                userType:
                  isAdminPage
                    ? "admin"
                    : "customer",
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            data.error ||
            "User creation failed"
          );
        }
      }

      /* -----------------------------------------------------
         SUCCESS
      ----------------------------------------------------- */

      await Swal.fire({
        icon: "success",

        title:
          editingProfile
            ? "User Updated"
            : "User Created",

        timer: 1200,

        showConfirmButton:
          false,
      });

      resetForm();

      await fetchData();
    } catch (error) {
      console.error(
        "SAVE USER ERROR:",
        error
      );

      Swal.fire(
        "Error",
        error instanceof Error
          ? error.message
          : "Something went wrong",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     RESET FORM
  ========================================================= */

  const resetForm = () => {
    setShowForm(false);

    setEditingProfile(null);

    setFormName("");

    setFormEmail("");

    setFormPassword("");

    setFormMobile("");

    setFormGender("");

    setFormRole(
      isAdminPage
        ? "editor"
        : "customer"
    );
  };

  /* =========================================================
     DELETE USER
  ========================================================= */

  const handleDelete = async (
    profile: Profile
  ) => {
    const result =
      await Swal.fire({
        title: "Delete User?",

        text:
          "This will remove the user permanently.",

        icon: "warning",

        showCancelButton:
          true,

        confirmButtonColor:
          "hsl(0 84% 60%)",

        confirmButtonText:
          "Delete",
      });

    if (!result.isConfirmed) {
      return;
    }

    try {
      const response =
        await fetch(
          `${profile_Api}/${profile.user_id}`,
          {
            method: "DELETE",
          }
        );

      const data =
        await response
          .json()
          .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          "Failed to delete user"
        );
      }

      await Swal.fire({
        icon: "success",

        title: "Deleted",

        timer: 1000,

        showConfirmButton:
          false,
      });

      await fetchData();
    } catch (error) {
      console.error(
        "DELETE USER ERROR:",
        error
      );

      Swal.fire(
        "Error",
        error instanceof Error
          ? error.message
          : "Failed to delete user",
        "error"
      );
    }
  };

  /* =========================================================
     ACCESS CHECK
  ========================================================= */

  if (myRole !== "admin") {
    return (
      <div className="text-center py-24 text-muted-foreground">
        <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />

        <p className="font-medium">
          Admin access required
        </p>
      </div>
    );
  }

  /* =========================================================
     TABLE COLUMNS
  ========================================================= */

  const columns: Column<Profile>[] =
    [
      /* -----------------------------------------------------
         NAME
      ----------------------------------------------------- */

      {
        key: "name",

        label: "Name",

        render: (profile) => (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
              {profile.name
                ?.charAt(0)
                .toUpperCase() ||
                "?"}
            </div>

            <span className="font-semibold text-foreground">
              {profile.name ||
                "Unnamed"}
            </span>
          </div>
        ),

        searchable: (profile) =>
          profile.name || "",
      },

      /* -----------------------------------------------------
         EMAIL
      ----------------------------------------------------- */

      {
        key: "email",

        label: "Email",

        render: (profile) => (
          <span className="text-muted-foreground">
            {profile.email ||
              "—"}
          </span>
        ),

        searchable: (profile) =>
          profile.email || "",
      },

      /* -----------------------------------------------------
         MOBILE
      ----------------------------------------------------- */

      {
        key: "mobile",

        label: "Mobile",

        hidden: "md",

        render: (profile) => (
          <span className="text-muted-foreground">
            {profile.mobile ||
              "—"}
          </span>
        ),

        searchable: (profile) =>
          profile.mobile || "",
      },

      /* -----------------------------------------------------
         GENDER
      ----------------------------------------------------- */

      {
        key: "gender",

        label: "Gender",

        hidden: "md",

        render: (profile) => (
          <span className="text-muted-foreground capitalize">
            {profile.gender ||
              "—"}
          </span>
        ),
      },

      /* -----------------------------------------------------
         ROLE
      ----------------------------------------------------- */

      {
        key: "role",

        label: "Role",

        render: (profile) => (
          <span className="inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 bg-primary/10 text-primary border-primary/20 capitalize">
            <Shield className="w-3 h-3" />

            {profile.role ||
              "—"}
          </span>
        ),
      },

      /* -----------------------------------------------------
         ACTIONS
      ----------------------------------------------------- */

      {
        key: "actions",

        label: "Actions",

        render: (profile) => (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() =>
                handleEditProfile(
                  profile
                )
              }
              className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              title="Edit"
            >
              <Edit className="w-4 h-4" />
            </button>

            <button
              onClick={() =>
                handleDelete(
                  profile
                )
              }
              className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ),
      },
    ];

  /* =========================================================
     PAGE
  ========================================================= */

  return (
    <div>
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {isAdminPage
              ? "Admin Users"
              : "Customer Users"}
          </h1>

          <p className="text-sm text-muted-foreground mt-1">
            {searchedProfiles.length}{" "}
            {isAdminPage
              ? "admin users"
              : "customer users"}
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();

            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />

          Add{" "}
          {isAdminPage
            ? "Admin User"
            : "Customer"}
        </button>
      </div>

      {/* =====================================================
          FORM
      ===================================================== */}

      {showForm && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">
            {editingProfile
              ? `Edit ${isAdminPage
                ? "Admin User"
                : "Customer"
              }`
              : `New ${isAdminPage
                ? "Admin User"
                : "Customer"
              }`}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* NAME */}

            <input
              type="text"
              placeholder="Name"
              value={formName}
              onChange={(e) =>
                setFormName(
                  e.target.value
                )
              }
              className="form-input text-sm"
            />

            {/* EMAIL */}

            <input
              type="email"
              placeholder="Email"
              value={formEmail}
              disabled={
                !!editingProfile
              }
              onChange={(e) =>
                setFormEmail(
                  e.target.value
                )
              }
              className="form-input text-sm"
            />

            {/* PASSWORD */}

            {!editingProfile && (
              <input
                type="password"
                placeholder="Password"
                value={formPassword}
                onChange={(e) =>
                  setFormPassword(
                    e.target.value
                  )
                }
                className="form-input text-sm"
              />
            )}

            {/* MOBILE */}

            <input
              type="text"
              placeholder="Mobile"
              value={formMobile}
              onChange={(e) =>
                setFormMobile(
                  e.target.value
                )
              }
              className="form-input text-sm"
            />

            {/* GENDER */}

            <select
              value={formGender}
              onChange={(e) =>
                setFormGender(
                  e.target.value
                )
              }
              className="form-input text-sm"
            >
              <option value="">
                Gender
              </option>

              <option value="male">
                Male
              </option>

              <option value="female">
                Female
              </option>

              <option value="other">
                Other
              </option>
            </select>

            {/* ROLE */}

            <select
              value={formRole}
              onChange={(e) =>
                setFormRole(
                  e.target.value
                )
              }
              className="form-input text-sm"
            >
              {isAdminPage ? (
                <>
                  <option value="admin">
                    Admin
                  </option>

                  <option value="editor">
                    Editor
                  </option>

                  <option value="author">
                    Author
                  </option>

                   <option value="user">
                    Customer
                  </option>
                </>
              ) : (
                <>
                  <option value="user">
                    Customer
                  </option>
                </>
              )}
            </select>
          </div>

          {/* FORM BUTTONS */}

          <div className="flex gap-2">
            <button
              onClick={
                handleSave
              }
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {saving
                ? "Saving…"
                : editingProfile
                  ? "Update"
                  : "Create User"}
            </button>

            <button
              onClick={
                resetForm
              }
              className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* =====================================================
          DATA TABLE
      ===================================================== */}

      <AdminDataTable
        data={profiles}
        columns={columns}
        loading={loading}

        pagination={{
          currentPage:
            currentPage,

          totalPages:
            totalPages,

          total:
            searchedProfiles.length,

          limit:
            perPage,
        }}

        searchValue={search}

        onSearchChange={(value) => {
          setSearch(value);

          /*
           * Always return to page 1
           * when searching.
           */
          setCurrentPage(1);
        }}

        perPage={perPage}

        onPageChange={(page) => {
          setCurrentPage(page);
        }}

        onPerPageChange={(limit) => {
          setPerPage(limit);

          setCurrentPage(1);
        }}

        emptyIcon={
          <UsersIcon className="w-12 h-12 mx-auto opacity-30" />
        }

        emptyText={
          isAdminPage
            ? "No admin users found"
            : "No customer users found"
        }

        searchPlaceholder={
          isAdminPage
            ? "Search admin users..."
            : "Search customer users..."
        }
      />
    </div>
  );
}