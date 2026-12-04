const ERROR_MESSAGES = {
  VALIDATION_FAILED: "Validation failed",
  INVALID_CREDENTIALS: "Invalid email or password",
  EMAIL_ALREADY_EXISTS: "An account with this email already exists",
  USER_NOT_FOUND: "User not found",
  ACCOUNT_BLOCKED: "Your account has been blocked",
  ACCOUNT_PENDING: "Your account is pending verification",
  INVALID_OR_EXPIRED_TOKEN: "Verification token is invalid or expired",
  UNAUTHORIZED: "Unauthorized access",
  FORBIDDEN: "You do not have permission to access this resource",
  INTERNAL_SERVER_ERROR: "Request failed, please try again later",
} as const;

export default ERROR_MESSAGES;
