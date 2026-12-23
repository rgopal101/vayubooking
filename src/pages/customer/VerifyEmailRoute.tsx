import { Navigate, useLocation } from "react-router-dom";
import VerifyEmail from "./VerifyEmailSIgnature";

export default function VerifyEmailRoute() {
  const location = useLocation();

  if (!location.state?.result?.success) {
    return <Navigate to="/" replace />;
  }

  return <VerifyEmail />;
}