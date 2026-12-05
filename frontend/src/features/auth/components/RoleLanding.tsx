import { ROUTE_PATHS } from "@/app/router/routePaths";
import { Navigate, useLocation } from "react-router-dom";
import { useAppSelector } from "@/app/redux/hooks";
import Home from "@/features/home/pages/Home";

export default function RoleLanding() {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const location = useLocation();
  if (!isAuthenticated || !user) return <Home />;
  if (user.role === "USER") return <Home />;
  return <Navigate to={ROUTE_PATHS.ADMIN_APPLICATIONS} replace state={{ from: location }} />;
}
