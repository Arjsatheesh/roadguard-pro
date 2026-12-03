import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = {
  title: "Log In | RoadGuard Pro",
  description: "Sign in to your RoadGuard Pro driver or service partner account.",
};

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-muted/20">
        <AuthForm mode="login" />
      </main>
      <Footer />
    </>
  );
}
