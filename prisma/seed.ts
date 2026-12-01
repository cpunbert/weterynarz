import "dotenv/config";
import { prisma } from "../src/database";

async function upsertCustomer(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}) {
  return prisma.customer.upsert({
    where: { email: data.email },
    update: {},
    create: data,
  });
}

async function upsertPet(data: {
  name: string;
  species: string;
  breed?: string;
  customerId: string;
}) {
  const existing = await prisma.pet.findFirst({
    where: { name: data.name, customerId: data.customerId },
  });
  if (existing) return existing;

  return prisma.pet.create({ data });
}

async function main() {
  const jan = await upsertCustomer({
    firstName: "Jan",
    lastName: "Kowalski",
    email: "jan.kowalski@example.com",
    phone: "+48111111111",
  });

  const anna = await upsertCustomer({
    firstName: "Anna",
    lastName: "Nowak",
    email: "anna.nowak@example.com",
    phone: "+48222222222",
  });

  const burek = await upsertPet({
    name: "Burek",
    species: "dog",
    breed: "Mixed",
    customerId: jan.id,
  });

  const filemon = await upsertPet({
    name: "Filemon",
    species: "cat",
    breed: "European Shorthair",
    customerId: anna.id,
  });

  const appointmentDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const existingAppointment = await prisma.appointment.findFirst({
    where: { petId: burek.id, customerId: jan.id, reason: "Vaccination" },
  });

  if (!existingAppointment) {
    await prisma.appointment.create({
      data: {
        appointmentDate,
        reason: "Vaccination",
        notes: "Annual booster",
        status: "scheduled",
        petId: burek.id,
        customerId: jan.id,
      },
    });
  }

  console.log("Seed complete:");
  console.log({
    customers: [jan.email, anna.email],
    pets: [burek.name, filemon.name],
  });
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
