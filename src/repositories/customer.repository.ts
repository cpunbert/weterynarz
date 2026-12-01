import { PrismaClient, Customer as PrismaCustomer } from "@prisma/client";
import {
  Customer,
  CreateCustomerData,
  UpdateCustomerData,
} from "../models/customer.model";
import { DEFAULT_LIMIT, Pagination } from "../models/pagination.model";

export interface ICustomerRepository {
  create(data: CreateCustomerData): Promise<Customer>;
  findById(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  findAll(pagination?: Pagination): Promise<Customer[]>;
  count(): Promise<number>;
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

  async findAll(
    pagination: Pagination = { limit: DEFAULT_LIMIT, offset: 0 },
  ): Promise<Customer[]> {
    const prismaCustomers = await this.prisma.customer.findMany({
      skip: pagination.offset,
      take: pagination.limit,
      orderBy: { createdAt: "desc" },
    });
    return prismaCustomers.map((customer) => this.toDomain(customer));
  }

  async count(): Promise<number> {
    return this.prisma.customer.count();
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
