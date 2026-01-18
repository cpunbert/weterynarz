import { PrismaClient, Appointment as PrismaAppointment } from "@prisma/client";
import {
  Appointment,
  CreateAppointmentData,
  UpdateAppointmentData,
} from "../models/appointment.model";

export interface IAppointmentRepository {
  create(data: CreateAppointmentData): Promise<Appointment>;
  findById(id: string): Promise<Appointment | null>;
  findAll(filters?: {
    status?: string;
    startDate?: Date;
    endDate?: Date;
    petId?: string;
    customerId?: string;
  }): Promise<Appointment[]>;
  update(id: string, data: UpdateAppointmentData): Promise<Appointment | null>;
  delete(id: string): Promise<boolean>;
  exists(id: string): Promise<boolean>;
}

export class PrismaAppointmentRepository implements IAppointmentRepository {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  private toDomain(prismaAppointment: PrismaAppointment): Appointment {
    return {
      id: prismaAppointment.id,
      appointmentDate: prismaAppointment.appointmentDate,
      reason: prismaAppointment.reason,
      notes: prismaAppointment.notes || undefined,
      status: prismaAppointment.status as
        | "scheduled"
        | "completed"
        | "cancelled"
        | "no-show",
      petId: prismaAppointment.petId,
      customerId: prismaAppointment.customerId,
      createdAt: prismaAppointment.createdAt,
      updatedAt: prismaAppointment.updatedAt,
    };
  }

  async create(data: CreateAppointmentData): Promise<Appointment> {
    const prismaAppointment = await this.prisma.appointment.create({
      data: {
        ...data,
        status: data.status || "scheduled",
      },
    });
    return this.toDomain(prismaAppointment);
  }

  async findById(id: string): Promise<Appointment | null> {
    const prismaAppointment = await this.prisma.appointment.findUnique({
      where: { id },
    });
    return prismaAppointment ? this.toDomain(prismaAppointment) : null;
  }

  async findAll(filters?: {
    status?: string;
    startDate?: Date;
    endDate?: Date;
    petId?: string;
    customerId?: string;
  }): Promise<Appointment[]> {
    const where: any = {};

    if (filters) {
      if (filters.status) {
        where.status = filters.status;
      }
      if (filters.petId) {
        where.petId = filters.petId;
      }
      if (filters.customerId) {
        where.customerId = filters.customerId;
      }
      if (filters.startDate || filters.endDate) {
        where.appointmentDate = {};
        if (filters.startDate) {
          where.appointmentDate.gte = filters.startDate;
        }
        if (filters.endDate) {
          where.appointmentDate.lte = filters.endDate;
        }
      }
    }

    const prismaAppointments = await this.prisma.appointment.findMany({
      where,
      orderBy: {
        appointmentDate: "asc",
      },
    });

    return prismaAppointments.map(this.toDomain);
  }

  async update(
    id: string,
    data: UpdateAppointmentData,
  ): Promise<Appointment | null> {
    try {
      const prismaAppointment = await this.prisma.appointment.update({
        where: { id },
        data,
      });
      return this.toDomain(prismaAppointment);
    } catch (error: any) {
      if (error.code === "P2025") {
        return null;
      }
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.appointment.delete({
        where: { id },
      });
      return true;
    } catch (error: any) {
      if (error.code === "P2025") {
        return false;
      }
      throw error;
    }
  }

  async exists(id: string): Promise<boolean> {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!appointment;
  }
}
