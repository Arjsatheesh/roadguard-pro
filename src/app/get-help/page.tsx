import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { RequestHelpFlow } from "@/components/requests/request-help-flow";

export const metadata = {
  title: "Request Help Now | RoadGuard Pro",
  description:
    "Request immediate roadside assistance anywhere in India — towing, flat tire, battery jump start, fuel delivery, and more.",
};

export default function GetHelpPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-muted/20">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-16 text-center text-muted-foreground">
              Loading emergency dispatch...
            </div>
          }
        >
          <RequestHelpFlow />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
