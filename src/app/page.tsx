import { HeroSection } from "@/components/sections/HeroSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { KineticStatement } from "@/components/sections/KineticStatement";
import { ProjectsTrack } from "@/components/sections/ProjectsTrack";
import { LiveTelemetrySection } from "@/components/sections/LiveTelemetrySection";
import { StackMatrix } from "@/components/sections/StackMatrix";
import { ContactFooter } from "@/components/sections/ContactFooter";
import { FloatingAIDock } from "@/components/ai/FloatingAIDock";
import { VelocityMarquee } from "@/components/motion/MotionPrimitives";

export default function HomePage() {
  return (
    <main className="relative">
      <HeroSection />
      <VelocityMarquee
        accent
        items={[
          "DECAWORK AI (YC S26)",
          "AMERICAN EXPRESS",
          "INTERACT AI",
          "EXAMATE",
          "LLM AGENT GATEWAYS",
          "$2.8M AMEX IMPACT",
        ]}
      />
      <ExperienceSection />
      <KineticStatement />
      <ProjectsTrack />
      <LiveTelemetrySection />
      <StackMatrix />
      <ContactFooter />
      <FloatingAIDock />
    </main>
  );
}
