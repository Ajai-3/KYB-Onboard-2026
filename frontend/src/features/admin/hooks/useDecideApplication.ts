import { API_ROUTES } from "@/app/api/apiRoutes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiClient from "@/app/api/AxiosInstance";
import { ADMIN_APPLICATIONS_KEY } from "./useAdminApplications";

interface DecideApplicationInput { applicationId: string; outcome: "APPROVED" | "REJECTED"; reason: string }

export function useDecideApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ applicationId, outcome, reason }: DecideApplicationInput) => (await apiClient.post(API_ROUTES.adminDecision(applicationId), { outcome, reason })).data,
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ADMIN_APPLICATIONS_KEY });
      await queryClient.invalidateQueries({ queryKey: [...ADMIN_APPLICATIONS_KEY, variables.applicationId] });
      toast.success(variables.outcome === "APPROVED" ? "Application approved." : "Application rejected.");
    },
    onError: () => toast.error("Could not save the decision. Please try again."),
  });
}
