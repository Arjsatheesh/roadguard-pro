import type {
  FamilyContact,
  PartnerProfile,
  ServiceOption,
  VehicleProfile,
  VehicleType,
} from "@/types";

export const SERVICE_CATALOG: ServiceOption[] = [
  {
    id: "towing",
    title: "Towing",
    shortTitle: "Towing",
    description:
      "Flatbed & wheel-lift towing to the nearest workshop or your preferred location.",
    basePriceInr: 1499,
    etaMinutes: "15–25 min",
    popular: true,
  },
  {
    id: "puncture",
    title: "Puncture / Flat Tire",
    shortTitle: "Flat Tire",
    description:
      "On-spot tubeless repair, valve fix, or spare wheel replacement by trained technicians.",
    basePriceInr: 399,
    etaMinutes: "10–18 min",
    popular: true,
  },
  {
    id: "battery",
    title: "Battery Jump Start",
    shortTitle: "Jump Start",
    description:
      "Dead battery? Get a safe, high-capacity jump start and alternator health check.",
    basePriceInr: 499,
    etaMinutes: "12–20 min",
    popular: true,
  },
  {
    id: "fuel",
    title: "Fuel Delivery",
    shortTitle: "Fuel Delivery",
    description:
      "Emergency petrol or diesel (up to 5L) delivered right to your stranded location.",
    basePriceInr: 349,
    etaMinutes: "15–22 min",
  },
  {
    id: "lockout",
    title: "Lockout Assistance",
    shortTitle: "Lockout",
    description:
      "Locked your keys inside? Damage-free unlocking by verified specialists.",
    basePriceInr: 699,
    etaMinutes: "15–25 min",
  },
  {
    id: "repairs",
    title: "Minor Repairs",
    shortTitle: "Minor Repair",
    description:
      "On-spot fuse, belt, coolant, or starter troubleshooting so you can drive safely.",
    basePriceInr: 599,
    etaMinutes: "15–25 min",
  },
  {
    id: "rental",
    title: "Car Rental / Substitute",
    shortTitle: "Substitute Car",
    description:
      "Temporary cab or substitute vehicle arranged while yours is at the workshop.",
    basePriceInr: 1299,
    etaMinutes: "25–35 min",
  },
  {
    id: "driver",
    title: "Driver on Demand",
    shortTitle: "Driver",
    description:
      "Tired or unable to drive? Book a verified background-checked chauffeur.",
    basePriceInr: 549,
    etaMinutes: "15–25 min",
  },
];

export const VEHICLE_MULTIPLIERS: Record<
  VehicleType,
  { label: string; factor: number }
> = {
  "two-wheeler": { label: "Two-Wheeler", factor: 0.7 },
  hatchback: { label: "Hatchback", factor: 1.0 },
  sedan: { label: "Sedan", factor: 1.15 },
  suv: { label: "SUV / MUV", factor: 1.35 },
};

export const PRESET_LOCATIONS = [
  {
    label: "Western Express Hwy, Andheri East, Mumbai",
    lat: 19.1136,
    lng: 72.8697,
  },
  {
    label: "Outer Ring Road, Bellandur, Bengaluru",
    lat: 12.9279,
    lng: 77.6762,
  },
  {
    label: "NH-48 Ambience Mall Stretch, Gurugram",
    lat: 28.5046,
    lng: 77.0965,
  },
  {
    label: "Mumbai-Pune Expressway, Lonavala Exit",
    lat: 18.7557,
    lng: 73.4091,
  },
  {
    label: "NH-66 Edappally Bypass, Kochi, Kerala",
    lat: 10.0261,
    lng: 76.3125,
  },
  {
    label: "NH-66 Technopark Stretch, Thiruvananthapuram, Kerala",
    lat: 8.5581,
    lng: 76.8816,
  },
];

export const CITY_CENTERS = [
  { id: "india", label: "Pan-India", lat: 21.1458, lng: 79.0882, zoom: 5 },
  { id: "kerala", label: "Kerala", lat: 9.9312, lng: 76.2673, zoom: 8 },
  { id: "trivandrum", label: "Trivandrum", lat: 8.5241, lng: 76.9366, zoom: 12 },
  { id: "kochi", label: "Kochi", lat: 9.9816, lng: 76.2999, zoom: 12 },
  { id: "mumbai", label: "Mumbai", lat: 19.076, lng: 72.8777, zoom: 11 },
  { id: "bengaluru", label: "Bengaluru", lat: 12.9716, lng: 77.5946, zoom: 11 },
  { id: "delhi", label: "Delhi NCR", lat: 28.6139, lng: 77.209, zoom: 11 },
  { id: "pune", label: "Pune", lat: 18.5204, lng: 73.8567, zoom: 11 },
  { id: "hyderabad", label: "Hyderabad", lat: 17.385, lng: 78.4867, zoom: 11 },
];

