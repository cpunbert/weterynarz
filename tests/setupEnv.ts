import os from "os";
import path from "path";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = `file:${path.join(os.tmpdir(), "vet-test.db")}`;
process.env.CORS_ORIGIN = "http://allowed.example";
process.env.API_KEYS = "test-api-key";
process.env.RATE_LIMIT_MAX = "10000";
