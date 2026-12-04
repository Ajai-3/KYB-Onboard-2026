export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  jwt: {
    access: {
      secret: process.env.JWT_ACCESS_SECRET || "dev-access-secret-change-me",
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "5m",
    },
    refresh: {
      secret: process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-change-me",
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
    },
    verify: {
      secret: process.env.JWT_VERIFY_SECRET || "dev-verify-secret-change-me",
      expiresIn: process.env.JWT_VERIFY_EXPIRES_IN || "10m",
    },
  },
} as const;
