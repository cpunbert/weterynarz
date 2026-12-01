import {
  PrismaClient,
  Prisma,
  Appointment as PrismaAppointment,
} from "@prisma/client";
import {
  Appointment,
  AppointmentFilters,
  CreateAppointmentData,
  UpdateAppointmentData,
} from "../models/appointment.model";
import { DEFAULT_LIMIT, Pagination } from "../models/pagination.model";

export interface IAppointmentRepository {
  createIfAvailable(
    data: CreateAppointmentData,
    windowMs: number,
  ): Promise<Appointment | null>;
  findById(id: string): Promise<Appointment | null>;
  findAll(
    filters?: AppointmentFilters,
    pagination?: Pagination,
  ): Promise<Appointment[]>;
  count(filters?: AppointmentFilters): Promise<number>;
  update(id: string, data: UpdateAppointmentData): Promise<Appointment | null>;
  updateIfAvailable(
    id: string,
    data: UpdateAppointmentData,
    windowMs: number,
  ): Promise<Appointment | null>;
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
        "scheduled" | "completed" | "cancelled" | "no-show",
      petId: prismaAppointment.petId,
      customerId: prismaAppointment.customerId,
      createdAt: prismaAppointment.createdAt,
      updatedAt: prismaAppointment.updatedAt,
    };
  }

  async createIfAvailable(
    data: CreateAppointmentData,
    windowMs: number,
  ): Promise<Appointment | null> {
    return this.prisma.$transaction(async (tx) => {
      const start = new Date(data.appointmentDate.getTime() - windowMs);
      const end = new Date(data.appointmentDate.getTime() + windowMs);

      const conflict = await tx.appointment.findFirst({
        where: {
          status: { not: "cancelled" },
          OR: [{ petId: data.petId }, { customerId: data.customerId }],
          appointmentDate: { gte: start, lte: end },
        },
        select: { id: true },
      });

      if (conflict) {
        return null;
      }

      const prismaAppointment = await tx.appointment.create({
        data: {
          ...data,
          status: data.status || "scheduled",
        },
      });

      return this.toDomain(prismaAppointment);
    });
  }

  async updateIfAvailable(
    id: string,
    data: UpdateAppointmentData,
    windowMs: number,
  ): Promise<Appointment | null> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.appointment.findUnique({ where: { id } });
      if (!existing) {
        return null;
      }

      const appointmentDate = data.appointmentDate ?? existing.appointmentDate;
      const start = new Date(appointmentDate.getTime() - windowMs);
      const end = new Date(appointmentDate.getTime() + windowMs);

      const conflict = await tx.appointment.findFirst({
        where: {
          id: { not: id },
          status: { not: "cancelled" },
          OR: [{ petId: existing.petId }, { customerId: existing.customerId }],
          appointmentDate: { gte: start, lte: end },
        },
        select: { id: true },
      });

      if (conflict) {
        return null;
      }

      const prismaAppointment = await tx.appointment.update({
        where: { id },
        data,
      });
      return this.toDomain(prismaAppointment);
    });
  }

  async findById(id: string): Promise<Appointment | null> {
    const prismaAppointment = await this.prisma.appointment.findUnique({
      where: { id },
    });
    return prismaAppointment ? this.toDomain(prismaAppointment) : null;
  }

  private buildWhere(
    filters?: AppointmentFilters,
  ): Prisma.AppointmentWhereInput {
    const where: Prisma.AppointmentWhereInput = {};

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

    return where;
  }

  async findAll(
    filters?: AppointmentFilters,
    pagination: Pagination = { limit: DEFAULT_LIMIT, offset: 0 },
  ): Promise<Appointment[]> {
    const prismaAppointments = await this.prisma.appointment.findMany({
      where: this.buildWhere(filters),
      skip: pagination.offset,
      take: pagination.limit,
      orderBy: {
        appointmentDate: "asc",
      },
    });

    return prismaAppointments.map((appointment) => this.toDomain(appointment));
  }

  async count(filters?: AppointmentFilters): Promise<number> {
    return this.prisma.appointment.count({ where: this.buildWhere(filters) });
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
