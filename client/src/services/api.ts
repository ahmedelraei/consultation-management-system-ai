import type { Patient, Consultation, PaginatedResponse } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

/**
 * Helper to handle fetch responses and throw structured errors
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMsg = typeof errorData === 'object' ? JSON.stringify(errorData) : errorData;
    } catch {
      errorMsg = response.statusText;
    }
    throw new Error(errorMsg);
  }
  
  if (response.status === 204) return null as unknown as T;
  return response.json();
}

export const apiService = {
  // Patients
  getPatients: async (page = 1): Promise<PaginatedResponse<Patient>> => {
    const res = await fetch(`${API_BASE_URL}/patients/?page=${page}`);
    return handleResponse<PaginatedResponse<Patient>>(res);
  },
  
  createPatient: async (data: Omit<Patient, 'id'>): Promise<Patient> => {
    const res = await fetch(`${API_BASE_URL}/patients/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Patient>(res);
  },

  // Consultations
  getConsultations: async (patientId = '', page = 1): Promise<PaginatedResponse<Consultation>> => {
    const url = new URL(`${API_BASE_URL}/consultations/`);
    url.searchParams.append('page', page.toString());
    if (patientId) {
      url.searchParams.append('patient', patientId);
    }
    
    const res = await fetch(url.toString());
    return handleResponse<PaginatedResponse<Consultation>>(res);
  },

  createConsultation: async (data: Partial<Consultation>): Promise<Consultation> => {
    const res = await fetch(`${API_BASE_URL}/consultations/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Consultation>(res);
  },

  generateAiSummary: async (consultationId: number): Promise<Consultation> => {
    const res = await fetch(`${API_BASE_URL}/consultations/${consultationId}/generate-summary/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return handleResponse<Consultation>(res);
  }
};
