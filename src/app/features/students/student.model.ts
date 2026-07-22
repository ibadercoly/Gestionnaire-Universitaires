export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  program: string;
  active: boolean;
  createdAt: string;
}

export interface StudentCreatePayload {
  firstName: string;
  lastName: string;
  email: string;
  program: string;
}

export type StudentUpdatePayload = StudentCreatePayload;
