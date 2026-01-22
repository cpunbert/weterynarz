import { Pet, CreatePetData, UpdatePetData } from "../models/pet.model";
import { IPetRepository } from "../repositories/pet.repository";
import { logger } from "../utils/logger";

export class PetService {
  constructor(private repository: IPetRepository) {}

  async createPet(data: CreatePetData): Promise<Pet> {
    try {
      logger.info("Creating new pet", {
        name: data.name,
        customerId: data.customerId,
      });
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
        throw new Error("Pet not found");
      }

      return pet;
    } catch (error) {
      logger.error("Error fetching pet:", error);
      throw error;
    }
  }

  async getAllPets(): Promise<Pet[]> {
    try {
      logger.info("Fetching all pets");
      return await this.repository.findAll();
    } catch (error) {
      logger.error("Error fetching all pets:", error);
      throw error;
    }
  }

  async getPetsByCustomer(customerId: string): Promise<Pet[]> {
    try {
      logger.info("Fetching pets by customer", { customerId });
      return await this.repository.findAllByCustomerId(customerId);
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
        throw new Error("Pet not found");
      }

      const updated = await this.repository.update(id, data);
      if (!updated) {
        throw new Error("Failed to update pet");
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
        throw new Error("Pet not found");
      }

      const deleted = await this.repository.delete(id);
      if (!deleted) {
        throw new Error("Failed to delete pet");
      }
    } catch (error) {
      logger.error("Error deleting pet:", error);
      throw error;
    }
  }
}
