import { Navigate, useLocation } from "react-router";
import { JSX } from "react";
import { getCookie } from "../Utils/cookies";

const PublicRoute = ({ children }: { children: JSX.Element }) => {
  const token = getCookie("token");
  const location = useLocation();

  // 👈 السماح بصفحات الـ OAuth بدون توكن
  const oauthAllowed = ["/auth-loading", "/login", "/start"];

  if (!token && !oauthAllowed.includes(location.pathname)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PublicRoute;
