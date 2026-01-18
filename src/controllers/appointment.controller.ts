import { Request, Response, NextFunction } from "express";
import { AppointmentService } from "../services/appointment.service";
import { logger } from "../utils/logger";

export class AppointmentController {
  constructor(private appointmentService: AppointmentService) {}

  createAppointment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Konwertuj appointmentDate na Date jeśli jest stringiem
      const data = {
        ...req.body,
        appointmentDate:
          req.body.appointmentDate instanceof Date
            ? req.body.appointmentDate
            : new Date(req.body.appointmentDate),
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

      const filters: any = {};
      if (status) filters.status = status as string;
      if (petId) filters.petId = petId as string;
      if (customerId) filters.customerId = customerId as string;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const appointments =
        await this.appointmentService.getAllAppointments(filters);

      res.status(200).json({
        success: true,
        count: appointments.length,
        data: appointments,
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

      // Konwertuj appointmentDate jeśli jest w req.body
      const data = { ...req.body };
      if (data.appointmentDate) {
        data.appointmentDate =
          data.appointmentDate instanceof Date
            ? data.appointmentDate
            : new Date(data.appointmentDate);
      }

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
