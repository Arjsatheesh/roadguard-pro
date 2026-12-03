import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type {
  FamilyContact,
  FuelType,
  HelpRequest,
  PartnerProfile,
  PartnerVerificationStatus,
  RequestStatus,
  ServiceId,
  UserAccount,
  UserRole,
  VehicleProfile,
  VehicleType,
} from "@/types";
import {
  CITY_CENTERS,
  INITIAL_FAMILY_CONTACTS,
  INITIAL_PARTNERS,
  INITIAL_VEHICLES,
  SERVICE_CATALOG,
  calculateEstimate,
} from "@/lib/data";

interface StoredUser extends UserAccount {
  password: string;
}

export interface OtpChallenge {
  id: string;
  userId: string;
  identifier: string;
  purpose: "login" | "reset";
  code: string;
  expiresAt: number;
}

interface RoadGuardStore {
  users: StoredUser[];
  partners: PartnerProfile[];
  requests: HelpRequest[];
  vehicles: VehicleProfile[];
  familyContacts: FamilyContact[];
  otpChallenges: OtpChallenge[];
  diagnosesCount: number;
}

const IS_SERVERLESS = Boolean(
  process.env.VERCEL ||
    process.env.NETLIFY ||
    process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_DIR = IS_SERVERLESS ? os.tmpdir() : process.cwd();
const STORE_FILE = path.join(DATA_DIR, ".roadguard-data.json");
const OTP_FILE = path.join(DATA_DIR, ".roadguard-otps.json");

const globalForStore = globalThis as unknown as {
  __roadguardStore?: RoadGuardStore;
  __roadguardOtps?: OtpChallenge[];
};

function createInitialStore(): RoadGuardStore {
  const now = new Date().toISOString();
  const samplePartner = INITIAL_PARTNERS[0];

  return {
    users: [
      {
        id: "usr_demo_driver",
        name: "Aarav Mehta",
        email: "driver@roadguard.in",
        phone: "+91 98765 43210",
        password: "demo1234",
        role: "driver",
        city: "Mumbai",
        vehicleNumber: "MH-01-AB-2048",
        createdAt: now,
      },
      {
        id: "usr_demo_partner",
        name: "Rajesh Sharma",
        email: "partner@roadguard.in",
        phone: "+91 98201 44120",
        password: "demo1234",
        role: "partner",
        city: "Mumbai",
        vehicleNumber: "MH-02-RG-4821",
        createdAt: now,
      },
      {
        id: "usr_demo_admin",
        name: "Operations Lead",
        email: "admin@roadguard.in",
        phone: "+91 98000 00001",
        password: "demo1234",
        role: "admin",
        city: "Bengaluru",
        createdAt: now,
      },
    ],
    partners: [...INITIAL_PARTNERS],
    requests: [
      {
        id: "RG-2041",
        userId: "usr_demo_driver",
        customerName: "Aarav Mehta",
        customerPhone: "+91 98765 43210",
        serviceId: "puncture",
        serviceTitle: "Puncture / Flat Tire",
        vehicleType: "sedan",
        vehicleNumber: "MH-01-AB-2048",
        locationLabel: "Western Express Hwy, Andheri East, Mumbai",
        landmark: "Near Gundavali Metro Station",
        lat: 19.1136,
        lng: 72.8697,
        notes: "Rear left tire flat, spare wheel needs mounting.",
        estimatedPriceInr: calculateEstimate("puncture", "sedan"),
        otp: "4829",
        status: "en_route",
        partner: samplePartner,
        etaMinutes: 8,
        createdAt: now,
        updatedAt: now,
      },
    ],
    vehicles: [...INITIAL_VEHICLES],
    familyContacts: [...INITIAL_FAMILY_CONTACTS],
    otpChallenges: [],
    diagnosesCount: 14,
  };
}

function loadStoreFromDisk(): RoadGuardStore {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<RoadGuardStore>;
      if (
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.partners) &&
        Array.isArray(parsed.requests)
      ) {
        const fallback = createInitialStore();
        return {
          users: parsed.users,
          partners: parsed.partners,
          requests: parsed.requests,
          vehicles: Array.isArray(parsed.vehicles)
            ? parsed.vehicles
            : fallback.vehicles,
          familyContacts: Array.isArray(parsed.familyContacts)
            ? parsed.familyContacts
            : fallback.familyContacts,
          otpChallenges: Array.isArray(parsed.otpChallenges)
            ? parsed.otpChallenges
            : [],
          diagnosesCount:
            typeof parsed.diagnosesCount === "number"
              ? parsed.diagnosesCount
              : fallback.diagnosesCount,
        };
      }
    }
  } catch {
    // Fallback to initial store if disk read fails
  }
  return createInitialStore();
}

