import {
  Customer,
  CreateCustomerData,
  UpdateCustomerData,
} from "../models/customer.model";
import { Paginated, Pagination } from "../models/pagination.model";
import { ICustomerRepository } from "../repositories/customer.repository";
import { ConflictError, NotFoundError } from "../errors";
import { logger } from "../utils/logger";

export class CustomerService {
  constructor(private repository: ICustomerRepository) {}

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  async createCustomer(data: CreateCustomerData): Promise<Customer> {
    try {
      logger.info("Creating new customer");

      const email = this.normalizeEmail(data.email);
      const existingCustomer = await this.repository.findByEmail(email);
      if (existingCustomer) {
        throw new ConflictError("Customer with this email already exists");
      }

      return await this.repository.create({ ...data, email });
    } catch (error) {
      logger.error("Error creating customer:", error);
      throw error;
    }
  }

  async getCustomer(id: string): Promise<Customer> {
    try {
      logger.info("Fetching customer", { customerId: id });
      const customer = await this.repository.findById(id);

      if (!customer) {
        throw new NotFoundError("Customer not found");
      }

      return customer;
    } catch (error) {
      logger.error("Error fetching customer:", error);
      throw error;
    }
  }

  async getAllCustomers(pagination: Pagination): Promise<Paginated<Customer>> {
    try {
      logger.info("Fetching customers");
      const [data, total] = await Promise.all([
        this.repository.findAll(pagination),
        this.repository.count(),
      ]);
      return { data, total };
    } catch (error) {
      logger.error("Error fetching customers:", error);
      throw error;
    }
  }

  async updateCustomer(
    id: string,
    data: UpdateCustomerData,
  ): Promise<Customer> {
    try {
      logger.info("Updating customer", { customerId: id });

      const exists = await this.repository.findById(id);
      if (!exists) {
        throw new NotFoundError("Customer not found");
      }

      const normalizedData: UpdateCustomerData =
        data.email !== undefined
          ? { ...data, email: this.normalizeEmail(data.email) }
          : data;

      if (normalizedData.email && normalizedData.email !== exists.email) {
        const customerWithEmail = await this.repository.findByEmail(
          normalizedData.email,
        );
        if (customerWithEmail) {
          throw new ConflictError("Email already in use by another customer");
        }
      }

      const updated = await this.repository.update(id, normalizedData);
      if (!updated) {
        throw new NotFoundError("Customer not found");
      }

      return updated;
    } catch (error) {
      logger.error("Error updating customer:", error);
      throw error;
    }
  }

  async deleteCustomer(id: string): Promise<void> {
    try {
      logger.info("Deleting customer", { customerId: id });

      const exists = await this.repository.findById(id);
      if (!exists) {
        throw new NotFoundError("Customer not found");
      }

      const deleted = await this.repository.delete(id);
      if (!deleted) {
        throw new NotFoundError("Customer not found");
      }
    } catch (error) {
      logger.error("Error deleting customer:", error);
      throw error;
    }
  }
}
