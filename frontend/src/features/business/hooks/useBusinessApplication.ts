import { API_ROUTES } from "@/app/api/apiRoutes";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/app/api/AxiosInstance";
import type { ApiEnvelope, BusinessApplication } from "../types";
import { BUSINESS_APPLICATIONS_KEY } from "./useBusinessApplications";

export function useBusinessApplication(id: string | undefined) {
  return useQuery({
    queryKey: [...BUSINESS_APPLICATIONS_KEY, id],
    enabled: Boolean(id),
    queryFn: async () => (await apiClient.get<ApiEnvelope<{ application: BusinessApplication }>>(API_ROUTES.businessApplication(id))).data.data.application,
    retry: false,
  });
}
