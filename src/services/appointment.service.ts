import {
  Appointment,
  AppointmentFilters,
  CreateAppointmentData,
  UpdateAppointmentData,
} from "../models/appointment.model";
import { Paginated, Pagination } from "../models/pagination.model";
import { IAppointmentRepository } from "../repositories/appointment.repository";
import { IPetRepository } from "../repositories/pet.repository";
import { ConflictError, NotFoundError, ValidationError } from "../errors";
import { logger } from "../utils/logger";

const CONFLICT_WINDOW_MS = 30 * 60 * 1000;

export class AppointmentService {
  constructor(
    private repository: IAppointmentRepository,
    private petRepository: IPetRepository,
  ) {}

  async createAppointment(data: CreateAppointmentData): Promise<Appointment> {
    try {
      logger.info("Creating new appointment", {
        petId: data.petId,
        customerId: data.customerId,
      });

      const pet = await this.petRepository.findById(data.petId);
      if (!pet) {
        throw new NotFoundError("Pet not found");
      }

      if (pet.customerId !== data.customerId) {
        throw new ValidationError("Pet does not belong to the given customer");
      }

      const appointment = await this.repository.createIfAvailable(
        data,
        CONFLICT_WINDOW_MS,
      );

      if (!appointment) {
        throw new ConflictError(
          "Time slot conflict for this pet or customer. Please choose a different time.",
        );
      }

      return appointment;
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
        throw new NotFoundError("Appointment not found");
      }

      return appointment;
    } catch (error) {
      logger.error("Error fetching appointment:", error);
      throw error;
    }
  }

  async getAllAppointments(
    filters: AppointmentFilters,
    pagination: Pagination,
  ): Promise<Paginated<Appointment>> {
    try {
      logger.info("Fetching appointments", { filters });
      const [data, total] = await Promise.all([
        this.repository.findAll(filters, pagination),
        this.repository.count(filters),
      ]);
      return { data, total };
    } catch (error) {
      logger.error("Error fetching appointments:", error);
      throw error;
    }
  }

  async updateAppointment(
    id: string,
    data: UpdateAppointmentData,
  ): Promise<Appointment> {
    try {
      logger.info("Updating appointment", { appointmentId: id });

      const existing = await this.repository.findById(id);
      if (!existing) {
        throw new NotFoundError("Appointment not found");
      }

      if (data.appointmentDate !== undefined) {
        const updated = await this.repository.updateIfAvailable(
          id,
          data,
          CONFLICT_WINDOW_MS,
        );
        if (!updated) {
          throw new ConflictError(
            "Time slot conflict for this pet or customer. Please choose a different time.",
          );
        }
        return updated;
      }

      const updated = await this.repository.update(id, data);
      if (!updated) {
        throw new NotFoundError("Appointment not found");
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
        throw new NotFoundError("Appointment not found");
      }

      const deleted = await this.repository.delete(id);
      if (!deleted) {
        throw new NotFoundError("Appointment not found");
      }
    } catch (error) {
      logger.error("Error deleting appointment:", error);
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
