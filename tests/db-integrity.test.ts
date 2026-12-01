import { prisma } from "../src/database";
import { futureDate, makeCustomer, makePet, resetDb } from "./helpers";

beforeEach(resetDb);

describe("database constraints", () => {
  it("rejects an invalid appointment status", async () => {
    const customer = await makeCustomer();
    const pet = await makePet(customer.id);

    await expect(
      prisma.appointment.create({
        data: {
          appointmentDate: new Date(futureDate()),
          reason: "Checkup",
          status: "bogus",
          customerId: customer.id,
          petId: pet.id,
        },
      }),
    ).rejects.toThrow();
  });
});
