export const settings = {
  appName: process.env.APP_NAME || "SUCCESS-ONLY CREDITS",
  appVersion: process.env.APP_VERSION || "1.0.0",
  brand: process.env.BRAND || "Cloud Dynasty Ω",
  environment: process.env.ENVIRONMENT || "development",
  port: Number(process.env.PORT || 3000),
  defaultReservationTtlSeconds: Number(process.env.DEFAULT_RESERVATION_TTL_SECONDS || 300),
  maxRetries: Number(process.env.MAX_RETRIES || 2),
  evaluationCostCredits: Number(process.env.EVALUATION_COST_CREDITS || 0.0),
  defaultProvider: process.env.DEFAULT_PROVIDER || "mock",
  providerTimeoutSeconds: Number(process.env.PROVIDER_TIMEOUT_SECONDS || 30),
  defaultSchemaStrict: process.env.DEFAULT_SCHEMA_STRICT !== "false",
};
