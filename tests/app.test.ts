import request from "supertest";
import app from "../src/app";
import { api } from "./helpers";

describe("application hardening", () => {
  it("serves a health check", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("OK");
  });

  it("serves a readiness check backed by the database", async () => {
    const res = await request(app).get("/ready");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("READY");
  });

  it("does not expose x-powered-by", async () => {
    const res = await request(app).get("/health");

    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("sets security headers", async () => {
    const res = await request(app).get("/health");

    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("allows the configured CORS origin", async () => {
    const res = await request(app)
      .get("/health")
      .set("Origin", "http://allowed.example");

    expect(res.headers["access-control-allow-origin"]).toBe(
      "http://allowed.example",
    );
  });

  it("does not allow an unconfigured CORS origin", async () => {
    const res = await request(app)
      .get("/health")
      .set("Origin", "https://evil.example");

    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("rejects malformed JSON with 400", async () => {
    const res = await api()
      .post("/api/customers")
      .set("Content-Type", "application/json")
      .send('{"broken":');

    expect(res.status).toBe(400);
  });

  it("rejects bodies larger than the limit with 413", async () => {
    const res = await api()
      .post("/api/customers")
      .send({ firstName: "x".repeat(200_000) });

    expect(res.status).toBe(413);
  });

  it("does not apply the API rate limiter to the health check", async () => {
    const health = await request(app).get("/health");
    expect(health.headers["ratelimit"]).toBeUndefined();

    const apiRes = await api().get("/api/customers");
    expect(apiRes.headers["ratelimit"]).toBeDefined();
  });

  it("returns 404 for unknown routes", async () => {
    const res = await api().get("/api/does-not-exist");

    expect(res.status).toBe(404);
  });
});
