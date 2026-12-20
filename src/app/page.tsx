import { HeroSection } from "@/components/sections/HeroSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { KineticStatement } from "@/components/sections/KineticStatement";
import { ProjectsTrack } from "@/components/sections/ProjectsTrack";
import { LiveTelemetrySection } from "@/components/sections/LiveTelemetrySection";
import { StackMatrix } from "@/components/sections/StackMatrix";
import { AskPriyanshuBar } from "@/components/sections/AskPriyanshuBar";
import { InteractiveTerminal } from "@/components/sections/InteractiveTerminal";
import { ContactFooter } from "@/components/sections/ContactFooter";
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
          "GATE 2026 AIR 1129",
          "NIT JALANDHAR RANK 02",
        ]}
      />
      <ExperienceSection />
      <KineticStatement />
      <ProjectsTrack />
      <LiveTelemetrySection />
      <StackMatrix />
      <AskPriyanshuBar />
      <InteractiveTerminal />
      <ContactFooter />
    </main>
  );
}
