import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function CustomerRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    token,
    userType,
    loading,
  } = useAuth();

  const customerTypes = [
    "user",
    "customer",
  ];

  if (loading) {
    return <div>Loading...</div>;
  }

  // Not logged in
  if (!token) {
    return (
      <Navigate
        to="/customer/login"
        replace
      />
    );
  }

  // Only user/customer can access customer pages
  if (!customerTypes.includes(userType || "")) {
    return (
      <Navigate
        to="/control/dashboard"
        replace
      />
    );
  }

  return <>{children}</>;
}