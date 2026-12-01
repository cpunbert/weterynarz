import { randomUUID } from "crypto";
import { prisma } from "../src/database";
import { api, makeCustomer, makePet, resetDb, uniqueEmail } from "./helpers";

beforeEach(resetDb);

const validCustomer = () => ({
  firstName: "Jan",
  lastName: "Kowalski",
  email: uniqueEmail("jan"),
  phone: "+48123456789",
});

describe("POST /api/customers", () => {
  it("creates a customer", async () => {
    const payload = validCustomer();

    const res = await api().post("/api/customers").send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      phone: payload.phone,
    });
    expect(res.body.data.id).toBeDefined();
  });

  it("rejects missing required fields", async () => {
    const res = await api().post("/api/customers").send({ firstName: "Jan" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects an invalid email", async () => {
    const res = await api()
      .post("/api/customers")
      .send({ ...validCustomer(), email: "not-an-email" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects unknown fields to prevent mass assignment", async () => {
    const res = await api()
      .post("/api/customers")
      .send({ ...validCustomer(), id: randomUUID(), createdAt: new Date() });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects a duplicate email with 409", async () => {
    const payload = validCustomer();
    await api().post("/api/customers").send(payload).expect(201);

    const res = await api().post("/api/customers").send(payload);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it("normalizes emails to lowercase", async () => {
    const res = await api()
      .post("/api/customers")
      .send({ ...validCustomer(), email: "Jan@Example.COM" });

    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe("jan@example.com");
  });

  it("treats emails case-insensitively as duplicates", async () => {
    await api()
      .post("/api/customers")
      .send({ ...validCustomer(), email: "Jan@Example.COM" })
      .expect(201);

    const res = await api()
      .post("/api/customers")
      .send({ ...validCustomer(), email: "jan@example.com" });

    expect(res.status).toBe(409);
  });

  it("accepts common phone formats", async () => {
    const dotted = await api()
      .post("/api/customers")
      .send({ ...validCustomer(), phone: "+1.555.123.4567" });

    const spaced = await api()
      .post("/api/customers")
      .send({
        ...validCustomer(),
        email: uniqueEmail(),
        phone: "+1 (555) 123-4567",
      });

    expect(dotted.status).toBe(201);
    expect(spaced.status).toBe(201);
  });
});

describe("GET /api/customers", () => {
  it("lists customers", async () => {
    await makeCustomer();

    const res = await api().get("/api/customers");

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
  });

  it("paginates customers and reports the total", async () => {
    await makeCustomer();
    await makeCustomer();
    await makeCustomer();

    const first = await api().get("/api/customers?limit=2&offset=0");

    expect(first.status).toBe(200);
    expect(first.body.count).toBe(2);
    expect(first.body.total).toBe(3);

    const second = await api().get("/api/customers?limit=2&offset=2");

    expect(second.status).toBe(200);
    expect(second.body.count).toBe(1);
    expect(second.body.total).toBe(3);
  });

  it("rejects an invalid limit", async () => {
    const zero = await api().get("/api/customers?limit=0");
    const tooLarge = await api().get("/api/customers?limit=501");
    const notNumber = await api().get("/api/customers?limit=abc");

    expect(zero.status).toBe(400);
    expect(tooLarge.status).toBe(400);
    expect(notNumber.status).toBe(400);
  });

  it("rejects an invalid offset", async () => {
    const res = await api().get("/api/customers?offset=-1");

    expect(res.status).toBe(400);
  });

  it("rejects unknown query parameters", async () => {
    const res = await api().get("/api/customers?unexpected=1");

    expect(res.status).toBe(400);
  });

  it("returns 404 for a missing customer", async () => {
    const res = await api().get(`/api/customers/${randomUUID()}`);

    expect(res.status).toBe(404);
  });
});

describe("PUT /api/customers/:id", () => {
  it("updates a customer", async () => {
    const customer = await makeCustomer();

    const res = await api()
      .put(`/api/customers/${customer.id}`)
      .send({ phone: "+48999999999" });

    expect(res.status).toBe(200);
    expect(res.body.data.phone).toBe("+48999999999");
  });

  it("rejects unknown fields", async () => {
    const customer = await makeCustomer();

    const res = await api()
      .put(`/api/customers/${customer.id}`)
      .send({ id: randomUUID() });

    expect(res.status).toBe(400);
  });

  it("rejects taking an email that is already used", async () => {
    const first = await makeCustomer();
    const second = await makeCustomer();

    const res = await api()
      .put(`/api/customers/${second.id}`)
      .send({ email: first.email });

    expect(res.status).toBe(409);
  });

  it("returns 404 for a missing customer", async () => {
    const res = await api()
      .put(`/api/customers/${randomUUID()}`)
      .send({ phone: "+48999999999" });

    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/customers/:id", () => {
  it("deletes a customer", async () => {
    const customer = await makeCustomer();

    const res = await api().delete(`/api/customers/${customer.id}`);

    expect(res.status).toBe(200);
    expect(await prisma.customer.count()).toBe(0);
  });

  it("returns 404 for a missing customer", async () => {
    const res = await api().delete(`/api/customers/${randomUUID()}`);

    expect(res.status).toBe(404);
  });

  it("returns 409 when the customer still has pets", async () => {
    const customer = await makeCustomer();
    await makePet(customer.id);

    const res = await api().delete(`/api/customers/${customer.id}`);

    expect(res.status).toBe(409);
  });
});
