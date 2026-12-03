import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProviderDashboard } from "@/components/provider/provider-dashboard";

export const metadata = {
  title: "Provider Dashboard | RoadGuard Pro",
  description:
    "RoadGuard Pro service partner dashboard for live dispatches, duty toggle, and earnings.",
};

export default function ProviderPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-muted/20">
        <ProviderDashboard />
      </main>
      <Footer />
    </>
  );
}
