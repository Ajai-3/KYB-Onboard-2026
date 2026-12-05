import { API_ROUTES } from "@/app/api/apiRoutes";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/app/api/AxiosInstance";
import type { ApplicationStatus, ApiEnvelope, BusinessApplication } from "@/features/business/types";

export const ADMIN_APPLICATIONS_KEY = ["admin-applications"] as const;

export interface AdminApplicationPage {
  applications: BusinessApplication[];
  statusCounts: Record<ApplicationStatus | "ALL", number>;
  pageInfo: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export function useAdminApplications(status: ApplicationStatus | "ALL", page: number, search: string) {
  return useQuery({
    queryKey: [...ADMIN_APPLICATIONS_KEY, status, page, search],
    queryFn: async () => (await apiClient.get<ApiEnvelope<AdminApplicationPage>>(API_ROUTES.ADMIN_APPLICATIONS, {
      params: { page, ...(status === "ALL" ? {} : { status }), ...(search ? { search } : {}) },
    })).data.data,
    retry: false,
  });
}
