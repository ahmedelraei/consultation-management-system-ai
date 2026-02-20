export interface Patient {
  id: number;
  full_name: string;
  email: string;
  date_of_birth: string;
}

export interface Consultation {
  id: number;
  patient: number;
  patient_name: string;
  symptoms: string;
  diagnosis: string;
  created_at: string;
  ai_summary: string | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
