import { randomUUID } from "crypto";
import { prisma } from "../src/database";
import { api, makeCustomer, makePet, resetDb } from "./helpers";

beforeEach(resetDb);

describe("POST /api/pets", () => {
  it("creates a pet for an existing customer", async () => {
    const customer = await makeCustomer();

    const res = await api().post("/api/pets").send({
      name: "Burek",
      species: "dog",
      breed: "Mixed",
      customerId: customer.id,
    });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      name: "Burek",
      species: "dog",
      customerId: customer.id,
    });
    expect(res.body.data.id).toBeDefined();
  });

  it("rejects missing required fields", async () => {
    const res = await api().post("/api/pets").send({ name: "Burek" });

    expect(res.status).toBe(400);
  });

  it("rejects a malformed customerId", async () => {
    const res = await api().post("/api/pets").send({
      name: "Burek",
      species: "dog",
      customerId: "123",
    });

    expect(res.status).toBe(400);
  });

  it("rejects unknown fields to prevent mass assignment", async () => {
    const customer = await makeCustomer();

    const res = await api().post("/api/pets").send({
      name: "Burek",
      species: "dog",
      customerId: customer.id,
      createdAt: new Date(),
    });

    expect(res.status).toBe(400);
  });

  it("rejects a customer that does not exist", async () => {
    const res = await api().post("/api/pets").send({
      name: "Burek",
      species: "dog",
      customerId: randomUUID(),
    });

    expect(res.status).toBe(400);
  });
});

describe("GET /api/pets/:id", () => {
  it("returns 404 for a missing pet", async () => {
    const res = await api().get(`/api/pets/${randomUUID()}`);

    expect(res.status).toBe(404);
  });
});

describe("GET /api/pets", () => {
  it("paginates pets and reports the total", async () => {
    const customer = await makeCustomer();
    await makePet(customer.id, { name: "One" });
    await makePet(customer.id, { name: "Two" });
    await makePet(customer.id, { name: "Three" });

    const res = await api().get("/api/pets?limit=2&offset=0");

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
    expect(res.body.total).toBe(3);
  });
});

describe("GET /api/pets/customer/:customerId", () => {
  it("lists the pets of a customer", async () => {
    const customer = await makeCustomer();
    await api().post("/api/pets").send({
      name: "Burek",
      species: "dog",
      customerId: customer.id,
    });

    const res = await api().get(`/api/pets/customer/${customer.id}`);

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
  });

  it("returns 404 for a customer that does not exist", async () => {
    const res = await api().get(`/api/pets/customer/${randomUUID()}`);

    expect(res.status).toBe(404);
  });
});

describe("PUT /api/pets/:id", () => {
  it("updates a pet", async () => {
    const customer = await makeCustomer();
    const created = await api().post("/api/pets").send({
      name: "Burek",
      species: "dog",
      customerId: customer.id,
    });

    const res = await api()
      .put(`/api/pets/${created.body.data.id}`)
      .send({ name: "Burek II" });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Burek II");
  });

  it("rejects unknown fields", async () => {
    const customer = await makeCustomer();
    const created = await api().post("/api/pets").send({
      name: "Burek",
      species: "dog",
      customerId: customer.id,
    });

    const res = await api()
      .put(`/api/pets/${created.body.data.id}`)
      .send({ id: randomUUID() });

    expect(res.status).toBe(400);
  });

  it("returns 404 for a missing pet", async () => {
    const res = await api()
      .put(`/api/pets/${randomUUID()}`)
      .send({ name: "Burek II" });

    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/pets/:id", () => {
  it("deletes a pet", async () => {
    const customer = await makeCustomer();
    const created = await api().post("/api/pets").send({
      name: "Burek",
      species: "dog",
      customerId: customer.id,
    });

    await api().delete(`/api/pets/${created.body.data.id}`).expect(200);
  });

  it("returns 404 for a missing pet", async () => {
    const res = await api().delete(`/api/pets/${randomUUID()}`);

    expect(res.status).toBe(404);
    expect(await prisma.pet.count()).toBe(0);
  });
});
