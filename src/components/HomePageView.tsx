"use client";

import React from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { ProfessionalPortfolio } from "@/components/professional/ProfessionalPortfolio";
import { HeroSection } from "@/components/sections/HeroSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { KineticStatement } from "@/components/sections/KineticStatement";
import { ProjectsTrack } from "@/components/sections/ProjectsTrack";
import { LiveTelemetrySection } from "@/components/sections/LiveTelemetrySection";
import { StackMatrix } from "@/components/sections/StackMatrix";
import { ContactFooter } from "@/components/sections/ContactFooter";
import { FloatingAIDock } from "@/components/ai/FloatingAIDock";
import { VelocityMarquee } from "@/components/motion/MotionPrimitives";

export function HomePageView() {
  const { viewMode } = usePortfolio();

  if (viewMode === "professional") {
    return <ProfessionalPortfolio />;
  }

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
