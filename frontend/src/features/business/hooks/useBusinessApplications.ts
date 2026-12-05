import { API_ROUTES } from "@/app/api/apiRoutes";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/app/api/AxiosInstance";
import type { ApiEnvelope, BusinessApplication, OwnedApplicationsPage } from "../types";

export const BUSINESS_APPLICATIONS_KEY = ["business-applications"] as const;

const PAGE_SIZE = 4;

function normalizeApplicationsPage(
  value: Partial<OwnedApplicationsPage> & { applications?: BusinessApplication[] },
  page: number,
  filter: string,
  search: string,
): OwnedApplicationsPage {
  if (value.pageInfo && value.statusCounts && Array.isArray(value.applications)) {
    return value as OwnedApplicationsPage;
  }

  const applications = Array.isArray(value.applications) ? value.applications : [];
  const normalizedSearch = search.trim().toLowerCase();
  const filtered = applications.filter((application) => {
    const matchesFilter = filter === "DRAFT"
      ? application.status === "DRAFT"
      : application.status !== "DRAFT"
        && (filter === "ALL"
          || (filter === "VERIFIED" && application.status === "APPROVED")
          || (filter === "REJECTED" && application.status === "REJECTED")
          || (filter === "UNDER_REVIEW" && application.status !== "APPROVED" && application.status !== "REJECTED"));
    const matchesSearch = !normalizedSearch
      || `${application.businessName} ${application.registrationNumber} ${application.ownerName} ${application.contactEmail}`
        .toLowerCase()
        .includes(normalizedSearch);
    return matchesFilter && matchesSearch;
  });
  const total = filtered.length;
  return {
    applications: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    statusCounts: {
      all: applications.filter((application) => application.status !== "DRAFT").length,
      review: applications.filter((application) => application.status !== "DRAFT" && application.status !== "APPROVED" && application.status !== "REJECTED").length,
      verified: applications.filter((application) => application.status === "APPROVED").length,
      rejected: applications.filter((application) => application.status === "REJECTED").length,
    },
    pageInfo: { page, pageSize: PAGE_SIZE, total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) },
  };
}

export function useBusinessApplications(page: number, filter: string, search: string) {
  return useQuery({
    queryKey: [...BUSINESS_APPLICATIONS_KEY, page, filter, search],
    queryFn: async () => {
      const response = await apiClient.get<ApiEnvelope<Partial<OwnedApplicationsPage> & { applications?: BusinessApplication[] }>>(API_ROUTES.BUSINESS_APPLICATIONS, {
        params: { page, filter, ...(search ? { search } : {}) },
      });
      return normalizeApplicationsPage(response.data.data ?? {}, page, filter, search);
    },
    retry: false,
  });
}
