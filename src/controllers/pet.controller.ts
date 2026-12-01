import { Request, Response, NextFunction } from "express";
import { PetService } from "../services/pet.service";
import { UpdatePetData } from "../models/pet.model";
import { paginationFrom } from "../middleware/validation.middleware";
import { logger } from "../utils/logger";

export class PetController {
  constructor(private petService: PetService) {}

  createPet = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { name, species, breed, birthDate, customerId } = req.body;
      const pet = await this.petService.createPet({
        name,
        species,
        breed,
        birthDate: birthDate ? new Date(birthDate) : undefined,
        customerId,
      });

      res.status(201).json({
        success: true,
        message: "Pet created successfully",
        data: pet,
      });
    } catch (error) {
      logger.error("Controller error - createPet:", error);
      next(error);
    }
  };

  getPet = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const pet = await this.petService.getPet(id);

      res.status(200).json({
        success: true,
        data: pet,
      });
    } catch (error) {
      logger.error("Controller error - getPet:", error);
      next(error);
    }
  };

  getAllPets = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { data, total } = await this.petService.getAllPets(
        paginationFrom(req),
      );

      res.status(200).json({
        success: true,
        count: data.length,
        total,
        data,
      });
    } catch (error) {
      logger.error("Controller error - getAllPets:", error);
      next(error);
    }
  };

  getPetsByCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { customerId } = req.params;
      const { data, total } = await this.petService.getPetsByCustomer(
        customerId,
        paginationFrom(req),
      );

      res.status(200).json({
        success: true,
        count: data.length,
        total,
        data,
      });
    } catch (error) {
      logger.error("Controller error - getPetsByCustomer:", error);
      next(error);
    }
  };

  updatePet = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, species, breed, birthDate } = req.body;

      const data: UpdatePetData = {};
      if (name !== undefined) data.name = name;
      if (species !== undefined) data.species = species;
      if (breed !== undefined) data.breed = breed;
      if (birthDate !== undefined) data.birthDate = new Date(birthDate);

      const pet = await this.petService.updatePet(id, data);

      res.status(200).json({
        success: true,
        message: "Pet updated successfully",
        data: pet,
      });
    } catch (error) {
      logger.error("Controller error - updatePet:", error);
      next(error);
    }
  };

  deletePet = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      await this.petService.deletePet(id);

      res.status(200).json({
        success: true,
        message: "Pet deleted successfully",
      });
    } catch (error) {
      logger.error("Controller error - deletePet:", error);
      next(error);
    }
  };
}
