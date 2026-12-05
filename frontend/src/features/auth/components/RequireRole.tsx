import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "@/app/redux/hooks";
import type { UserRole } from "@/features/auth/types/auth.types";

export function RequireRole({ role }: { role: UserRole }) {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  if (!isAuthenticated || !user) return <Navigate to="/auth" replace />;
  if (user.role !== role) return <Navigate to={user.role === "ADMIN" ? "/admin/applications" : "/"} replace />;
  return <Outlet />;
}
