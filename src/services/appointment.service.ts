import {
  Appointment,
  CreateAppointmentData,
  UpdateAppointmentData,
} from "../models/appointment.model";
import { IAppointmentRepository } from "../repositories/appointment.repository";
import { logger } from "../utils/logger";

export class AppointmentService {
  constructor(private repository: IAppointmentRepository) {}

  async createAppointment(data: CreateAppointmentData): Promise<Appointment> {
    try {
      logger.info("Creating new appointment", { ownerEmail: data.ownerEmail });

      // Upewnij się, że appointmentDate jest obiektem Date
      const appointmentDate =
        data.appointmentDate instanceof Date
          ? data.appointmentDate
          : new Date(data.appointmentDate);

      // Sprawdzenie czy nie ma konfliktu czasowego (uproszczone)
      const existingAppointments = await this.repository.findAll({
        startDate: new Date(appointmentDate.getTime() - 30 * 60000), // 30 minut przed
        endDate: new Date(appointmentDate.getTime() + 30 * 60000), // 30 minut po
      });

      if (existingAppointments.length > 0) {
        throw new Error("Time slot conflict. Please choose a different time.");
      }

      return await this.repository.create(data);
    } catch (error) {
      logger.error("Error creating appointment:", error);
      throw error;
    }
  }

  async getAppointment(id: string): Promise<Appointment> {
    try {
      logger.info("Fetching appointment", { appointmentId: id });
      const appointment = await this.repository.findById(id);

      if (!appointment) {
        throw new Error("Appointment not found");
      }

      return appointment;
    } catch (error) {
      logger.error("Error fetching appointment:", error);
      throw error;
    }
  }

  async getAllAppointments(filters?: {
    status?: string;
    startDate?: Date;
    endDate?: Date;
    petType?: string;
  }): Promise<Appointment[]> {
    try {
      logger.info("Fetching all appointments", { filters });
      return await this.repository.findAll(filters);
    } catch (error) {
      logger.error("Error fetching appointments:", error);
      throw error;
    }
  }

  async updateAppointment(
    id: string,
    data: UpdateAppointmentData
  ): Promise<Appointment> {
    try {
      logger.info("Updating appointment", { appointmentId: id });

      const exists = await this.repository.exists(id);
      if (!exists) {
        throw new Error("Appointment not found");
      }

      const updated = await this.repository.update(id, data);
      if (!updated) {
        throw new Error("Failed to update appointment");
      }

      return updated;
    } catch (error) {
      logger.error("Error updating appointment:", error);
      throw error;
    }
  }

  async deleteAppointment(id: string): Promise<void> {
    try {
      logger.info("Deleting appointment", { appointmentId: id });

      const exists = await this.repository.exists(id);
      if (!exists) {
        throw new Error("Appointment not found");
      }

      const deleted = await this.repository.delete(id);
      if (!deleted) {
        throw new Error("Failed to delete appointment");
      }
    } catch (error) {
      logger.error("Error deleting appointment:", error);
      throw error;
    }
  }

  async getAppointmentsByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<Appointment[]> {
    try {
      logger.info("Fetching appointments by date range", {
        startDate,
        endDate,
      });
      return await this.repository.findAll({ startDate, endDate });
    } catch (error) {
      logger.error("Error fetching appointments by date range:", error);
      throw error;
    }
  }

  async cancelAppointment(id: string): Promise<Appointment> {
    try {
      logger.info("Cancelling appointment", { appointmentId: id });
      return await this.updateAppointment(id, { status: "cancelled" });
    } catch (error) {
      logger.error("Error cancelling appointment:", error);
      throw error;
    }
  }
}
