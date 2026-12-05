import { useQuery } from "@tanstack/react-query";
import apiClient from "@/app/api/AxiosInstance";
import type { ApiEnvelope, BusinessApplication } from "@/features/business/types";
import { ADMIN_APPLICATIONS_KEY } from "./useAdminApplications";

export function useAdminApplication(id: string | undefined) {
  return useQuery({
    queryKey: [...ADMIN_APPLICATIONS_KEY, id],
    enabled: Boolean(id),
    queryFn: async () => (await apiClient.get<ApiEnvelope<{ application: BusinessApplication }>>(`/admin/applications/${id}`)).data.data.application,
    retry: false,
  });
}
