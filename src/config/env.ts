function readInt(
  name: string,
  fallback: number,
  min: number,
  max: number,
): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;

  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(
      `${name} must be an integer between ${min} and ${max} (got "${raw}")`,
    );
  }

  return value;
}

function readList(name: string): string[] {
  return (process.env[name] ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: readInt("PORT", 3000, 1, 65535),
  databaseUrl: process.env.DATABASE_URL || "file:./dev.db",
  corsOrigins: readList("CORS_ORIGIN"),
  apiKeys: readList("API_KEYS"),
  trustProxy: process.env.TRUST_PROXY === "true",
  jsonBodyLimit: process.env.JSON_BODY_LIMIT || "100kb",
  rateLimitMax: readInt("RATE_LIMIT_MAX", 100, 1, 1_000_000),
};
