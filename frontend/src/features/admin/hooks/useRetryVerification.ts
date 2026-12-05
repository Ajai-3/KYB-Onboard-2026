import { API_ROUTES } from "@/app/api/apiRoutes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiClient from "@/app/api/AxiosInstance";
import { ADMIN_APPLICATIONS_KEY } from "./useAdminApplications";

export function useRetryVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (applicationId: string) => (await apiClient.post(API_ROUTES.adminRetry(applicationId))).data,
    onSuccess: async (_data, applicationId) => {
      await queryClient.invalidateQueries({ queryKey: ADMIN_APPLICATIONS_KEY });
      await queryClient.invalidateQueries({ queryKey: [...ADMIN_APPLICATIONS_KEY, applicationId] });
      toast.success("Verification retry queued.");
    },
    onError: () => toast.error("Could not queue a verification retry."),
  });
}
