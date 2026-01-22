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

const petRepository = new PrismaPetRepository(prisma);
const petService = new PetService(petRepository);
const petController = new PetController(petService);

router.use(logRequest);

// GET all pets - nowy endpoint
router.get("/", petController.getAllPets);

// GET pets by customer ID
router.get(
  "/customer/:customerId",
  validateIdParam,
  petController.getPetsByCustomer,
);

// CREATE new pet
router.post("/", petController.createPet);

// GET single pet by ID
router.get("/:id", validateIdParam, petController.getPet);

// UPDATE pet
router.put("/:id", validateIdParam, petController.updatePet);

// DELETE pet
router.delete("/:id", validateIdParam, petController.deletePet);

export default router;
