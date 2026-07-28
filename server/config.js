import "dotenv/config";

export const config = {
  port: Number(process.env.PORT) || 3001,
  nodeEnv: process.env.NODE_ENV || "development",

  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || "",
    model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
  },

  amazon: {
    clientId: process.env.AMAZON_LWA_CLIENT_ID || "",
    clientSecret: process.env.AMAZON_LWA_CLIENT_SECRET || "",
    refreshToken: process.env.AMAZON_REFRESH_TOKEN || "",
    sellerId: process.env.AMAZON_SELLER_ID || "",
    marketplaceId: process.env.AMAZON_MARKETPLACE_ID || "ATVPDKIKX0DER",
    region: process.env.AMAZON_REGION || "na",
  },
};

export function isAmazonConfigured() {
  const { clientId, clientSecret, refreshToken } = config.amazon;
  return Boolean(clientId && clientSecret && refreshToken);
}

export function isAiConfigured() {
  return Boolean(config.anthropic.apiKey);
}
