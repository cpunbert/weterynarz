import { Pet, CreatePetData, UpdatePetData } from "../models/pet.model";
import { Paginated, Pagination } from "../models/pagination.model";
import { IPetRepository } from "../repositories/pet.repository";
import { ICustomerRepository } from "../repositories/customer.repository";
import { NotFoundError, ValidationError } from "../errors";
import { logger } from "../utils/logger";

export class PetService {
  constructor(
    private repository: IPetRepository,
    private customerRepository: ICustomerRepository,
  ) {}

  async createPet(data: CreatePetData): Promise<Pet> {
    try {
      logger.info("Creating new pet", {
        name: data.name,
        customerId: data.customerId,
      });

      const customer = await this.customerRepository.findById(data.customerId);
      if (!customer) {
        throw new ValidationError("Customer not found");
      }

      return await this.repository.create(data);
    } catch (error) {
      logger.error("Error creating pet:", error);
      throw error;
    }
  }

  async getPet(id: string): Promise<Pet> {
    try {
      logger.info("Fetching pet", { petId: id });
      const pet = await this.repository.findById(id);

      if (!pet) {
        throw new NotFoundError("Pet not found");
      }

      return pet;
    } catch (error) {
      logger.error("Error fetching pet:", error);
      throw error;
    }
  }

  async getAllPets(pagination: Pagination): Promise<Paginated<Pet>> {
    try {
      logger.info("Fetching pets");
      const [data, total] = await Promise.all([
        this.repository.findAll(pagination),
        this.repository.count(),
      ]);
      return { data, total };
    } catch (error) {
      logger.error("Error fetching all pets:", error);
      throw error;
    }
  }

  async getPetsByCustomer(
    customerId: string,
    pagination: Pagination,
  ): Promise<Paginated<Pet>> {
    try {
      logger.info("Fetching pets by customer", { customerId });

      const customer = await this.customerRepository.findById(customerId);
      if (!customer) {
        throw new NotFoundError("Customer not found");
      }

      const [data, total] = await Promise.all([
        this.repository.findAllByCustomerId(customerId, pagination),
        this.repository.countByCustomerId(customerId),
      ]);
      return { data, total };
    } catch (error) {
      logger.error("Error fetching pets by customer:", error);
      throw error;
    }
  }

  async updatePet(id: string, data: UpdatePetData): Promise<Pet> {
    try {
      logger.info("Updating pet", { petId: id });

      const exists = await this.repository.findById(id);
      if (!exists) {
        throw new NotFoundError("Pet not found");
      }

      const updated = await this.repository.update(id, data);
      if (!updated) {
        throw new NotFoundError("Pet not found");
      }

      return updated;
    } catch (error) {
      logger.error("Error updating pet:", error);
      throw error;
    }
  }

  async deletePet(id: string): Promise<void> {
    try {
      logger.info("Deleting pet", { petId: id });

      const exists = await this.repository.findById(id);
      if (!exists) {
        throw new NotFoundError("Pet not found");
      }

      const deleted = await this.repository.delete(id);
      if (!deleted) {
        throw new NotFoundError("Pet not found");
      }
    } catch (error) {
      logger.error("Error deleting pet:", error);
      throw error;
    }
  }
}
