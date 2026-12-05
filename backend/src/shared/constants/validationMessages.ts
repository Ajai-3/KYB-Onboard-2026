const VALIDATION_MESSAGES = {
  BUSINESS_NAME_INVALID: "Business names must contain letters and cannot contain numbers.",
  PERSON_NAME_INVALID: "Names must contain letters and cannot contain numbers.",
  REGISTRATION_NUMBER_INVALID: "Enter a 21-character registration number using letters and numbers.",
  REJECTION_REASON_REQUIRED: "A rejection reason is required.",
  EMAIL_REQUIRED: "Email address is required",
  EMAIL_INVALID: "Enter a valid email address",
  PASSWORD_REQUIRED: "Password is required",
  PASSWORD_MINIMUM: "Password must be at least 8 characters",
  NAME_REQUIRED: "Full name is required",
  NAME_MINIMUM: "Name must be at least 2 characters",
  NAME_MAXIMUM: "Name must be 80 characters or fewer",
  PASSWORD_UPPERCASE: "Must include an uppercase letter",
  PASSWORD_LOWERCASE: "Must include a lowercase letter",
  PASSWORD_NUMBER: "Must include a number",
  PASSWORD_SPECIAL: "Must include a special character",
  VERIFICATION_TOKEN_REQUIRED: "Verification token is required",
} as const;

export default VALIDATION_MESSAGES;
