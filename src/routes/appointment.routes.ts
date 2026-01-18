import { Router } from "express";
import { AppointmentController } from "../controllers/appointment.controller";
import { AppointmentService } from "../services/appointment.service";
import { PrismaAppointmentRepository } from "../repositories/appointment.repository";
import { prisma } from "../database";
import {
  validateAppointmentCreate,
  validateAppointmentUpdate,
  validateIdParam,
  logRequest,
} from "../middleware/validation.middleware";

const router = Router();

const appointmentRepository = new PrismaAppointmentRepository(prisma);
const appointmentService = new AppointmentService(appointmentRepository);
const appointmentController = new AppointmentController(appointmentService);

router.use(logRequest);

router.get("/", appointmentController.getAllAppointments);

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
