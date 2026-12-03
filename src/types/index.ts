export type UserRole = "driver" | "partner" | "admin";

export type ServiceId =
  | "towing"
  | "puncture"
  | "battery"
  | "fuel"
  | "lockout"
  | "repairs"
  | "rental"
  | "driver";

export type VehicleType = "hatchback" | "sedan" | "suv" | "two-wheeler";

export type FuelType = "petrol" | "diesel" | "ev" | "cng";

export type RequestStatus =
  | "searching"
  | "matched"
  | "en_route"
  | "arrived"
  | "completed"
  | "cancelled";

export type PartnerVerificationStatus = "verified" | "pending" | "suspended";

export type DiagnosisUrgency = "critical" | "moderate" | "low";

export interface ServiceOption {
  id: ServiceId;
  title: string;
  shortTitle: string;
  description: string;
  basePriceInr: number;
  etaMinutes: string;
  popular?: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  city?: string;
  vehicleNumber?: string;
  createdAt: string;
}

export interface PartnerProfile {
  id: string;
  name: string;
  businessName: string;
  phone: string;
  city: string;
  lat: number;
  lng: number;
  rating: number;
  completedJobs: number;
  earningsInr: number;
  vehicleNumber: string;
  etaMinutes: number;
  distanceKm: number;
  services: ServiceId[];
  isOnline: boolean;
  verificationStatus: PartnerVerificationStatus;
}

export interface VehicleProfile {
  id: string;
  nickname: string;
  makeModel: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  fuelType: FuelType;
  year: string;
  isPrimary: boolean;
}

export interface FamilyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  autoShareSos: boolean;
}

export interface HelpRequest {
  id: string;
  userId?: string;
  customerName: string;
  customerPhone: string;
  serviceId: ServiceId;
  serviceTitle: string;
  vehicleType: VehicleType;
  vehicleNumber: string;
  locationLabel: string;
  landmark?: string;
  lat?: number;
  lng?: number;
  notes?: string;
  estimatedPriceInr: number;
  otp: string;
  status: RequestStatus;
  partner: PartnerProfile | null;
  etaMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface DiagnosisResult {
  symptomSummary: string;
  likelyCause: string;
  urgency: DiagnosisUrgency;
  safeToDrive: boolean;
  recommendedServiceId: ServiceId;
  recommendedServiceTitle: string;
  estimatedCostInr: number;
  immediateSafetySteps: string[];
  diyChecks: string[];
  source: "gemini" | "local-engine";
}
