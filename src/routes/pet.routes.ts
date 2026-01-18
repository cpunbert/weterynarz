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

router.get(
  "/customer/:customerId",
  validateIdParam,
  petController.getPetsByCustomer,
);

router.post("/", petController.createPet);

router.get("/:id", validateIdParam, petController.getPet);

router.put("/:id", validateIdParam, petController.updatePet);

router.delete("/:id", validateIdParam, petController.deletePet);

export default router;
