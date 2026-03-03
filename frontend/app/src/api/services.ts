// src/api/index.ts

import { AxiosResponse } from "axios";
import client from "./client";

// ======================================================
// Shared Types (adjust based on your backend models)
// ======================================================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
}

export interface User {
  id: string;
  email: string;
  [key: string]: any;
}

export interface Company {
  id: string;
  name: string;
  logo?: string;
  [key: string]: any;
}

export interface Contact {
  id: string;
  name: string;
  email?: string;
  company?: string;
  [key: string]: any;
}

export interface ActivityLog {
  id: string;
  action: string;
  created_at: string;
  [key: string]: any;
}

// ======================================================
// ── Auth ──────────────────────────────────────────────
// ======================================================

export const login = (
  email: string,
  password: string
): Promise<AxiosResponse<AuthResponse>> =>
  client.post<AuthResponse>("/api/v1/auth/login/", { email, password });

export const register = (
  payload: Record<string, any>
): Promise<AxiosResponse<AuthResponse>> =>
  client.post<AuthResponse>("/api/v1/auth/register/", payload);

export const getMe = (): Promise<AxiosResponse<User>> =>
  client.get<User>("/api/v1/auth/me/");

// ======================================================
// ── Companies ─────────────────────────────────────────
// ======================================================

export const getCompanies = (
  params?: Record<string, any>
): Promise<AxiosResponse<Company[]>> =>
  client.get<Company[]>("/api/v1/companies/", { params });

export const getCompany = (
  id: string
): Promise<AxiosResponse<Company>> =>
  client.get<Company>(`/api/v1/companies/${id}/`);

export const createCompany = (
  data: Partial<Company>
): Promise<AxiosResponse<Company>> =>
  client.post<Company>("/api/v1/companies/", data);

export const updateCompany = (
  id: string,
  data: Partial<Company>
): Promise<AxiosResponse<Company>> =>
  client.patch<Company>(`/api/v1/companies/${id}/`, data);

export const deleteCompany = (
  id: string
): Promise<AxiosResponse<void>> =>
  client.delete<void>(`/api/v1/companies/${id}/`);

export const uploadCompanyLogo = (
  id: string,
  file: File
): Promise<AxiosResponse<Company>> => {
  const form = new FormData();
  form.append("logo", file);

  return client.post<Company>(
    `/api/v1/companies/${id}/upload-logo/`,
    form,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
};

// ======================================================
// ── Contacts ──────────────────────────────────────────
// ======================================================

export const getContacts = (
  params?: Record<string, any>
): Promise<AxiosResponse<Contact[]>> =>
  client.get<Contact[]>("/api/v1/contacts/", { params });

export const getContact = (
  id: string
): Promise<AxiosResponse<Contact>> =>
  client.get<Contact>(`/api/v1/contacts/${id}/`);

export const createContact = (
  data: Partial<Contact>
): Promise<AxiosResponse<Contact>> =>
  client.post<Contact>("/api/v1/contacts/", data);

export const updateContact = (
  id: string,
  data: Partial<Contact>
): Promise<AxiosResponse<Contact>> =>
  client.patch<Contact>(`/api/v1/contacts/${id}/`, data);

export const deleteContact = (
  id: string
): Promise<AxiosResponse<void>> =>
  client.delete<void>(`/api/v1/contacts/${id}/`);

// ======================================================
// ── Activity Log ──────────────────────────────────────
// ======================================================

export const getActivityLogs = (
  params?: Record<string, any>
): Promise<AxiosResponse<ActivityLog[]>> =>
  client.get<ActivityLog[]>("/api/v1/activity-logs/", { params });