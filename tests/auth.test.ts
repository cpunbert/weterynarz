import request from "supertest";
import app from "../src/app";
import { api, resetDb, TEST_API_KEY } from "./helpers";

beforeEach(resetDb);

describe("API key authentication", () => {
  it("rejects requests without a key", async () => {
    const res = await request(app).get("/api/customers");

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("rejects an invalid key", async () => {
    const res = await request(app)
      .get("/api/customers")
      .set("X-API-Key", "definitely-wrong");

    expect(res.status).toBe(401);
  });

  it("accepts a valid X-API-Key header", async () => {
    const res = await api().get("/api/customers");

    expect(res.status).toBe(200);
  });

  it("accepts a valid bearer token", async () => {
    const res = await request(app)
      .get("/api/customers")
      .set("Authorization", `Bearer ${TEST_API_KEY}`);

    expect(res.status).toBe(200);
  });

  it("does not accept a key sent in the query string", async () => {
    const res = await request(app).get(`/api/customers?apiKey=${TEST_API_KEY}`);

    expect(res.status).toBe(401);
  });

  it("keeps the health check public", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
  });

  it("authenticates before parsing the body", async () => {
    const res = await request(app)
      .post("/api/customers")
      .set("Content-Type", "application/json")
      .send('{"broken":');

    expect(res.status).toBe(401);
  });

  it("accepts a lowercase bearer scheme", async () => {
    const res = await request(app)
      .get("/api/customers")
      .set("Authorization", `bearer ${TEST_API_KEY}`);

    expect(res.status).toBe(200);
  });
});
