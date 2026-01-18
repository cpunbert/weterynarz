import { v4 as uuidv4 } from "uuid";
import {
  Appointment,
  CreateAppointmentData,
  UpdateAppointmentData,
} from "../models/appointment.model";
import { logger } from "../utils/logger";

export interface IAppointmentRepository {
  create(data: CreateAppointmentData): Promise<Appointment>;
  findById(id: string): Promise<Appointment | null>;
  findAll(filters?: {
    status?: string;
    startDate?: Date;
    endDate?: Date;
    petType?: string;
  }): Promise<Appointment[]>;
  update(id: string, data: UpdateAppointmentData): Promise<Appointment | null>;
  delete(id: string): Promise<boolean>;
  exists(id: string): Promise<boolean>;
}

export class InMemoryAppointmentRepository implements IAppointmentRepository {
  private appointments: Map<string, Appointment> = new Map();
  private readonly PET_TYPES = [
    "dog",
    "cat",
    "bird",
    "rabbit",
    "reptile",
    "other",
  ] as const;

  async create(data: CreateAppointmentData): Promise<Appointment> {
    this.validateAppointmentData(data);

    const now = new Date();

    // Upewnij się, że appointmentDate jest obiektem Date
    const appointmentDate =
      data.appointmentDate instanceof Date
        ? data.appointmentDate
        : new Date(data.appointmentDate);

    const appointment: Appointment = {
      id: uuidv4(),
      status: data.status || "scheduled",
      createdAt: now,
      updatedAt: now,
      ...data,
      appointmentDate, // Nadpisujemy z konwertowaną datą
    };

    this.appointments.set(appointment.id, appointment);
    logger.info(`Appointment created: ${appointment.id}`);

    return appointment;
  }

  async findById(id: string): Promise<Appointment | null> {
    const appointment = this.appointments.get(id);
    return appointment || null;
  }

  async findAll(filters?: {
    status?: string;
    startDate?: Date;
    endDate?: Date;
    petType?: string;
  }): Promise<Appointment[]> {
    let appointments = Array.from(this.appointments.values());

    if (filters) {
      if (filters.status) {
        appointments = appointments.filter(
          (app) => app.status === filters.status
        );
      }
      if (filters.petType) {
        appointments = appointments.filter(
          (app) => app.petType === filters.petType
        );
      }
      if (filters.startDate) {
        const startDate =
          filters.startDate instanceof Date
            ? filters.startDate
            : new Date(filters.startDate);
        appointments = appointments.filter((app) => {
          const appDate =
            app.appointmentDate instanceof Date
              ? app.appointmentDate
              : new Date(app.appointmentDate);
          return appDate >= startDate;
        });
      }
      if (filters.endDate) {
        const endDate =
          filters.endDate instanceof Date
            ? filters.endDate
            : new Date(filters.endDate);
        appointments = appointments.filter((app) => {
          const appDate =
            app.appointmentDate instanceof Date
              ? app.appointmentDate
              : new Date(app.appointmentDate);
          return appDate <= endDate;
        });
      }
    }

    return appointments.sort((a, b) => {
      const dateA =
        a.appointmentDate instanceof Date
          ? a.appointmentDate
          : new Date(a.appointmentDate);
      const dateB =
        b.appointmentDate instanceof Date
          ? b.appointmentDate
          : new Date(b.appointmentDate);
      return dateA.getTime() - dateB.getTime();
    });
  }

  async update(
    id: string,
    data: UpdateAppointmentData
  ): Promise<Appointment | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    this.validateUpdateData(data);

    // Konwertuj appointmentDate jeśli jest podane
    let appointmentDate = data.appointmentDate;
    if (appointmentDate && !(appointmentDate instanceof Date)) {
      appointmentDate = new Date(appointmentDate);
    }

    const updatedAppointment: Appointment = {
      ...existing,
      ...data,
      ...(appointmentDate && { appointmentDate }),
      updatedAt: new Date(),
    };

