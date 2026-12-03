import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata = {
  title: "Admin Console | RoadGuard Pro",
  description:
    "Operations console for verifying partners, monitoring live breakdowns, and viewing platform metrics.",
};

export default function AdminPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-muted/20">
        <AdminDashboard />
      </main>
      <Footer />
    </>
  );
}
