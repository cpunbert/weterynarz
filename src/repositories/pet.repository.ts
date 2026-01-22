import { PrismaClient, Pet as PrismaPet } from "@prisma/client";
import { Pet, CreatePetData, UpdatePetData } from "../models/pet.model";

export interface IPetRepository {
  create(data: CreatePetData): Promise<Pet>;
  findById(id: string): Promise<Pet | null>;
  findAll(): Promise<Pet[]>;
  findAllByCustomerId(customerId: string): Promise<Pet[]>;
  update(id: string, data: UpdatePetData): Promise<Pet | null>;
  delete(id: string): Promise<boolean>;
}

export class PrismaPetRepository implements IPetRepository {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  private toDomain(prismaPet: PrismaPet): Pet {
    return {
      id: prismaPet.id,
      name: prismaPet.name,
      species: prismaPet.species,
      breed: prismaPet.breed || undefined,
      birthDate: prismaPet.birthDate || undefined,
      customerId: prismaPet.customerId,
      createdAt: prismaPet.createdAt,
      updatedAt: prismaPet.updatedAt,
    };
  }

  async create(data: CreatePetData): Promise<Pet> {
    const prismaPet = await this.prisma.pet.create({
      data,
    });
    return this.toDomain(prismaPet);
  }

  async findById(id: string): Promise<Pet | null> {
    const prismaPet = await this.prisma.pet.findUnique({
      where: { id },
    });
    return prismaPet ? this.toDomain(prismaPet) : null;
  }

  async findAll(): Promise<Pet[]> {
    const prismaPets = await this.prisma.pet.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    return prismaPets.map(this.toDomain);
  }

  async findAllByCustomerId(customerId: string): Promise<Pet[]> {
    const prismaPets = await this.prisma.pet.findMany({
      where: { customerId },
    });
    return prismaPets.map(this.toDomain);
  }

  async update(id: string, data: UpdatePetData): Promise<Pet | null> {
    try {
      const prismaPet = await this.prisma.pet.update({
        where: { id },
        data,
      });
      return this.toDomain(prismaPet);
    } catch (error: any) {
      if (error.code === "P2025") {
        return null;
      }
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.pet.delete({
        where: { id },
      });
      return true;
    } catch (error: any) {
      if (error.code === "P2025") {
        return false;
      }
      throw error;
    }
  }
}