    this.appointments.set(id, updatedAppointment);
    logger.info(`Appointment updated: ${id}`);

    return updatedAppointment;
  }

  async delete(id: string): Promise<boolean> {
    const exists = this.appointments.has(id);
    if (exists) {
      this.appointments.delete(id);
      logger.info(`Appointment deleted: ${id}`);
      return true;
    }
    return false;
  }

  async exists(id: string): Promise<boolean> {
    return this.appointments.has(id);
  }

  private validateAppointmentData(data: CreateAppointmentData): void {
    const errors: string[] = [];

    // Walidacja nazwy zwierzaka
    if (!data.petName || data.petName.trim().length < 2) {
      errors.push("Pet name must be at least 2 characters long");
    }
    if (data.petName && data.petName.length > 50) {
      errors.push("Pet name cannot exceed 50 characters");
    }

    // Walidacja typu zwierzaka
    if (!this.PET_TYPES.includes(data.petType as any)) {
      errors.push(`Pet type must be one of: ${this.PET_TYPES.join(", ")}`);
    }

    // Walidacja danych właściciela
    if (!data.ownerName || data.ownerName.trim().length < 2) {
      errors.push("Owner name must be at least 2 characters long");
    }

    // Walidacja email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.ownerEmail || !emailRegex.test(data.ownerEmail)) {
      errors.push("Valid email is required");
    }

    // Walidacja telefonu
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (
      !data.ownerPhone ||
      !phoneRegex.test(data.ownerPhone.replace(/\s/g, ""))
    ) {
      errors.push("Valid phone number is required");
    }

    // Walidacja daty - konwersja na Date jeśli potrzeba
    let appointmentDate: Date;
    try {
      appointmentDate =
        data.appointmentDate instanceof Date
          ? data.appointmentDate
          : new Date(data.appointmentDate);

      if (isNaN(appointmentDate.getTime())) {
        errors.push("Invalid appointment date");
      } else if (appointmentDate <= new Date()) {
        errors.push("Appointment date must be in the future");
      }
    } catch (error) {
      errors.push("Invalid appointment date format");
    }

    // Walidacja powodu wizyty
    if (!data.reason || data.reason.trim().length < 10) {
      errors.push("Reason must be at least 10 characters long");
    }
    if (data.reason && data.reason.length > 500) {
      errors.push("Reason cannot exceed 500 characters");
    }

    if (errors.length > 0) {
      throw new Error(`Validation failed: ${errors.join(", ")}`);
    }
  }

  private validateUpdateData(data: UpdateAppointmentData): void {
    const errors: string[] = [];

    if (data.petName !== undefined) {
      if (data.petName.trim().length < 2) {
        errors.push("Pet name must be at least 2 characters long");
      }
      if (data.petName.length > 50) {
        errors.push("Pet name cannot exceed 50 characters");
      }
    }

    if (
      data.petType !== undefined &&
      !this.PET_TYPES.includes(data.petType as any)
    ) {
      errors.push(`Pet type must be one of: ${this.PET_TYPES.join(", ")}`);
    }

    if (data.ownerEmail !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.ownerEmail)) {
        errors.push("Valid email is required");
      }
    }

    if (data.appointmentDate !== undefined) {
      let appointmentDate: Date;
      try {
        appointmentDate =
          data.appointmentDate instanceof Date
            ? data.appointmentDate
            : new Date(data.appointmentDate);

        if (isNaN(appointmentDate.getTime())) {
          errors.push("Invalid appointment date");
        } else if (appointmentDate <= new Date()) {
          errors.push("Appointment date must be in the future");
        }
      } catch (error) {
        errors.push("Invalid appointment date format");
      }
    }

    if (
      data.status !== undefined &&
      !["scheduled", "completed", "cancelled", "no-show"].includes(data.status)
    ) {
      errors.push(
        "Status must be one of: scheduled, completed, cancelled, no-show"
      );
    }

    if (errors.length > 0) {
      throw new Error(`Validation failed: ${errors.join(", ")}`);
    }
  }
}
