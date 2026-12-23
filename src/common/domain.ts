/**
 * Shared domain primitives for Humenex.
 * Use stable IDs for relations across ATS/HRMS/LMS/Payroll.
 */

export type ID = string;

export type PersonType = 'candidate' | 'employee' | 'alumni';

export interface Person {
  id: ID;
  personType: PersonType;
  firstName: string;
  lastName: string;
  email: string; // normalized (trim+lowercase), not a join key
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditFields {
  createdBy?: ID;
  updatedBy?: ID;
  createdAt: Date;
  updatedAt: Date;
}

