import {
  Customer,
  CreateCustomerData,
  UpdateCustomerData,
} from "../models/customer.model";
import { ICustomerRepository } from "../repositories/customer.repository";
import { logger } from "../utils/logger";

export class CustomerService {
  constructor(private repository: ICustomerRepository) {}

  async createCustomer(data: CreateCustomerData): Promise<Customer> {
    try {
      logger.info("Creating new customer", { email: data.email });

      // Sprawdź czy email już istnieje
      const existingCustomer = await this.repository.findByEmail(data.email);
      if (existingCustomer) {
        throw new Error("Customer with this email already exists");
      }

      return await this.repository.create(data);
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
        throw new Error("Customer not found");
      }

      return customer;
    } catch (error) {
      logger.error("Error fetching customer:", error);
      throw error;
    }
  }

  async getAllCustomers(): Promise<Customer[]> {
    try {
      logger.info("Fetching all customers");
      return await this.repository.findAll();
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
        throw new Error("Customer not found");
      }

      // Jeśli zmieniamy email, sprawdź czy nowy email nie jest już zajęty
      if (data.email && data.email !== exists.email) {
        const customerWithEmail = await this.repository.findByEmail(data.email);
        if (customerWithEmail) {
          throw new Error("Email already in use by another customer");
        }
      }

      const updated = await this.repository.update(id, data);
      if (!updated) {
        throw new Error("Failed to update customer");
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
        throw new Error("Customer not found");
      }

      const deleted = await this.repository.delete(id);
      if (!deleted) {
        throw new Error("Failed to delete customer");
      }
    } catch (error) {
      logger.error("Error deleting customer:", error);
      throw error;
    }
  }
}
