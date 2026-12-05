export const ROUTE_PATHS = {
  HOME: "/",
  AUTH: "/auth",
  BUSINESS_KYB: "/business/kyb",
  BUSINESS_APPLICATIONS: "/business/applications",
  ADMIN_APPLICATIONS: "/admin/applications",
  ADMIN_APPLICATIONS_PATTERN: "/admin/applications/:applicationId",
  ADMIN_AI_AUDIT_PATTERN: "/admin/applications/:applicationId/ai-audit",
  ADMIN_ROOT_SEGMENT: "admin",
  NOT_FOUND_PATTERN: "*",
  adminApplication: (applicationId: string) => `/admin/applications/${applicationId}`,
  adminAiAudit: (applicationId: string) => `/admin/applications/${applicationId}/ai-audit`,
} as const;