export function saveStore(storeToSave?: RoadGuardStore): void {
  if (storeToSave) {
    globalForStore.__roadguardStore = storeToSave;
  }
  if (!globalForStore.__roadguardStore) return;
  try {
    fs.writeFileSync(
      STORE_FILE,
      JSON.stringify(globalForStore.__roadguardStore, null, 2),
      "utf8"
    );
  } catch {
    // Ignore write failures in read-only environments
  }
}

function loadOtps(): OtpChallenge[] {
  try {
    if (fs.existsSync(OTP_FILE)) {
      const raw = fs.readFileSync(OTP_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        globalForStore.__roadguardOtps = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback to in-memory copy
  }
  return globalForStore.__roadguardOtps ?? [];
}

function saveOtps(otps: OtpChallenge[]): void {
  globalForStore.__roadguardOtps = otps;
  try {
    fs.writeFileSync(OTP_FILE, JSON.stringify(otps, null, 2), "utf8");
  } catch {
    // Ignore write failures
  }
}

export function getStore(): RoadGuardStore {
  // Always read latest from disk in dev so separate route workers stay synchronized
  if (!globalForStore.__roadguardStore) {
    globalForStore.__roadguardStore = loadStoreFromDisk();
  } else {
    try {
      if (fs.existsSync(STORE_FILE)) {
        const raw = fs.readFileSync(STORE_FILE, "utf8");
        const parsed = JSON.parse(raw) as Partial<RoadGuardStore>;
        if (Array.isArray(parsed.users)) {
          globalForStore.__roadguardStore = {
            ...globalForStore.__roadguardStore,
            ...parsed,
            otpChallenges: Array.isArray(parsed.otpChallenges)
              ? parsed.otpChallenges
              : [],
          };
        }
      }
    } catch {
      // Keep in-memory copy
    }
  }
  return globalForStore.__roadguardStore;
}

export function sanitizeUser(user: StoredUser): UserAccount {
  const { password: _password, ...safe } = user;
  return safe;
}

export function authenticateUser(
  email: string,
  password: string,
  role?: UserRole
): UserAccount | null {
  const store = getStore();
  const normalized = email.trim().toLowerCase();
  const found = store.users.find(
    (u) =>
      u.email.toLowerCase() === normalized &&
      u.password === password &&
      (!role || u.role === role)
  );
  return found ? sanitizeUser(found) : null;
}

function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function findUserByIdentifier(
  identifier: string,
  role?: UserRole
): StoredUser | undefined {
  const store = getStore();
  const trimmed = identifier.trim().toLowerCase();
  const inputDigits = normalizePhoneDigits(trimmed);

  return store.users.find((u) => {
    if (role && u.role !== role) return false;
    if (u.email.toLowerCase() === trimmed) return true;
    if (inputDigits.length >= 10) {
      return normalizePhoneDigits(u.phone) === inputDigits;
    }
    return false;
  });
}

export function createOtpChallenge(
  identifier: string,
  purpose: "login" | "reset",
  _role?: UserRole
): {
  code?: string;
  maskedTarget?: string;
  challenge?: OtpChallenge;
  error?: string;
} {
  const user = findUserByIdentifier(identifier);
  if (!user) {
    return {
      error: "No existing account matched that email or mobile number.",
    };
  }
  if (user.role === "admin" && purpose === "login") {
    return {
      error: "Admin accounts must sign in with password on the Admin portal.",
    };
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const now = Date.now();
  const challenge: OtpChallenge = {
    id: `otp_${now.toString(36)}`,
    userId: user.id,
    identifier: identifier.trim().toLowerCase(),
    purpose,
    code,
    expiresAt: now + 5 * 60 * 1000,
  };
  const existing = loadOtps().filter(
    (c) => !(c.userId === user.id && c.purpose === purpose) && c.expiresAt > now
  );
  existing.push(challenge);
  saveOtps(existing);

  return {
    code,
    maskedTarget: identifier.includes("@") ? user.email : user.phone,
    challenge,
  };
}

export function verifyOtpLogin(
  identifier: string,
  code: string,
  _role?: UserRole,
  cookieChallenge?: OtpChallenge | null
): { user?: UserAccount; error?: string } {
  const user = findUserByIdentifier(identifier);
  if (!user) {
    return { error: "Account not found." };
  }
  if (user.role === "admin") {
    return {
      error: "Admin accounts must sign in with password on the Admin portal.",
    };
  }

  const normalizedCode = code.replace(/\D/g, "");
  const now = Date.now();
  const otps = loadOtps();
  const match = otps.find(
    (c) =>
      c.userId === user.id &&
      c.purpose === "login" &&
      c.code === normalizedCode &&
      c.expiresAt > now
  );

  const cookieMatch =
    cookieChallenge &&
    cookieChallenge.userId === user.id &&
    cookieChallenge.purpose === "login" &&
    cookieChallenge.code === normalizedCode &&
    cookieChallenge.expiresAt > now
      ? cookieChallenge
      : null;

  if (!match && !cookieMatch) {
    return { error: "Invalid or expired OTP code." };
  }

  if (match) {
    saveOtps(otps.filter((c) => c.id !== match.id));
  }
  return { user: sanitizeUser(user) };
}

export function resetPasswordWithOtp(
  identifier: string,
  code: string,
  newPassword: string,
  _role?: UserRole,
  cookieChallenge?: OtpChallenge | null
): { user?: UserAccount; error?: string } {
  const store = getStore();
  const user = findUserByIdentifier(identifier);
  if (!user) {
    return { error: "Account not found." };
  }

  const normalizedCode = code.replace(/\D/g, "");
  const now = Date.now();
  const otps = loadOtps();
  const match = otps.find(
    (c) =>
      c.userId === user.id &&
      c.purpose === "reset" &&
      c.code === normalizedCode &&
      c.expiresAt > now
  );

  const cookieMatch =
    cookieChallenge &&
    cookieChallenge.userId === user.id &&
    cookieChallenge.purpose === "reset" &&
    cookieChallenge.code === normalizedCode &&
    cookieChallenge.expiresAt > now
      ? cookieChallenge
      : null;

  if (!match && !cookieMatch) {
    return { error: "Invalid or expired reset OTP code." };
  }

  user.password = newPassword;
  if (match) {
    saveOtps(otps.filter((c) => c.id !== match.id));
  }
  saveStore(store);
  return { user: sanitizeUser(user) };
}

export function registerUser(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  city?: string;
  vehicleNumber?: string;
}): { user?: UserAccount; error?: string } {
  const store = getStore();
  const normalized = input.email.trim().toLowerCase();

  if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
    return { error: "An account with this email already exists." };
  }

  const newUser: StoredUser = {
    id: `usr_${Date.now().toString(36)}`,
    name: input.name.trim(),
    email: normalized,
    phone: input.phone.trim(),
    password: input.password,
    role: input.role,
    city: input.city?.trim() || "Mumbai",
    vehicleNumber: input.vehicleNumber?.trim().toUpperCase(),
    createdAt: new Date().toISOString(),
  };

  store.users.unshift(newUser);

  // If registering as a service partner, also add a pending partner entry for Admin review
  if (input.role === "partner") {
    registerPartner({
      name: newUser.name,
      businessName: `${newUser.name} Roadside Assist`,
      phone: newUser.phone,
      city: newUser.city || "Mumbai",
      vehicleNumber: newUser.vehicleNumber || "KL-01-RG-0001",
      services: ["towing", "puncture", "battery"],
    });
  } else {
    saveStore();
  }

  return { user: sanitizeUser(newUser) };
}

export function createHelpRequest(input: {
  userId?: string;
  customerName: string;
  customerPhone: string;
  serviceId: ServiceId;
  vehicleType: VehicleType;
  vehicleNumber: string;
  locationLabel: string;
  landmark?: string;
  lat?: number;
  lng?: number;
  notes?: string;
}): HelpRequest {
  const store = getStore();
  const service =
    SERVICE_CATALOG.find((s) => s.id === input.serviceId) ?? SERVICE_CATALOG[0];

  const eligiblePartners = store.partners.filter(
    (p) => p.verificationStatus === "verified" && p.isOnline
  );

  const matchingPartner =
    eligiblePartners.find((p) => p.services.includes(input.serviceId)) ??
    eligiblePartners[0] ??
    store.partners[0];

  const now = new Date().toISOString();
  const randomDigits = Math.floor(1000 + Math.random() * 9000).toString();
  const reqId = `RG-${Math.floor(3000 + Math.random() * 6999)}`;

  const request: HelpRequest = {
    id: reqId,
    userId: input.userId,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    serviceId: service.id,
    serviceTitle: service.title,
    vehicleType: input.vehicleType,
    vehicleNumber: input.vehicleNumber.trim().toUpperCase(),
    locationLabel: input.locationLabel.trim(),
    landmark: input.landmark?.trim() || undefined,
    lat: input.lat ?? 19.076,
    lng: input.lng ?? 72.8777,
    notes: input.notes?.trim() || undefined,
    estimatedPriceInr: calculateEstimate(service.id, input.vehicleType),
    otp: randomDigits,
    status: matchingPartner ? "matched" : "searching",
    partner: matchingPartner ?? null,
    etaMinutes: matchingPartner ? matchingPartner.etaMinutes : 15,
    createdAt: now,
    updatedAt: now,
  };

  store.requests.unshift(request);
  saveStore();
  return request;
}

const NEXT_STATUS: Partial<Record<RequestStatus, RequestStatus>> = {
  searching: "matched",
  matched: "en_route",
  en_route: "arrived",
  arrived: "completed",
};

export function advanceHelpRequestStatus(
  id: string,
  action: "advance" | "cancel"
): HelpRequest | null {
  const store = getStore();
  const req = store.requests.find((r) => r.id === id);
  if (!req) return null;

  if (action === "cancel") {
    req.status = "cancelled";
    req.etaMinutes = 0;
    req.updatedAt = new Date().toISOString();
    saveStore();
    return req;
  }

  const next = NEXT_STATUS[req.status];
  if (!next) return req;

  req.status = next;
  if (next === "matched" && !req.partner) {
    req.partner = store.partners[0] ?? null;
  }
  if (next === "en_route") {
    req.etaMinutes = Math.max(3, Math.round(req.etaMinutes / 2));
  } else if (next === "arrived" || next === "completed") {
    req.etaMinutes = 0;
    if (next === "completed" && req.partner) {
      const partnerRef = store.partners.find((p) => p.id === req.partner?.id);
      if (partnerRef) {
        partnerRef.completedJobs += 1;
        partnerRef.earningsInr += req.estimatedPriceInr;
      }
    }
  }
  req.updatedAt = new Date().toISOString();
  saveStore();
  return req;
}

export function registerPartner(input: {
  name: string;
  businessName: string;
  phone: string;
  city: string;
  vehicleNumber: string;
  services: ServiceId[];
}): PartnerProfile {
  const store = getStore();
  const cityMatch = CITY_CENTERS.find((c) =>
    input.city.trim().toLowerCase().includes(c.label.toLowerCase())
  );
  const baseLat = cityMatch?.lat ?? 19.076;
  const baseLng = cityMatch?.lng ?? 72.8777;
  const jitterLat = (Math.random() - 0.5) * 0.04;
  const jitterLng = (Math.random() - 0.5) * 0.04;

  const partner: PartnerProfile = {
    id: `prt_${Date.now().toString(36)}`,
    name: input.name.trim(),
    businessName: input.businessName.trim(),
    phone: input.phone.trim(),
    city: input.city.trim(),
    lat: Number((baseLat + jitterLat).toFixed(4)),
    lng: Number((baseLng + jitterLng).toFixed(4)),
    rating: 5.0,
    completedJobs: 0,
    earningsInr: 0,
    vehicleNumber: input.vehicleNumber.trim().toUpperCase(),
    etaMinutes: 12,
    distanceKm: 2.8,
    services: input.services.length > 0 ? input.services : ["towing", "puncture"],
    isOnline: true,
    verificationStatus: "pending",
  };
  store.partners.unshift(partner);
  saveStore();
  return partner;
}

export function updatePartner(
  id: string,
  updates: {
    isOnline?: boolean;
    verificationStatus?: PartnerVerificationStatus;
    services?: ServiceId[];
  }
): PartnerProfile | null {
  const store = getStore();
  const partner = store.partners.find((p) => p.id === id);
  if (!partner) return null;

  if (typeof updates.isOnline === "boolean") {
    partner.isOnline = updates.isOnline;
  }
  if (updates.verificationStatus) {
    partner.verificationStatus = updates.verificationStatus;
    if (updates.verificationStatus === "suspended") {
      partner.isOnline = false;
    }
  }
  if (Array.isArray(updates.services) && updates.services.length > 0) {
    partner.services = updates.services;
  }
  saveStore();
  return partner;
}

export function addVehicle(input: {
  nickname: string;
  makeModel: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  fuelType: FuelType;
  year: string;
  isPrimary?: boolean;
}): VehicleProfile {
  const store = getStore();
  const shouldBePrimary = Boolean(input.isPrimary) || store.vehicles.length === 0;
  if (shouldBePrimary) {
    store.vehicles.forEach((v) => {
      v.isPrimary = false;
    });
  }
  const vehicle: VehicleProfile = {
    id: `veh_${Date.now().toString(36)}`,
    nickname: input.nickname.trim(),
    makeModel: input.makeModel.trim(),
    registrationNumber: input.registrationNumber.trim().toUpperCase(),
    vehicleType: input.vehicleType,
    fuelType: input.fuelType,
    year: input.year.trim() || "2023",
    isPrimary: shouldBePrimary,
  };
  store.vehicles.unshift(vehicle);
  saveStore();
  return vehicle;
}

export function setPrimaryVehicle(id: string): VehicleProfile[] {
  const store = getStore();
  const exists = store.vehicles.some((v) => v.id === id);
  if (exists) {
    store.vehicles.forEach((v) => {
      v.isPrimary = v.id === id;
    });
    saveStore();
  }
  return store.vehicles;
}

export function deleteVehicle(id: string): VehicleProfile[] {
  const store = getStore();
  store.vehicles = store.vehicles.filter((v) => v.id !== id);
  if (store.vehicles.length > 0 && !store.vehicles.some((v) => v.isPrimary)) {
    store.vehicles[0].isPrimary = true;
  }
  saveStore();
  return store.vehicles;
}

export function addFamilyContact(input: {
  name: string;
  relationship: string;
  phone: string;
  autoShareSos?: boolean;
}): FamilyContact {
  const store = getStore();
  const contact: FamilyContact = {
    id: `fam_${Date.now().toString(36)}`,
    name: input.name.trim(),
    relationship: input.relationship.trim(),
    phone: input.phone.trim(),
    autoShareSos: input.autoShareSos ?? true,
  };
  store.familyContacts.push(contact);
  saveStore();
  return contact;
}

export function toggleFamilyAutoShare(id: string): FamilyContact[] {
  const store = getStore();
  const contact = store.familyContacts.find((c) => c.id === id);
  if (contact) {
    contact.autoShareSos = !contact.autoShareSos;
    saveStore();
  }
  return store.familyContacts;
}

export function deleteFamilyContact(id: string): FamilyContact[] {
  const store = getStore();
  store.familyContacts = store.familyContacts.filter((c) => c.id !== id);
  saveStore();
  return store.familyContacts;
}
