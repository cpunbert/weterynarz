import { Router } from "express";
import { PetController } from "../controllers/pet.controller";
import { PetService } from "../services/pet.service";
import { PrismaPetRepository } from "../repositories/pet.repository";
import { PrismaCustomerRepository } from "../repositories/customer.repository";
import { prisma } from "../database";
import {
  validatePetCreate,
  validatePetUpdate,
  validateIdParam,
  validateListQuery,
} from "../middleware/validation.middleware";

const router = Router();

const petRepository = new PrismaPetRepository(prisma);
const customerRepository = new PrismaCustomerRepository(prisma);
const petService = new PetService(petRepository, customerRepository);
const petController = new PetController(petService);

// GET all pets - nowy endpoint
router.get("/", validateListQuery, petController.getAllPets);

// GET pets by customer ID
router.get(
  "/customer/:customerId",
  validateIdParam,
  validateListQuery,
  petController.getPetsByCustomer,
);

// CREATE new pet
router.post("/", validatePetCreate, petController.createPet);

// GET single pet by ID
router.get("/:id", validateIdParam, petController.getPet);

// UPDATE pet
router.put("/:id", validateIdParam, validatePetUpdate, petController.updatePet);

// DELETE pet
router.delete("/:id", validateIdParam, petController.deletePet);

export default router;
