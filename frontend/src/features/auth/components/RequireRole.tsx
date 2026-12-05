import { ROUTE_PATHS } from "@/app/router/routePaths";
import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "@/app/redux/hooks";
import type { UserRole } from "@/features/auth/types/auth.types";

export function RequireRole({ role }: { role: UserRole }) {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  if (!isAuthenticated || !user) return <Navigate to={ROUTE_PATHS.AUTH} replace />;
  if (user.role !== role) return <Navigate to={user.role === "ADMIN" ? ROUTE_PATHS.ADMIN_APPLICATIONS : ROUTE_PATHS.HOME} replace />;
  return <Outlet />;
}
