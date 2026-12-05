import { API_ROUTES } from "@/app/api/apiRoutes";
import { ROUTE_PATHS } from "@/app/router/routePaths";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import apiClient from "@/app/api/AxiosInstance";
import { useAppDispatch } from "@/app/redux/hooks";
import { setAuth } from "@/app/redux/slices/authSlice";
import type { LoginInput } from "@/features/auth/schemas/authSchema";
import type { ApiResponse, AuthUser } from "@/features/auth/types/auth.types";
import { getAuthErrorMessage } from "./authMutationUtils";

interface LoginData {
  user: AuthUser;
  accessToken: string;
}

export const useLoginMutation = (setServerError?: (message: string) => void) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["auth", "login"],
    mutationFn: async (payload: LoginInput) => {
      const response = await apiClient.post<ApiResponse<LoginData>>(
        API_ROUTES.AUTH_LOGIN,
        payload,
      );
      return response.data;
    },
    onSuccess: ({ data }) => {
      dispatch(setAuth({ accessToken: data.accessToken, user: data.user }));
      queryClient.setQueryData(["bootstrap"], {
        accessToken: data.accessToken,
        user: data.user,
      });
      setServerError?.("");
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(data.user.role === "ADMIN" ? ROUTE_PATHS.ADMIN_APPLICATIONS : ROUTE_PATHS.HOME);
    },
    onError: (error) => {
      const message = getAuthErrorMessage(error, "Login failed. Please try again.");
      setServerError?.(message);
      toast.error(message);
    },
    retry: false,
  });
};
