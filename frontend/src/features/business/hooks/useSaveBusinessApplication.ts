import { API_ROUTES } from "@/app/api/apiRoutes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiClient from "@/app/api/AxiosInstance";
import type { ApiEnvelope, BusinessApplication, BusinessDetails } from "../types";
import { BUSINESS_APPLICATIONS_KEY } from "./useBusinessApplications";

interface SaveBusinessApplicationInput {
  id?: string;
  details: BusinessDetails;
  silent?: boolean;
}

export function useSaveBusinessApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, details }: SaveBusinessApplicationInput) => {
      const response = id
        ? await apiClient.patch<ApiEnvelope<{ application: BusinessApplication }>>(API_ROUTES.businessApplication(id), details)
        : await apiClient.post<ApiEnvelope<{ application: BusinessApplication }>>(API_ROUTES.BUSINESS_APPLICATIONS, details);
      return response.data.data.application;
    },
    onSuccess: async (_application, variables) => {
      await queryClient.invalidateQueries({ queryKey: BUSINESS_APPLICATIONS_KEY });
      if (!variables.silent) toast.success("Draft saved.");
    },
    onError: () => toast.error("Could not save the draft. Please try again."),
  });
}
