import { v4 as uuidv4 } from "uuid";
import { prisma } from "../database";
import {
  Appointment,
  CreateAppointmentData,
  UpdateAppointmentData,
} from "../models/appointment.model";
import { IAppointmentRepository } from "./appointment.repository";
import { logger } from "../utils/logger";

export class PrismaAppointmentRepository implements IAppointmentRepository {
  async create(data: CreateAppointmentData): Promise<Appointment> {
    const appointmentDate =
      data.appointmentDate instanceof Date
        ? data.appointmentDate
        : new Date(data.appointmentDate);

    const appointment = await prisma.appointment.create({
      data: {
        id: uuidv4(),
        ...data,
        appointmentDate,
        status: data.status || "scheduled",
      },
    });

    logger.info(`Appointment created in DB: ${appointment.id}`);
    return appointment as unknown as Appointment;
  }

  async findById(id: string): Promise<Appointment | null> {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });
    return appointment as unknown as Appointment | null;
  }

  async findAll(filters?: {
    status?: string;
    startDate?: Date;
    endDate?: Date;
    petType?: string;
  }): Promise<Appointment[]> {
    const where: any = {};

    if (filters) {
      if (filters.status) where.status = filters.status;
      if (filters.petType) where.petType = filters.petType;

      if (filters.startDate || filters.endDate) {
        where.appointmentDate = {};
        if (filters.startDate) where.appointmentDate.gte = filters.startDate;
        if (filters.endDate) where.appointmentDate.lte = filters.endDate;
      }
    }

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { appointmentDate: "asc" },
    });

    return appointments as unknown as Appointment[];
  }

  async update(
    id: string,
    data: UpdateAppointmentData,
  ): Promise<Appointment | null> {
    try {
      const updated = await prisma.appointment.update({
        where: { id },
        data: {
          ...data,
          updatedAt: new Date(),
        },
      });
      logger.info(`Appointment updated in DB: ${id}`);
      return updated as unknown as Appointment;
    } catch (e) {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.appointment.delete({
        where: { id },
      });
      logger.info(`Appointment deleted from DB: ${id}`);
      return true;
    } catch (e) {
      return false;
    }
  }

  async exists(id: string): Promise<boolean> {
    const count = await prisma.appointment.count({
      where: { id },
    });
    return count > 0;
  }
}
