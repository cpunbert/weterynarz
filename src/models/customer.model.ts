export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateCustomerData = Omit<
  Customer,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdateCustomerData = Partial<CreateCustomerData>;
