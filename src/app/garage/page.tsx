import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { GarageManager } from "@/components/garage/garage-manager";

export const metadata = {
  title: "My Garage & Family Share | RoadGuard Pro",
  description:
    "Manage multiple vehicles for instant roadside dispatch and configure automatic Family Safety SOS sharing.",
};

export default function GaragePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-muted/20">
        <GarageManager />
      </main>
      <Footer />
    </>
  );
}
