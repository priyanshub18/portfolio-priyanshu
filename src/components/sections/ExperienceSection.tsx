"use client";

import React, { useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/layout/TransitionLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, MapPin, Sparkles, Terminal } from "lucide-react";
import { EXPERIENCES } from "@/data/experience";
import { MagneticWrap } from "@/components/motion/MotionPrimitives";

gsap.registerPlugin(ScrollTrigger);

// Signature Aurora jewel accent per internship
const COMPANY_THEMES = [
  {
    hex: "#00F5FF",
    rgb: "0, 245, 255",
    surfaceBg: "#0B161E",
    inkOnAccent: "#07080D",
  },
  {
    hex: "#FF9E00",
    rgb: "255, 158, 0",
    surfaceBg: "#1A130A",
    inkOnAccent: "#07080D",
  },
  {
    hex: "#A855F7",
    rgb: "168, 85, 247",
    surfaceBg: "#150F21",
    inkOnAccent: "#FFFFFF",
  },
  {
    hex: "#FF1E8A",
    rgb: "255, 30, 138",
    surfaceBg: "#1D0E18",
    inkOnAccent: "#FFFFFF",
  },
] as const;

export function ExperienceSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const active = EXPERIENCES[activeIdx];
  const activeTheme = COMPANY_THEMES[activeIdx % COMPANY_THEMES.length];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".exp-reveal",
        { y: 48, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.09,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".stage-anim",
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.055,
          ease: "power4.out",
          clearProps: "transform",
        }
      );
    }, stage);

    return () => ctx.revert();
  }, [activeIdx]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative z-10 overflow-hidden py-24 md:py-32"
    >
      {/* Hollow Ghost Watermark */}
      <div
        aria-hidden="true"
        className="text-stroke-subtle pointer-events-none absolute -top-6 right-4 hidden font-display text-[13rem] leading-none font-extrabold tracking-[-0.03em] uppercase select-none lg:block"
      >
        EXPERIENCE
      </div>

      <div className="relative mx-auto max-w-[1380px] px-6 md:px-10">
        {/* High-Contrast Section Header */}
        <div className="exp-reveal mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#00F5FF]">
              01 // PRODUCTION TRACK RECORD
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.88] font-extrabold tracking-[-0.02em] text-white uppercase md:text-7xl">
              FOUR{" "}
              <span className="font-editorial text-aurora font-normal lowercase">
                internships,
              </span>{" "}
              REAL IMPACT.
            </h2>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-[#C8CEE0]">
            <span
              className="h-2 w-2 rounded-full animate-beacon"
              style={{ backgroundColor: activeTheme.hex }}
            />
            <span>SELECT A COMPANY TO INSPECT</span>
          </div>
        </div>

        {/* Split-Deck Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: 4 Interactive Company Selector Cards */}
          <div className="flex flex-col gap-3.5 lg:col-span-5">
            {EXPERIENCES.map((exp, idx) => {
              const isSelected = idx === activeIdx;
              const theme = COMPANY_THEMES[idx % COMPANY_THEMES.length];

              return (
                <button
                  key={exp.slug}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  data-cursor="INSPECT"
                  style={
                    isSelected
                      ? {
                          borderColor: theme.hex,
                          backgroundColor: theme.surfaceBg,
                          boxShadow: `0 0 0 1px rgba(${theme.rgb}, 0.35), 0 0 38px -10px rgba(${theme.rgb}, 0.45)`,
                        }
                      : undefined
                  }
                  className={`exp-reveal group relative flex flex-col justify-between overflow-hidden border p-6 text-left transition-all duration-300 ${
                    isSelected
                      ? "translate-x-1"
                      : "border-white/12 bg-[#0E1019]/90 hover:translate-x-1.5 hover:border-white/30 hover:bg-[#141724]"
                  }`}
                >
                  <span
                    className="absolute top-0 bottom-0 left-0 w-1.5 transition-all duration-300"
                    style={{
                      backgroundColor: isSelected ? theme.hex : `rgba(${theme.rgb}, 0.35)`,
                    }}
                  />

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="font-mono text-xs font-bold"
                        style={{ color: isSelected ? theme.hex : "#949BB0" }}
                      >
                        {exp.index}
                      </span>
                      <span
                        className="px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.16em]"
                        style={
                          isSelected
                            ? { backgroundColor: theme.hex, color: theme.inkOnAccent }
                            : {
                                border: "1px solid rgba(255,255,255,0.12)",
                                backgroundColor: "#07080D",
                                color: "#C8CEE0",
                              }
                        }
                      >
                        {exp.companyTag}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#949BB0]">{exp.period}</span>
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-display text-3xl leading-none font-extrabold tracking-[0.01em] text-white uppercase">
                        {exp.company}
                      </h3>
                      <p className="mt-1.5 text-sm font-medium text-[#D8DCE8]">{exp.role}</p>
                    </div>

                    <div className="shrink-0 text-right">
                      <div
                        className="font-display text-3xl leading-none font-extrabold"
                        style={{ color: theme.hex }}
                      >
                        {exp.headlineMetric}
                      </div>
                      <div className="mt-1 font-mono text-[9px] tracking-[0.14em] text-[#949BB0]">
                        {exp.headlineMetricLabel}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Live Telemetry Stage with Dynamic Company-Tinted Spotlight */}
          <div
            ref={stageRef}
            onMouseMove={handleStageMouseMove}
            className="exp-reveal group relative flex flex-col justify-between overflow-hidden border border-white/15 bg-[#0E1019]/95 p-7 backdrop-blur-md md:p-9 lg:col-span-7"
          >
            {/* Dynamic Mouse-Tracked Spotlight Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background: `radial-gradient(460px circle at var(--mx, 50%) var(--my, 30%), rgba(${activeTheme.rgb}, 0.14), transparent 65%)`,
              }}
            />

            {/* Top Glowing Accent Strip */}
            <div
              className="absolute top-0 right-0 left-0 h-1 transition-all duration-500"
              style={{
                background: `linear-gradient(90deg, ${activeTheme.hex}, rgba(${activeTheme.rgb}, 0.45), transparent)`,
              }}
            />

            <div className="relative z-10">
              {/* Stage Top Header */}
              <div className="stage-anim flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-5">
                <div>
                  <div
                    className="flex flex-wrap items-center gap-2.5 font-mono text-xs"
                    style={{ color: activeTheme.hex }}
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    <span className="font-semibold tracking-[0.18em]">
                      {`${active.index} // ${active.companyTag}`}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-4xl leading-[0.92] font-extrabold text-white uppercase md:text-5xl">
                    {active.company}
                  </h3>
                  <p
                    className="mt-1 font-editorial text-2xl"
                    style={{ color: activeTheme.hex }}
                  >
                    {active.role}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-1 font-mono text-xs text-[#C8CEE0] sm:items-end">
                  <span>{active.period}</span>
                  <span className="inline-flex items-center gap-1.5 text-[#949BB0]">
                    <MapPin className="h-3.5 w-3.5" style={{ color: activeTheme.hex }} />
                    <span>{active.location}</span>
                  </span>
                </div>
              </div>

              {/* 4 High-Contrast KPI Tiles */}
              <div className="stage-anim mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {active.highlights.map((h) => (
                  <div
                    key={h.label}
                    className="border border-white/12 bg-[#07080D] p-3.5 transition-colors hover:border-white/35"
                  >
                    <div className="font-mono text-[9px] tracking-[0.16em] text-[#949BB0]">
                      {h.label}
                    </div>
                    <div
                      className="mt-1.5 font-display text-2xl font-extrabold"
                      style={{ color: activeTheme.hex }}
                    >
                      {h.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Concise High-Impact Bullets */}
              <ul className="stage-anim mt-7 space-y-3.5">
                {active.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#E8ECF5] md:text-[15px]"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0"
                      style={{ backgroundColor: activeTheme.hex }}
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {/* Core Focus Strip */}
              <div className="stage-anim mt-7 border border-white/10 bg-[#07080D]/90 p-4">
                <div
                  className="mb-3 flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em]"
                  style={{ color: activeTheme.hex }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>KEY ENGINEERING AREAS</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {active.focusAreas.map((area) => (
                    <div
                      key={area}
                      className="flex items-center gap-2 font-mono text-xs text-[#D8DCE8]"
                    >
                      <span
                        className="h-1 w-1 rounded-full"
                        style={{ backgroundColor: activeTheme.hex }}
                      />
                      <span>{area}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Stack + Details CTA */}
            <div className="stage-anim relative z-10 mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6">
              <div className="flex flex-wrap gap-1.5">
                {active.stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-white/15 bg-[#07080D] px-2.5 py-1 font-mono text-[11px] font-medium text-white"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <MagneticWrap>
                <TransitionLink
                  href={`/experience/${active.slug}`}
                  data-cursor="VIEW ROLE"
                  style={{
                    backgroundColor: activeTheme.hex,
                    color: activeTheme.inkOnAccent,
                  }}
                  className="btn-wipe group inline-flex items-center gap-2.5 px-6 py-3.5 font-mono text-xs font-bold tracking-[0.16em] uppercase hover:text-[#07080D]"
                >
                  <span>VIEW ROLE DETAILS</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </TransitionLink>
              </MagneticWrap>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