export const INITIAL_PARTNERS: PartnerProfile[] = [
  {
    id: "prt_1",
    name: "Rajesh Sharma",
    businessName: "Apex Highway Recovery",
    phone: "+91 98201 44120",
    city: "Mumbai",
    lat: 19.124,
    lng: 72.852,
    rating: 4.9,
    completedJobs: 412,
    earningsInr: 348500,
    vehicleNumber: "MH-02-RG-4821",
    etaMinutes: 11,
    distanceKm: 3.4,
    services: ["towing", "puncture", "battery", "repairs"],
    isOnline: true,
    verificationStatus: "verified",
  },
  {
    id: "prt_2",
    name: "Vikram Nair",
    businessName: "QuickSpark Roadside Crew",
    phone: "+91 99002 77315",
    city: "Bengaluru",
    lat: 12.9352,
    lng: 77.6245,
    rating: 4.8,
    completedJobs: 289,
    earningsInr: 224800,
    vehicleNumber: "KA-01-MK-9014",
    etaMinutes: 9,
    distanceKm: 2.6,
    services: ["battery", "fuel", "puncture", "lockout"],
    isOnline: true,
    verificationStatus: "verified",
  },
  {
    id: "prt_3",
    name: "Harpreet Singh",
    businessName: "Metro Tow & Assist",
    phone: "+91 98114 65209",
    city: "Delhi NCR",
    lat: 28.5355,
    lng: 77.152,
    rating: 4.9,
    completedJobs: 530,
    earningsInr: 462000,
    vehicleNumber: "HR-26-DK-7712",
    etaMinutes: 14,
    distanceKm: 4.8,
    services: ["towing", "lockout", "repairs", "rental", "driver"],
    isOnline: true,
    verificationStatus: "verified",
  },
  {
    id: "prt_4",
    name: "Suresh Kulkarni",
    businessName: "Sahyadri Express Assist",
    phone: "+91 97650 31894",
    city: "Pune",
    lat: 18.5679,
    lng: 73.7764,
    rating: 4.7,
    completedJobs: 198,
    earningsInr: 159400,
    vehicleNumber: "MH-12-PQ-3305",
    etaMinutes: 13,
    distanceKm: 4.1,
    services: ["towing", "fuel", "puncture", "driver", "battery"],
    isOnline: true,
    verificationStatus: "verified",
  },
  {
    id: "prt_5",
    name: "Karthik Reddy",
    businessName: "Deccan Highway Rescue",
    phone: "+91 98490 55821",
    city: "Hyderabad",
    lat: 17.4401,
    lng: 78.3489,
    rating: 4.8,
    completedJobs: 245,
    earningsInr: 196000,
    vehicleNumber: "TS-09-ER-6102",
    etaMinutes: 10,
    distanceKm: 3.1,
    services: ["towing", "battery", "fuel", "repairs"],
    isOnline: true,
    verificationStatus: "verified",
  },
  {
    id: "prt_6",
    name: "Arjun Menon",
    businessName: "Malabar Coast Recovery",
    phone: "+91 98470 55412",
    city: "Kochi, Kerala",
    lat: 9.9816,
    lng: 76.2999,
    rating: 4.9,
    completedJobs: 318,
    earningsInr: 264000,
    vehicleNumber: "KL-07-RG-5540",
    etaMinutes: 10,
    distanceKm: 2.9,
    services: ["towing", "puncture", "battery", "fuel", "repairs"],
    isOnline: true,
    verificationStatus: "verified",
  },
  {
    id: "prt_7",
    name: "Nikhil Thomas",
    businessName: "Travancore Highway Assist",
    phone: "+91 94471 21908",
    city: "Thiruvananthapuram, Kerala",
    lat: 8.5241,
    lng: 76.9366,
    rating: 4.8,
    completedJobs: 214,
    earningsInr: 178500,
    vehicleNumber: "KL-01-TH-2190",
    etaMinutes: 12,
    distanceKm: 3.5,
    services: ["towing", "lockout", "battery", "driver"],
    isOnline: true,
    verificationStatus: "verified",
  },
  {
    id: "prt_8",
    name: "Faisal Rahman",
    businessName: "Calicut Express Mechanics",
    phone: "+91 98952 88041",
    city: "Kozhikode, Kerala",
    lat: 11.2588,
    lng: 75.7804,
    rating: 4.8,
    completedJobs: 176,
    earningsInr: 142000,
    vehicleNumber: "KL-11-CX-8804",
    etaMinutes: 11,
    distanceKm: 3.2,
    services: ["puncture", "fuel", "battery", "repairs"],
    isOnline: true,
    verificationStatus: "verified",
  },
];

export const INITIAL_VEHICLES: VehicleProfile[] = [
  {
    id: "veh_1",
    nickname: "Daily Commuter",
    makeModel: "Honda City ZX",
    registrationNumber: "MH-01-AB-2048",
    vehicleType: "sedan",
    fuelType: "petrol",
    year: "2022",
    isPrimary: true,
  },
  {
    id: "veh_2",
    nickname: "Highway SUV",
    makeModel: "Hyundai Creta SX",
    registrationNumber: "MH-01-XY-7790",
    vehicleType: "suv",
    fuelType: "diesel",
    year: "2023",
    isPrimary: false,
  },
];

export const INITIAL_FAMILY_CONTACTS: FamilyContact[] = [
  {
    id: "fam_1",
    name: "Priya Mehta",
    relationship: "Spouse",
    phone: "+91 98200 11890",
    autoShareSos: true,
  },
  {
    id: "fam_2",
    name: "Vikram Mehta",
    relationship: "Father",
    phone: "+91 98192 33410",
    autoShareSos: false,
  },
];

export function calculateEstimate(
  serviceId: ServiceOption["id"],
  vehicleType: VehicleType
): number {
  const service = SERVICE_CATALOG.find((s) => s.id === serviceId);
  if (!service) return 499;
  const factor = VEHICLE_MULTIPLIERS[vehicleType]?.factor ?? 1;
  return Math.round((service.basePriceInr * factor) / 10) * 10;
}
