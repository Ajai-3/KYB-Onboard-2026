import { useQuery } from "@tanstack/react-query";
import apiClient from "@/app/api/AxiosInstance";
import type { ApiEnvelope, BusinessApplication } from "../types";

export const BUSINESS_APPLICATIONS_KEY = ["business-applications"] as const;

export function useBusinessApplications() {
  return useQuery({
    queryKey: BUSINESS_APPLICATIONS_KEY,
    queryFn: async () => (await apiClient.get<ApiEnvelope<{ applications: BusinessApplication[] }>>("/business/applications")).data.data.applications,
    retry: false,
  });
}
