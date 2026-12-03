import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = {
  title: "Create Account | RoadGuard Pro",
  description: "Create a free driver or service partner account on RoadGuard Pro.",
};

export default function RegisterPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-muted/20">
        <AuthForm mode="register" />
      </main>
      <Footer />
    </>
  );
}
