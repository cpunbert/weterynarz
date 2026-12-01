import { readDbPath } from "./dbPath";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = `file:${readDbPath()}`;
process.env.CORS_ORIGIN = "http://allowed.example";
process.env.API_KEYS = "test-api-key";
process.env.RATE_LIMIT_MAX = "10000";
process.env.LOG_LEVEL = "silent";
