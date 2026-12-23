import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, userType, loading } = useAuth();

  const adminTypes = [
    "admin",
    "editor",
    "author",
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!token) {
    return (
      <Navigate
        to="/control/login"
        replace
      />
    );
  }

  if (!adminTypes.includes(userType || "")) {
    return (
      <Navigate
        to="/customer/dashboard"
        replace
      />
    );
  }

  return <>{children}</>;
}