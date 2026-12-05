import { API_ROUTES } from "@/app/api/apiRoutes";
import { ROUTE_PATHS } from "@/app/router/routePaths";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import apiClient from "@/app/api/AxiosInstance";
import { useAppDispatch } from "@/app/redux/hooks";
import { setAuth } from "@/app/redux/slices/authSlice";
import type { ApiResponse, AuthUser } from "@/features/auth/types/auth.types";
import { useQueryClient } from "@tanstack/react-query";
import { getAuthErrorMessage } from "./authMutationUtils";

interface VerifyData {
  user: AuthUser;
  accessToken: string;
}

export const useVerifyMutation = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["auth", "verify"],
    mutationFn: async (token: string) => {
      const response = await apiClient.patch<ApiResponse<VerifyData>>(
        API_ROUTES.AUTH_VERIFY,
        undefined,
        { params: { token } },
      );
      return response.data;
    },
    onSuccess: ({ data }) => {
      dispatch(setAuth({ accessToken: data.accessToken, user: data.user }));
      queryClient.setQueryData(["bootstrap"], {
        accessToken: data.accessToken,
        user: data.user,
      });
      toast.success("Your account is verified.");
      navigate(ROUTE_PATHS.HOME, { replace: true });
    },
    onError: (error) => {
      toast.error(
        getAuthErrorMessage(error, "Account verification failed."),
      );
    },
    retry: false,
  });
};
