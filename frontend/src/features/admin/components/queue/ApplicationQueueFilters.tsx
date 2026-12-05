import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ApplicationStatus } from "@/features/business/types";

const filters: Array<{ label: string; value: ApplicationStatus | "ALL" }> = [
  { label: "All", value: "ALL" },
  { label: "Submitted", value: "SUBMITTED" },
  { label: "Processing", value: "PROCESSING" },
  { label: "AI reviewed", value: "AI_REVIEWED" },
  { label: "Processing failed", value: "PROCESSING_FAILED" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
];

export function ApplicationQueueFilters({
  status,
  onStatusChange,
  counts,
  search,
  onSearchChange,
}: {
  status: ApplicationStatus | "ALL";
  onStatusChange: (value: ApplicationStatus | "ALL") => void;
  counts: Record<ApplicationStatus | "ALL", number>;
  search: string;
  onSearchChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => {
          const active = status === item.value;
          return (
            <Button
              key={item.value}
              size="sm"
              variant="outline"
              aria-pressed={active}
              onClick={() => onStatusChange(item.value)}
              className={active
                ? "h-9 border-lime-accent bg-lime-accent px-3 text-midnight hover:bg-lime-accent-hover hover:text-midnight"
                : "h-9 border-midnight-20 bg-white px-3 text-midnight-80 hover:bg-midnight-20/40 hover:text-midnight"}
            >
              {item.label}
              <span className={`ml-1 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${active ? "bg-midnight/10 text-midnight" : "bg-midnight-20/60 text-midnight-80"}`} aria-label={`${counts[item.value] ?? 0} applications`}>
                {counts[item.value] ?? 0}
              </span>
            </Button>
          );
        })}
      </div>
      <label className="flex h-10 w-full max-w-md items-center gap-2.5 rounded-ds-sm border border-midnight-20 bg-white px-3 text-midnight-60 focus-within:border-midnight-80 focus-within:ring-2 focus-within:ring-lime-accent/40">
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <input
          aria-label="Search business applications"
          className="w-full bg-transparent text-sm text-midnight outline-none placeholder:text-midnight-60"
          placeholder="Search business or registration number"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>
    </div>
  );
}
