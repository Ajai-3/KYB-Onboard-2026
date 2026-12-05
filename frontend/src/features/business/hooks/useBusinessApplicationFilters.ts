import { useMemo, useState } from "react";
import type { ApplicationStatus, BusinessApplication } from "../types";

export type BusinessApplicationFilter = "ALL" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED";
export const BUSINESS_APPLICATION_FILTERS: Array<{ label: string; value: BusinessApplicationFilter }> = [
  { label: "All applications", value: "ALL" }, { label: "Under review", value: "UNDER_REVIEW" }, { label: "Verified", value: "VERIFIED" }, { label: "Rejected", value: "REJECTED" },
];
export function businessStatusGroup(status: ApplicationStatus): BusinessApplicationFilter {
  return status === "APPROVED" ? "VERIFIED" : status === "REJECTED" ? "REJECTED" : "UNDER_REVIEW";
}
export function useBusinessApplicationFilters(applications: BusinessApplication[]) {
  const [filter, setFilter] = useState<BusinessApplicationFilter>("ALL");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => applications.filter((item) => item.status !== "DRAFT" && (filter === "ALL" || businessStatusGroup(item.status) === filter) && `${item.businessName} ${item.registrationNumber}`.toLowerCase().includes(search.toLowerCase())), [applications, filter, search]);
  const counts = useMemo(() => ({ all: applications.filter((item) => item.status !== "DRAFT").length, review: applications.filter((item) => businessStatusGroup(item.status) === "UNDER_REVIEW").length, verified: applications.filter((item) => item.status === "APPROVED").length }), [applications]);
  return { filter, setFilter, search, setSearch, filtered, counts };
}
