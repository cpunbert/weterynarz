import { Request, Response, NextFunction } from "express";
import { PetService } from "../services/pet.service";
import { logger } from "../utils/logger";

export class PetController {
  constructor(private petService: PetService) {}

  createPet = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const pet = await this.petService.createPet(req.body);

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
      const pets = await this.petService.getAllPets();

      res.status(200).json({
        success: true,
        count: pets.length,
        data: pets,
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
      const pets = await this.petService.getPetsByCustomer(customerId);

      res.status(200).json({
        success: true,
        count: pets.length,
        data: pets,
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
      const pet = await this.petService.updatePet(id, req.body);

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
