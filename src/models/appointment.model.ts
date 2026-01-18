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

export type CreateAppointmentData = Omit<
  Appointment,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdateAppointmentData = Partial<
  Omit<Appointment, "id" | "createdAt" | "updatedAt">
>;
