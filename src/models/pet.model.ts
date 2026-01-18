export interface Pet {
  id: string;
  name: string;
  species: string;
  breed?: string;
  birthDate?: Date;
  customerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CreatePetData = Omit<Pet, "id" | "createdAt" | "updatedAt">;
export type UpdatePetData = Partial<CreatePetData>;
