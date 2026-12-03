import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PartnerPortal } from "@/components/partner/partner-portal";

export const metadata = {
  title: "Partner Network | RoadGuard Pro",
  description:
    "Join RoadGuard Pro as a verified tow operator, mechanic, or driver and manage roadside dispatches.",
};

export default function PartnerPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-muted/20">
        <PartnerPortal />
      </main>
      <Footer />
    </>
  );
}
