import { PrismaClient, Customer as PrismaCustomer } from "@prisma/client";
import {
  Customer,
  CreateCustomerData,
  UpdateCustomerData,
} from "../models/customer.model";

export interface ICustomerRepository {
  create(data: CreateCustomerData): Promise<Customer>;
  findById(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  findAll(): Promise<Customer[]>;
  update(id: string, data: UpdateCustomerData): Promise<Customer | null>;
  delete(id: string): Promise<boolean>;
}

export class PrismaCustomerRepository implements ICustomerRepository {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  private toDomain(prismaCustomer: PrismaCustomer): Customer {
    return {
      id: prismaCustomer.id,
      firstName: prismaCustomer.firstName,
      lastName: prismaCustomer.lastName,
      email: prismaCustomer.email,
      phone: prismaCustomer.phone,
      createdAt: prismaCustomer.createdAt,
      updatedAt: prismaCustomer.updatedAt,
    };
  }

  async create(data: CreateCustomerData): Promise<Customer> {
    const prismaCustomer = await this.prisma.customer.create({
      data,
    });
    return this.toDomain(prismaCustomer);
  }

  async findById(id: string): Promise<Customer | null> {
    const prismaCustomer = await this.prisma.customer.findUnique({
      where: { id },
    });
    return prismaCustomer ? this.toDomain(prismaCustomer) : null;
  }

  async findByEmail(email: string): Promise<Customer | null> {
    const prismaCustomer = await this.prisma.customer.findUnique({
      where: { email },
    });
    return prismaCustomer ? this.toDomain(prismaCustomer) : null;
  }

  async findAll(): Promise<Customer[]> {
    const prismaCustomers = await this.prisma.customer.findMany();
    return prismaCustomers.map(this.toDomain);
  }

  async update(id: string, data: UpdateCustomerData): Promise<Customer | null> {
    try {
      const prismaCustomer = await this.prisma.customer.update({
        where: { id },
        data,
      });
      return this.toDomain(prismaCustomer);
    } catch (error: any) {
      if (error.code === "P2025") {
        return null;
      }
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.customer.delete({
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
