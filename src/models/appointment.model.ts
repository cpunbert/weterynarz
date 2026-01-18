export interface Appointment {
  id: string;
  petName: string;
  petType: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  appointmentDate: Date;
  reason: string;
  status: "scheduled" | "completed" | "cancelled" | "no-show";
  vetNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateAppointmentData = Omit<
  Appointment,
  "id" | "createdAt" | "updatedAt" | "status"
> & {
  status?: Appointment["status"];
};

export type UpdateAppointmentData = Partial<
  Omit<Appointment, "id" | "createdAt" | "updatedAt">
>;
