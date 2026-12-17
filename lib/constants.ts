export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const DEPARTMENTS = [
  "Kardiologie",
  "Neurologie",
  "Pädiatrie",
  "Dermatologie",
  "Orthopädie",
  "Allgemeinmedizin",
] as const;

export const CITIES = [
  "Berlin",
  "München",
  "Hamburg",
  "Köln",
  "Frankfurt am Main",
  "Stuttgart",
  "Düsseldorf",
  "Leipzig",
  "Hannover",
  "Nürnberg",
] as const;

export type Doctor = {
  _id: string;
  name: string;
  slug?: string;
  specialty: string;
  location: string;
  fee: number;
  rating?: number;
  reviews?: number;
  experience?: string;
  clinic?: string;
  license?: string;
  bio?: string;
  image?: string;
  languages?: string[];
  verified?: boolean;
  status?: string;
};

export type Slot = {
  _id: string;
  doctorId: string;
  doctorName: string;
  specialty?: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: string;
  active?: boolean;
};

export type Appointment = {
  _id: string;
  doctorId: string;
  doctorName: string;
  specialty?: string;
  doctorLicense?: string;
  patientId: string;
  patientName: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: string;
  fee: number;
  reason?: string;
  status: string;
  paymentStatus: string;
  transactionId?: string;
  prescription?: string;
  notes?: string;
  rating?: number | null;
  createdAt?: string;
};

export type Transaction = {
  _id: string;
  transactionId: string;
  appointmentId: string;
  doctorId: string;
  amount: number;
  currency?: string;
  status: string;
  gateway?: string;
  createdAt?: string;
  appointment?: {
    doctorName?: string;
    specialty?: string;
    date?: string;
    startTime?: string;
    mode?: string;
    doctorLicense?: string;
  } | null;
};

/** German euro formatting, e.g. 1200 → "1.200 €" (name kept for compatibility). */
export const bdt = (n?: number) =>
  `${Number(n || 0).toLocaleString("de-DE")} €`;

export const eur = bdt;

export const appointmentStatusClass = (s: string) => {
  switch (s) {
    case "Confirmed": return "badge";
    case "In-Progress": return "badge badge-progress";
    case "Completed": return "badge";
    case "Cancelled": return "badge badge-danger";
    default: return "badge badge-warn";
  }
};

export const roleLabel = (r?: string) =>
  r === "admin" ? "Admin" : r === "operator" ? "Doctor / Operator" : "Patient";

export const dashboardForRole = (r?: string) =>
  r === "admin" ? "/dashboard/admin" : r === "operator" ? "/dashboard/operator" : "/dashboard/patient";
