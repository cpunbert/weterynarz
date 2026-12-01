import { Request, Response, NextFunction } from "express";
import { AppointmentService } from "../services/appointment.service";
import {
  AppointmentFilters,
  CreateAppointmentData,
  UpdateAppointmentData,
} from "../models/appointment.model";
import { paginationFrom } from "../middleware/validation.middleware";
import { logger } from "../utils/logger";

export class AppointmentController {
  constructor(private appointmentService: AppointmentService) {}

  createAppointment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { appointmentDate, reason, notes, petId, customerId } = req.body;

      const data: CreateAppointmentData = {
        appointmentDate: new Date(appointmentDate),
        reason,
        notes,
        status: "scheduled",
        petId,
        customerId,
      };

      const appointment = await this.appointmentService.createAppointment(data);

      res.status(201).json({
        success: true,
        message: "Appointment created successfully",
        data: appointment,
      });
    } catch (error) {
      logger.error("Controller error - createAppointment:", error);
      next(error);
    }
  };

  getAppointment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const appointment = await this.appointmentService.getAppointment(id);

      res.status(200).json({
        success: true,
        data: appointment,
      });
    } catch (error) {
      logger.error("Controller error - getAppointment:", error);
      next(error);
    }
  };

  getAllAppointments = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { status, startDate, endDate, petId, customerId } = req.query;

      const filters: AppointmentFilters = {};
      if (typeof status === "string") filters.status = status;
      if (typeof petId === "string") filters.petId = petId;
      if (typeof customerId === "string") filters.customerId = customerId;
      if (typeof startDate === "string")
        filters.startDate = new Date(startDate);
      if (typeof endDate === "string") filters.endDate = new Date(endDate);

      const { data, total } = await this.appointmentService.getAllAppointments(
        filters,
        paginationFrom(req),
      );

      res.status(200).json({
        success: true,
        count: data.length,
        total,
        data,
      });
    } catch (error) {
      logger.error("Controller error - getAllAppointments:", error);
      next(error);
    }
  };

  updateAppointment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;

      const { appointmentDate, reason, notes, status } = req.body;

      const data: UpdateAppointmentData = {};
      if (appointmentDate !== undefined) {
        data.appointmentDate = new Date(appointmentDate);
      }
      if (reason !== undefined) data.reason = reason;
      if (notes !== undefined) data.notes = notes;
      if (status !== undefined) data.status = status;

      const appointment = await this.appointmentService.updateAppointment(
        id,
        data,
      );

      res.status(200).json({
        success: true,
        message: "Appointment updated successfully",
        data: appointment,
      });
    } catch (error) {
      logger.error("Controller error - updateAppointment:", error);
      next(error);
    }
  };

  deleteAppointment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      await this.appointmentService.deleteAppointment(id);

      res.status(200).json({
        success: true,
        message: "Appointment deleted successfully",
      });
    } catch (error) {
      logger.error("Controller error - deleteAppointment:", error);
      next(error);
    }
  };

  cancelAppointment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const appointment = await this.appointmentService.cancelAppointment(id);

      res.status(200).json({
        success: true,
        message: "Appointment cancelled successfully",
        data: appointment,
      });
    } catch (error) {
      logger.error("Controller error - cancelAppointment:", error);
      next(error);
    }
  };
}
