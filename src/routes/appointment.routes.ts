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

// Initialize dependencies
const appointmentRepository = new PrismaAppointmentRepository(prisma);
const appointmentService = new AppointmentService(appointmentRepository);
const appointmentController = new AppointmentController(appointmentService);

// Log all requests
router.use(logRequest);

// GET /appointments - Get all appointments (with optional filters)
router.get("/", appointmentController.getAllAppointments);

// POST /appointments - Create new appointment
router.post(
  "/",
  validateAppointmentCreate,
  appointmentController.createAppointment,
);

// GET /appointments/:id - Get specific appointment
router.get("/:id", validateIdParam, appointmentController.getAppointment);

// PUT /appointments/:id - Update appointment
router.put(
  "/:id",
  validateIdParam,
  validateAppointmentUpdate,
  appointmentController.updateAppointment,
);

// DELETE /appointments/:id - Delete appointment
router.delete("/:id", validateIdParam, appointmentController.deleteAppointment);

// PATCH /appointments/:id/cancel - Cancel appointment
router.patch(
  "/:id/cancel",
  validateIdParam,
  appointmentController.cancelAppointment,
);

export default router;
