import { randomUUID } from "crypto";
import { futureDate, api, makeCustomer, makePet, resetDb } from "./helpers";

beforeEach(resetDb);

async function bookingSetup() {
  const customer = await makeCustomer();
  const pet = await makePet(customer.id);
  return { customer, pet };
}

function validAppointment(customerId: string, petId: string) {
  return {
    appointmentDate: futureDate(),
    reason: "Annual checkup",
    customerId,
    petId,
  };
}

describe("POST /api/appointments", () => {
  it("creates an appointment", async () => {
    const { customer, pet } = await bookingSetup();

    const res = await api()
      .post("/api/appointments")
      .send(validAppointment(customer.id, pet.id));

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      customerId: customer.id,
      petId: pet.id,
      status: "scheduled",
    });
  });

  it("rejects missing required fields", async () => {
    const res = await api()
      .post("/api/appointments")
      .send({ reason: "Annual checkup" });

    expect(res.status).toBe(400);
  });

  it("rejects a date in the past", async () => {
    const { customer, pet } = await bookingSetup();

    const res = await api()
      .post("/api/appointments")
      .send({
        ...validAppointment(customer.id, pet.id),
        appointmentDate: new Date(Date.now() - 60_000).toISOString(),
      });

    expect(res.status).toBe(400);
  });

  it("rejects an invalid status", async () => {
    const { customer, pet } = await bookingSetup();

    const res = await api()
      .post("/api/appointments")
      .send({
        ...validAppointment(customer.id, pet.id),
        status: "not-a-status",
      });

    expect(res.status).toBe(400);
  });

  it("rejects a non-scheduled status on create", async () => {
    const { customer, pet } = await bookingSetup();

    const res = await api()
      .post("/api/appointments")
      .send({
        ...validAppointment(customer.id, pet.id),
        status: "completed",
      });

    expect(res.status).toBe(400);
  });

  it("rejects unknown fields to prevent mass assignment", async () => {
    const { customer, pet } = await bookingSetup();

    const res = await api()
      .post("/api/appointments")
      .send({
        ...validAppointment(customer.id, pet.id),
        id: randomUUID(),
      });

    expect(res.status).toBe(400);
  });

  it("rejects a pet that belongs to another customer", async () => {
    const first = await bookingSetup();
    const second = await bookingSetup();

    const res = await api()
      .post("/api/appointments")
      .send(validAppointment(first.customer.id, second.pet.id));

    expect(res.status).toBe(400);
  });

  it("returns 404 for a pet that does not exist", async () => {
    const { customer } = await bookingSetup();

    const res = await api()
      .post("/api/appointments")
      .send(validAppointment(customer.id, randomUUID()));

    expect(res.status).toBe(404);
  });

  it("rejects a second booking for the same pet within 30 minutes", async () => {
    const { customer, pet } = await bookingSetup();
    const date = new Date(futureDate());
    const payload = {
      appointmentDate: date.toISOString(),
      reason: "Annual checkup",
      customerId: customer.id,
      petId: pet.id,
    };

    await api().post("/api/appointments").send(payload).expect(201);

    const res = await api()
      .post("/api/appointments")
      .send({
        ...payload,
        appointmentDate: new Date(date.getTime() + 10 * 60_000).toISOString(),
      });

    expect(res.status).toBe(409);
  });

  it("allows the same time for a different customer and pet", async () => {
    const first = await bookingSetup();
    const second = await bookingSetup();
    const date = new Date(futureDate()).toISOString();

    await api()
      .post("/api/appointments")
      .send({
        appointmentDate: date,
        reason: "Annual checkup",
        customerId: first.customer.id,
        petId: first.pet.id,
      })
      .expect(201);

    const res = await api().post("/api/appointments").send({
      appointmentDate: date,
      reason: "Annual checkup",
      customerId: second.customer.id,
      petId: second.pet.id,
    });

    expect(res.status).toBe(201);
  });
});

