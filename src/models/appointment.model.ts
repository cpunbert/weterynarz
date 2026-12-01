export interface Appointment {
  id: string;
  appointmentDate: Date;
  reason: string;
  notes?: string;
  status: "scheduled" | "completed" | "cancelled" | "no-show";
  petId: string;
  customerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppointmentFilters {
  status?: string;
  startDate?: Date;
  endDate?: Date;
  petId?: string;
  customerId?: string;
}

export type CreateAppointmentData = Omit<
  Appointment,
  "id" | "createdAt" | "updatedAt" | "status"
> & { status?: Appointment["status"] };
export type UpdateAppointmentData = Partial<
  Omit<Appointment, "id" | "createdAt" | "updatedAt">
>;
