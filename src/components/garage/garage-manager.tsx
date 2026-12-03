"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  Check,
  ExternalLink,
  Plus,
  Share2,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast-provider";
import { VEHICLE_MULTIPLIERS } from "@/lib/data";
import type {
  FamilyContact,
  FuelType,
  VehicleProfile,
  VehicleType,
} from "@/types";

export function GarageManager() {
  const { showToast } = useToast();
  const [vehicles, setVehicles] = useState<VehicleProfile[]>([]);
  const [contacts, setContacts] = useState<FamilyContact[]>([]);
  const [latestRequestId, setLatestRequestId] = useState<string>("RG-2041");

  // Add vehicle form
  const [nickname, setNickname] = useState("");
  const [makeModel, setMakeModel] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType>("hatchback");
  const [fuelType, setFuelType] = useState<FuelType>("petrol");
  const [year, setYear] = useState("2024");
  const [savingVehicle, setSavingVehicle] = useState(false);

  // Add family contact form
  const [contactName, setContactName] = useState("");
  const [relationship, setRelationship] = useState("Spouse");
  const [contactPhone, setContactPhone] = useState("");
  const [savingContact, setSavingContact] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/vehicles").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/family").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/requests").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([vData, fData, rData]) => {
        if (cancelled) return;
        if (Array.isArray(vData?.vehicles)) setVehicles(vData.vehicles);
        if (Array.isArray(fData?.contacts)) setContacts(fData.contacts);
        if (Array.isArray(rData?.requests) && rData.requests[0]?.id) {
          setLatestRequestId(rData.requests[0].id);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAddVehicle(e: React.FormEvent) {
    e.preventDefault();
    if (!makeModel.trim() || !registrationNumber.trim()) return;
    setSavingVehicle(true);
    try {
      const res = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: nickname || makeModel,
          makeModel,
          registrationNumber,
          vehicleType,
          fuelType,
          year,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.vehicles)) {
        setVehicles(data.vehicles);
        showToast("Vehicle added to Garage", {
          description: `${makeModel} (${registrationNumber}) saved.`,
        });
        setNickname("");
        setMakeModel("");
        setRegistrationNumber("");
      }
    } finally {
      setSavingVehicle(false);
    }
  }

  async function handleSetPrimary(id: string) {
    const res = await fetch("/api/vehicles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.vehicles)) setVehicles(data.vehicles);
  }

  async function handleDeleteVehicle(id: string) {
    const res = await fetch(`/api/vehicles?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.vehicles)) setVehicles(data.vehicles);
  }

  async function handleAddContact(e: React.FormEvent) {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    setSavingContact(true);
    try {
      const res = await fetch("/api/family", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactName,
          relationship,
          phone: contactPhone,
          autoShareSos: true,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.contacts)) {
        setContacts(data.contacts);
        showToast("Trusted contact added", {
          description: `${contactName} will receive SOS live links.`,
        });
        setContactName("");
        setContactPhone("");
      }
    } finally {
      setSavingContact(false);
    }
  }

  async function handleToggleAutoShare(id: string) {
    const res = await fetch("/api/family", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.contacts)) setContacts(data.contacts);
  }

  async function handleDeleteContact(id: string) {
    const res = await fetch(`/api/family?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.contacts)) setContacts(data.contacts);
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 max-w-6xl space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Badge variant="accent" className="mb-3">
            Multi-Vehicle & Family Safety
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            My Garage & Family Share
          </h1>
          <p className="mt-2 text-muted-foreground">
            Save all your family vehicles for 1-tap SOS dispatch and configure
            automatic live location sharing with loved ones.
          </p>
        </div>
        <Link href={`/track/${latestRequestId}`}>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Share2 className="h-4 w-4 text-accent" />
            Preview Live Family Link (#{latestRequestId})
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {/* Multi-Vehicle Garage */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Car className="h-5 w-5 text-accent" />
            Saved Vehicles ({vehicles.length})
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {vehicles.map((vehicle) => (
              <Card key={vehicle.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-foreground">
                        {vehicle.makeModel}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {vehicle.nickname} • {vehicle.year}
                      </p>
                    </div>
                    {vehicle.isPrimary && (
                      <Badge variant="accent" className="gap-1">
                        <Star className="h-3 w-3 fill-current" />
                        Primary
                      </Badge>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-md bg-muted px-2 py-1 font-mono font-semibold text-foreground">
                      {vehicle.registrationNumber}
                    </span>
                    <span className="rounded-md border border-border px-2 py-1 text-muted-foreground">
                      {VEHICLE_MULTIPLIERS[vehicle.vehicleType].label}
                    </span>
                    <span className="rounded-md border border-border px-2 py-1 uppercase text-muted-foreground">
                      {vehicle.fuelType}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                  <Link
                    href={`/get-help?vehicleNumber=${encodeURIComponent(
                      vehicle.registrationNumber
                    )}&vehicleType=${vehicle.vehicleType}`}
                  >
                    <Button variant="accent" size="sm" className="gap-1">
                      Get Help
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>

                  <div className="flex items-center gap-1.5">
                    {!vehicle.isPrimary && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetPrimary(vehicle.id)}
                      >
                        Set Primary
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteVehicle(vehicle.id)}
                      aria-label={`Remove ${vehicle.makeModel}`}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Add Vehicle Form */}
        <Card className="lg:col-span-2 self-start">
          <CardHeader>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Plus className="h-4 w-4 text-accent" />
              Add Vehicle to Garage
            </h3>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddVehicle} className="space-y-3">
              <Input
                value={makeModel}
                onChange={(e) => setMakeModel(e.target.value)}
                placeholder="Make & Model (e.g. Tata Nexon EV)"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Nickname (e.g. Family Car)"
                />
                <Input
                  value={registrationNumber}
                  onChange={(e) =>
                    setRegistrationNumber(e.target.value.toUpperCase())
                  }
                  placeholder="MH-02-ZZ-1122"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={vehicleType}
                  onChange={(e) =>
                    setVehicleType(e.target.value as VehicleType)
                  }
                  className="h-11 rounded-xl border border-input bg-card px-2.5 text-xs text-foreground"
                >
                  {(
                    Object.entries(VEHICLE_MULTIPLIERS) as [
                      VehicleType,
                      { label: string; factor: number },
                    ][]
                  ).map(([key, info]) => (
                    <option key={key} value={key}>
                      {info.label}
                    </option>
                  ))}
                </select>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value as FuelType)}
                  className="h-11 rounded-xl border border-input bg-card px-2.5 text-xs text-foreground"
                >
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="ev">EV</option>
                  <option value="cng">CNG</option>
                </select>
                <Input
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="Year"
                />
              </div>
              <Button
                type="submit"
                variant="accent"
                className="w-full"
                disabled={savingVehicle}
              >
                {savingVehicle ? "Saving..." : "Save Vehicle"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      {/* Family Safety Share */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6 pt-4 border-t border-border">
        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Users className="h-5 w-5 text-accent" />
            Family Emergency Contacts ({contacts.length})
          </h2>

          <div className="space-y-3">
            {contacts.map((contact) => (
              <Card
                key={contact.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-foreground">
                      {contact.name}
                    </p>
                    <Badge variant="secondary">{contact.relationship}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {contact.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={contact.autoShareSos ? "accent" : "outline"}
                    onClick={() => handleToggleAutoShare(contact.id)}
                    className="gap-1.5"
                  >
                    {contact.autoShareSos && <Check className="h-3.5 w-3.5" />}
                    {contact.autoShareSos ? "Auto-Share SOS On" : "Auto-Share Off"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteContact(contact.id)}
                    aria-label={`Remove ${contact.name}`}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Add Family Contact Form */}
        <Card className="lg:col-span-2 self-start">
          <CardHeader>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Plus className="h-4 w-4 text-accent" />
              Add Family Contact
            </h3>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddContact} className="space-y-3">
              <Input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Contact Name"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="Relationship"
                  required
                />
                <Input
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98200 11890"
                  required
                />
              </div>
              <Button
                type="submit"
                variant="accent"
                className="w-full"
                disabled={savingContact}
              >
                {savingContact ? "Adding..." : "Add Trusted Contact"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
