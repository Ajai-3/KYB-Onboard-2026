import { useState } from "react";

export type BusinessApplicationFilter = "ALL" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED";
export const BUSINESS_APPLICATION_FILTERS: Array<{ label: string; value: BusinessApplicationFilter }> = [
  { label: "All applications", value: "ALL" }, { label: "Under review", value: "UNDER_REVIEW" }, { label: "Verified", value: "VERIFIED" }, { label: "Rejected", value: "REJECTED" },
];
export function useBusinessApplicationFilters() {
  const [filter, setFilter] = useState<BusinessApplicationFilter>("ALL");
  const [search, setSearch] = useState("");
  return { filter, setFilter, search, setSearch };
}
