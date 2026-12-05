import { API_ROUTES } from "@/app/api/apiRoutes";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiClient from "@/app/api/AxiosInstance";
import type { RegisterInput } from "@/features/auth/schemas/authSchema";
import type { ApiResponse, AuthUser } from "@/features/auth/types/auth.types";
import { getAuthErrorMessage } from "./authMutationUtils";

interface SignupData {
  user: AuthUser;
}

export const useSignupMutation = (setServerError?: (message: string) => void) =>
  useMutation({
    mutationKey: ["auth", "signup"],
    mutationFn: async (payload: RegisterInput) => {
      const response = await apiClient.post<ApiResponse<SignupData>>(
        API_ROUTES.AUTH_REGISTER,
        payload,
      );
      return response.data;
    },
    onSuccess: () => {
      setServerError?.("");
      toast.success("Verification email sent. Check your inbox.");
    },
    onError: (error) => {
      const message = getAuthErrorMessage(
        error,
        "Registration failed. Please try again.",
      );
      setServerError?.(message);
      toast.error(message);
    },
    retry: false,
  });
