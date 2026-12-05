export const API_ROUTES = {
  HEALTH: "/health",
  AUTH_PAGE: "/auth",
  AUTH_BASE: "/api/v1/auth",
  BUSINESS_APPLICATIONS_BASE: "/api/v1/business/applications",
  ADMIN_APPLICATIONS_BASE: "/api/v1/admin/applications",
  ROOT: "/",
  AUTH: {
    LOGIN: "/login",
    REGISTER: "/register",
    VERIFY: "/verify",
    LOGOUT: "/logout",
    REFRESH: "/refresh",
  },
  APPLICATION: {
    BY_ID: "/:applicationId",
    UPLOAD_URL: "/:applicationId/upload-url",
    UPLOAD_COMPLETE: "/:applicationId/upload-complete",
    SUBMIT: "/:applicationId/submit",
    DECISION: "/:applicationId/decision",
    RETRY: "/:applicationId/retry",
  },
} as const;
