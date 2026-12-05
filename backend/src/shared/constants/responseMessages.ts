const RESPONSE_MESSAGES = {
  HEALTHY: "Server is healthy",
  RESOURCE_NOT_FOUND: "The requested resource was not found",
  LOGIN_SUCCESS: "Login Successful",
  REGISTRATION_SUCCESS: "Registration Successful",
  VERIFICATION_SUCCESS: "Account Verification Successful",
  LOGOUT_SUCCESS: "Logout Successful",
  TOKEN_REFRESHED: "Access Token Refreshed",
  DRAFT_CREATED: "Draft created",
  DRAFT_UPDATED: "Draft updated",
  APPLICATIONS_RETRIEVED: "Applications retrieved",
  APPLICATION_RETRIEVED: "Application retrieved",
  UPLOAD_AUTHORIZED: "Upload authorized",
  UPLOAD_VERIFIED: "Document upload verified",
  APPLICATION_SUBMITTED: "Application submitted",
  REVIEW_APPLICATIONS_RETRIEVED: "Review applications retrieved",
  DECISION_SAVED: "Decision saved",
  VERIFICATION_RETRY_QUEUED: "Verification retry queued",
  AI_REVIEW_AUDIT_RETRIEVED: "AI review audit retrieved",
} as const;

export default RESPONSE_MESSAGES;
