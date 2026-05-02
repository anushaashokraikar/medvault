export enum UserRole {
  PATIENT = 'patient',
  DOCTOR = 'doctor',
}

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  onboarded: boolean;
  address?: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  degree?: string;
  sharingEnabled?: boolean;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  fileURL: string;
  fileName: string;
  type: 'prescription' | 'report';
  createdAt: any; // Firebase Timestamp
}
