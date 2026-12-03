import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AiDiagnosePanel } from "@/components/diagnose/ai-diagnose-panel";

export const metadata = {
  title: "AI Breakdown Diagnosis | RoadGuard Pro",
  description:
    "Instant AI vehicle symptom triage, safety checklist, and recommended roadside assistance dispatch.",
};

export default function DiagnosePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-muted/20">
        <AiDiagnosePanel />
      </main>
      <Footer />
    </>
  );
}