describe("GET /api/appointments", () => {
  it("rejects an invalid startDate", async () => {
    const res = await api().get("/api/appointments?startDate=not-a-date");

    expect(res.status).toBe(400);
  });

  it("rejects an invalid status filter", async () => {
    const res = await api().get("/api/appointments?status=bogus");

    expect(res.status).toBe(400);
  });

  it("rejects a non-UUID petId filter", async () => {
    const res = await api().get("/api/appointments?petId=123");

    expect(res.status).toBe(400);
  });

  it("rejects an inverted date range", async () => {
    const start = new Date(futureDate(60 * 24 * 2)).toISOString();
    const end = new Date(futureDate(60 * 24)).toISOString();

    const res = await api().get(
      `/api/appointments?startDate=${start}&endDate=${end}`,
    );

    expect(res.status).toBe(400);
  });

  it("paginates appointments and reports the total", async () => {
    const first = await bookingSetup();
    const second = await bookingSetup();

    await api()
      .post("/api/appointments")
      .send(validAppointment(first.customer.id, first.pet.id))
      .expect(201);
    await api()
      .post("/api/appointments")
      .send(validAppointment(second.customer.id, second.pet.id))
      .expect(201);

    const res = await api().get("/api/appointments?limit=1&offset=0");

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.total).toBe(2);
  });
});

describe("GET /api/appointments/:id", () => {
  it("returns 404 for a missing appointment", async () => {
    const res = await api().get(`/api/appointments/${randomUUID()}`);

    expect(res.status).toBe(404);
  });
});

describe("PUT /api/appointments/:id", () => {
  it("rejects unknown fields", async () => {
    const { customer, pet } = await bookingSetup();
    const created = await api()
      .post("/api/appointments")
      .send(validAppointment(customer.id, pet.id));

    const res = await api()
      .put(`/api/appointments/${created.body.data.id}`)
      .send({ id: randomUUID() });

    expect(res.status).toBe(400);
  });

  it("rejects moving an appointment into the past", async () => {
    const { customer, pet } = await bookingSetup();
    const created = await api()
      .post("/api/appointments")
      .send(validAppointment(customer.id, pet.id));

    const res = await api()
      .put(`/api/appointments/${created.body.data.id}`)
      .send({ appointmentDate: new Date(Date.now() - 60_000).toISOString() });

    expect(res.status).toBe(400);
  });

  it("rejects changing the pet of an appointment", async () => {
    const { customer, pet } = await bookingSetup();
    const other = await bookingSetup();
    const created = await api()
      .post("/api/appointments")
      .send(validAppointment(customer.id, pet.id));

    const res = await api()
      .put(`/api/appointments/${created.body.data.id}`)
      .send({ petId: other.pet.id });

    expect(res.status).toBe(400);
  });

  it("rejects changing the customer of an appointment", async () => {
    const { customer, pet } = await bookingSetup();
    const other = await bookingSetup();
    const created = await api()
      .post("/api/appointments")
      .send(validAppointment(customer.id, pet.id));

    const res = await api()
      .put(`/api/appointments/${created.body.data.id}`)
      .send({ customerId: other.customer.id });

    expect(res.status).toBe(400);
  });

  it("rejects a date change that conflicts with another appointment", async () => {
    const { customer, pet } = await bookingSetup();
    const base = new Date(futureDate());

    await api()
      .post("/api/appointments")
      .send({
        appointmentDate: base.toISOString(),
        reason: "Annual checkup",
        customerId: customer.id,
        petId: pet.id,
      })
      .expect(201);

    const created = await api()
      .post("/api/appointments")
      .send({
        appointmentDate: new Date(base.getTime() + 60 * 60_000).toISOString(),
        reason: "Annual checkup",
        customerId: customer.id,
        petId: pet.id,
      })
      .expect(201);

    const res = await api()
      .put(`/api/appointments/${created.body.data.id}`)
      .send({
        appointmentDate: new Date(base.getTime() + 10 * 60_000).toISOString(),
      });

    expect(res.status).toBe(409);
  });

  it("updates notes without changing the date", async () => {
    const { customer, pet } = await bookingSetup();
    const created = await api()
      .post("/api/appointments")
      .send(validAppointment(customer.id, pet.id));

    const res = await api()
      .put(`/api/appointments/${created.body.data.id}`)
      .send({ notes: "Bring previous records" });

    expect(res.status).toBe(200);
    expect(res.body.data.notes).toBe("Bring previous records");
  });
});

describe("PATCH /api/appointments/:id/cancel", () => {
  it("cancels an appointment", async () => {
    const { customer, pet } = await bookingSetup();
    const created = await api()
      .post("/api/appointments")
      .send(validAppointment(customer.id, pet.id));

    const res = await api().patch(
      `/api/appointments/${created.body.data.id}/cancel`,
    );

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("cancelled");
  });
});
