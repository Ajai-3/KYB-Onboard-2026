import { API_ROUTES } from "@/app/api/apiRoutes";
import apiClient from "@/app/api/AxiosInstance";
import type { ApiEnvelope } from "@/features/business/types";
import { useQuery } from "@tanstack/react-query";

export interface AiReviewAuditEvent {
  id: string;
  jobId: string;
  attempt: number;
  step: string;
  outcome: string;
  message: string;
  details: Record<string, string | number | boolean | null> | null;
  createdAt: string;
}

export interface AiReviewAuditPage {
  applicationId: string;
  events: AiReviewAuditEvent[];
  pageInfo: { page: number; pageSize: number; total: number; totalPages: number };
}

export function useAdminAiReviewAudit(applicationId: string | undefined, page: number, pollWhileProcessing = false) {
  return useQuery({
    queryKey: ["admin-ai-review-audit", applicationId, page],
    enabled: Boolean(applicationId),
    queryFn: async () => (await apiClient.get<ApiEnvelope<{ audit: AiReviewAuditPage }>>(
      API_ROUTES.adminAiReviewAudit(applicationId), { params: { page } },
    )).data.data.audit,
    retry: false,
    refetchInterval: pollWhileProcessing ? 2_000 : false,
  });
}
