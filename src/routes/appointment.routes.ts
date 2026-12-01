import { Router } from "express";
import { AppointmentController } from "../controllers/appointment.controller";
import { AppointmentService } from "../services/appointment.service";
import { PrismaAppointmentRepository } from "../repositories/appointment.repository";
import { PrismaPetRepository } from "../repositories/pet.repository";
import { prisma } from "../database";
import {
  validateAppointmentCreate,
  validateAppointmentUpdate,
  validateAppointmentQuery,
  validateIdParam,
} from "../middleware/validation.middleware";

const router = Router();

const appointmentRepository = new PrismaAppointmentRepository(prisma);
const petRepository = new PrismaPetRepository(prisma);
const appointmentService = new AppointmentService(
  appointmentRepository,
  petRepository,
);
const appointmentController = new AppointmentController(appointmentService);

router.get(
  "/",
  validateAppointmentQuery,
  appointmentController.getAllAppointments,
);

router.post(
  "/",
  validateAppointmentCreate,
  appointmentController.createAppointment,
);

router.get("/:id", validateIdParam, appointmentController.getAppointment);

router.put(
  "/:id",
  validateIdParam,
  validateAppointmentUpdate,
  appointmentController.updateAppointment,
);

router.delete("/:id", validateIdParam, appointmentController.deleteAppointment);

router.patch(
  "/:id/cancel",
  validateIdParam,
  appointmentController.cancelAppointment,
);

export default router;
