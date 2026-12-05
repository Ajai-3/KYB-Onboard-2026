import { API_ROUTES } from "@/app/api/apiRoutes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiClient from "@/app/api/AxiosInstance";
import type { ApiEnvelope, BusinessApplication } from "../types";
import { BUSINESS_APPLICATIONS_KEY } from "./useBusinessApplications";

export function useSubmitBusinessApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await apiClient.post<ApiEnvelope<{ application: BusinessApplication }>>(API_ROUTES.businessSubmit(id))).data.data.application,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BUSINESS_APPLICATIONS_KEY });
      toast.success("Application submitted for review.");
    },
    onError: () => toast.error("Could not submit the application. Please check the document and try again."),
  });
}
