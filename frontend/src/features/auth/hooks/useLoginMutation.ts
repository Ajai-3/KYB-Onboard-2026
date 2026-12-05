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
        "/auth/login",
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
      navigate(data.user.role === "ADMIN" ? "/admin/applications" : "/");
    },
    onError: (error) => {
      const message = getAuthErrorMessage(error, "Login failed. Please try again.");
      setServerError?.(message);
      toast.error(message);
    },
    retry: false,
  });
};
