import { randomUUID } from "crypto";
import supertest, { Test } from "supertest";
import app from "../src/app";
import { prisma } from "../src/database";
import { CreateCustomerData } from "../src/models/customer.model";

export const TEST_API_KEY = "test-api-key";

/** Supertest client that sends the shared API key used by the test env. */
export function api() {
  const agent = supertest(app);
  const withKey = (test: Test): Test => test.set("X-API-Key", TEST_API_KEY);

  return {
    get: (url: string) => withKey(agent.get(url)),
    post: (url: string) => withKey(agent.post(url)),
    put: (url: string) => withKey(agent.put(url)),
    patch: (url: string) => withKey(agent.patch(url)),
    delete: (url: string) => withKey(agent.delete(url)),
  };
}

export async function resetDb(): Promise<void> {
  await prisma.appointment.deleteMany();
  await prisma.pet.deleteMany();
  await prisma.customer.deleteMany();
}

export function uniqueEmail(prefix = "owner"): string {
  return `${prefix}-${randomUUID()}@example.com`;
}

export function futureDate(minutesFromNow = 60 * 24): string {
  return new Date(Date.now() + minutesFromNow * 60 * 1000).toISOString();
}

export async function makeCustomer(
  overrides: Partial<CreateCustomerData> = {},
) {
  return prisma.customer.create({
    data: {
      firstName: "Test",
      lastName: "Owner",
      email: uniqueEmail(),
      phone: "+48100000000",
      ...overrides,
    },
  });
}

export async function makePet(
  customerId: string,
  overrides: Record<string, unknown> = {},
) {
  return prisma.pet.create({
    data: {
      name: "Rex",
      species: "dog",
      customerId,
      ...overrides,
    },
  });
}

export async function makeAppointment(
  customerId: string,
  petId: string,
  overrides: Record<string, unknown> = {},
) {
  return prisma.appointment.create({
    data: {
      appointmentDate: new Date(futureDate()),
      reason: "Checkup",
      status: "scheduled",
      customerId,
      petId,
      ...overrides,
    },
  });
}
