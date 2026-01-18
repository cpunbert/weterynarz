import { Router } from "express";
import { PetController } from "../controllers/pet.controller";
import { PetService } from "../services/pet.service";
import { PrismaPetRepository } from "../repositories/pet.repository";
import { prisma } from "../database";
import {
  validateIdParam,
  logRequest,
} from "../middleware/validation.middleware";

const router = Router();

// Initialize dependencies
const petRepository = new PrismaPetRepository(prisma);
const petService = new PetService(petRepository);
const petController = new PetController(petService);

// Log all requests
router.use(logRequest);

// GET /pets/customer/:customerId - Get all pets for a customer
router.get(
  "/customer/:customerId",
  validateIdParam,
  petController.getPetsByCustomer,
);

// POST /pets - Create new pet
router.post("/", petController.createPet);

// GET /pets/:id - Get specific pet
router.get("/:id", validateIdParam, petController.getPet);

// PUT /pets/:id - Update pet
router.put("/:id", validateIdParam, petController.updatePet);

// DELETE /pets/:id - Delete pet
router.delete("/:id", validateIdParam, petController.deletePet);

export default router;
