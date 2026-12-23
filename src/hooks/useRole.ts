import { useEffect, useState } from "react";
import { role_permissions } from "@/api/Index";
import { useAuth } from "@/contexts/AuthContext";

export type AppRole =
  | "admin"
  | "editor"
  | "author";

const adminRoles: AppRole[] = [
  "admin",
  "editor",
  "author",
];

export function useRole() {
  const {
    user,
    token,
    userType,
  } = useAuth();

  const [role, setRole] =
    useState<AppRole | null>(null);

  const [permissions, setPermissions] =
    useState<string[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    // Reset
    setRole(null);
    setPermissions([]);

    // No login
    if (!user || !token) {
      setLoading(false);
      return;
    }

    // Customer/user account
    if (
      !adminRoles.includes(
        userType as AppRole
      )
    ) {
      setLoading(false);
      return;
    }

    const fetchRole = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          role_permissions,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              "Content-Type":
                "application/json",
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const data =
          await res.json();

        console.log(
          "Role Permissions:",
          data
        );

        if (!res.ok) {
          console.error(
            data?.message ||
              "Unable to get permissions"
          );

          setRole(null);
          setPermissions([]);

          return;
        }

        // API role
        const apiRole =
          data?.role;

        if (
          adminRoles.includes(
            apiRole as AppRole
          )
        ) {
          setRole(
            apiRole as AppRole
          );
        } else {
          // Fallback to AuthContext userType
          setRole(
            userType as AppRole
          );
        }

        setPermissions(
          Array.isArray(
            data?.permissions
          )
            ? data.permissions
            : []
        );

      } catch (err) {
        console.error(
          "Role API error:",
          err
        );

        setRole(null);
        setPermissions([]);

      } finally {
        setLoading(false);
      }
    };

    fetchRole();

  }, [
    user,
    token,
    userType,
  ]);

  const hasPermission = (
    module: string
  ) => {
    return permissions.includes(
      module
    );
  };

  return {
    role,
    permissions,
    loading,
    hasPermission,
  };
}