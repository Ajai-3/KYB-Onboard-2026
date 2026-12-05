import { API_ROUTES } from "@/app/api/apiRoutes";
import { ROUTE_PATHS } from "@/app/router/routePaths";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import apiClient from "@/app/api/AxiosInstance";
import { useAppDispatch } from "@/app/redux/hooks";
import { logout } from "@/app/redux/slices/authSlice";
import type { ApiResponse } from "@/features/auth/types/auth.types";
import { getAuthErrorMessage } from "./authMutationUtils";

export const useLogoutMutation = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["auth", "logout"],
    mutationFn: async () => {
      const response = await apiClient.post<ApiResponse<Record<string, never>>>(
        API_ROUTES.AUTH_LOGOUT,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.setQueryData(["bootstrap"], null);
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "bootstrap",
      });
      dispatch(logout());
      toast.success("You have been signed out.");
      navigate(ROUTE_PATHS.AUTH, { replace: true });
    },
    onError: (error) => {
      toast.error(getAuthErrorMessage(error, "Logout failed. Please try again."));
    },
    retry: false,
  });
};
