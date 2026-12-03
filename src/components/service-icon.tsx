import {
  BatteryCharging,
  Car,
  CircleDot,
  Fuel,
  KeyRound,
  Truck,
  UserCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ServiceId } from "@/types";

export const SERVICE_ICONS: Record<ServiceId, LucideIcon> = {
  towing: Truck,
  puncture: CircleDot,
  battery: BatteryCharging,
  fuel: Fuel,
  lockout: KeyRound,
  repairs: Wrench,
  rental: Car,
  driver: UserCheck,
};

export function ServiceIcon({
  id,
  className,
}: {
  id: ServiceId;
  className?: string;
}) {
  const Icon = SERVICE_ICONS[id] ?? Wrench;
  return <Icon className={className} strokeWidth={2} />;
}
