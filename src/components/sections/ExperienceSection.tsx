"use client";

import React, { useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/layout/TransitionLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, MapPin, Sparkles, Terminal } from "lucide-react";
import { EXPERIENCES } from "@/data/experience";
import { MagneticWrap } from "@/components/motion/MotionPrimitives";
import type { AINavigateEventDetail } from "@/lib/ai-navigation";

gsap.registerPlugin(ScrollTrigger);

export function ExperienceSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [aiSpotlight, setAiSpotlight] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const active = EXPERIENCES[activeIdx];

  useEffect(() => {
    let timer: number | undefined;
    const onAINavigate = (e: Event) => {
      const detail = (e as CustomEvent<AINavigateEventDetail>).detail;
      if (!detail || detail.sectionId !== "experience") return;
      if (detail.itemSlug) {
        const idx = EXPERIENCES.findIndex((exp) => exp.slug === detail.itemSlug);
        if (idx !== -1) setActiveIdx(idx);
      }
      setAiSpotlight(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAiSpotlight(false), 3600);
    };
    window.addEventListener("portfolio:ai-navigate", onAINavigate);
    return () => {
      window.removeEventListener("portfolio:ai-navigate", onAINavigate);
      window.clearTimeout(timer);
    };
  }, []);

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
      {/* Hollow Motorsport Ghost Watermark */}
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
            <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#D2FF00]">
              01 // PRODUCTION TRACK RECORD
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.88] font-extrabold tracking-[-0.02em] text-white uppercase md:text-7xl">
              FOUR{" "}
              <span className="font-editorial font-normal text-[#D2FF00] lowercase">
                internships,
              </span>{" "}
              REAL IMPACT.
            </h2>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-[#C5CBC0]">
            <span className="h-2 w-2 rounded-full bg-[#D2FF00] animate-beacon" />
            <span>SELECT A COMPANY TO INSPECT</span>
          </div>
        </div>

        {/* Split-Deck Pit-Wall Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: 4 Interactive Company Selector Cards */}
          <div className="flex flex-col gap-3.5 lg:col-span-5">
            {EXPERIENCES.map((exp, idx) => {
              const isSelected = idx === activeIdx;

              return (
                <button
                  key={exp.slug}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  data-cursor="INSPECT"
                  className={`exp-reveal group relative flex flex-col justify-between overflow-hidden border p-6 text-left transition-all duration-300 ${isSelected
                      ? "lime-glow border-[#D2FF00] bg-[#161B12] translate-x-1"
                      : "border-white/12 bg-[#111315]/90 hover:translate-x-1.5 hover:border-white/35 hover:bg-[#16191C]"
                    }`}
                >
                  <span
                    className={`absolute top-0 bottom-0 left-0 w-1.5 transition-all duration-300 ${isSelected ? "bg-[#D2FF00]" : "bg-transparent group-hover:bg-[#D2FF00]/45"
                      }`}
                  />

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-xs font-bold ${isSelected ? "text-[#D2FF00]" : "text-[#989E95]"
                          }`}
                      >
                        {exp.index}
                      </span>
                      <span
                        className={`px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.16em] ${isSelected
                            ? "bg-[#D2FF00] text-[#090A0B]"
                            : "border border-white/12 bg-[#090A0B] text-[#B8BEB4]"
                          }`}
                      >
                        {exp.companyTag}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#989E95]">{exp.period}</span>
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-display text-3xl leading-none font-extrabold tracking-[0.01em] text-white uppercase">
                        {exp.company}
                      </h3>
                      <p className="mt-1.5 text-sm font-medium text-[#D4D8D0]">{exp.role}</p>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="font-display text-3xl leading-none font-extrabold text-[#D2FF00]">
                        {exp.headlineMetric}
                      </div>
                      <div className="mt-1 font-mono text-[9px] tracking-[0.14em] text-[#989E95]">
                        {exp.headlineMetricLabel}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Dramatic Live Telemetry Stage with Pointer Spotlight */}
          <div
            ref={stageRef}
            onMouseMove={handleStageMouseMove}
            className={`exp-reveal group relative flex flex-col justify-between overflow-hidden border bg-[#111415]/95 p-7 backdrop-blur-md transition-all duration-500 md:p-9 lg:col-span-7 ${
              aiSpotlight
                ? "border-[#D2FF00] shadow-[0_0_55px_-12px_rgba(210,255,0,0.42)]"
                : "border-white/15"
            }`}
          >
            {/* Dynamic Mouse-Tracked Spotlight Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(460px circle at var(--mx, 50%) var(--my, 30%), rgba(210, 255, 0, 0.10), transparent 65%)",
              }}
            />

            {/* Top Glowing Signal Lime Strip */}
            <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#D2FF00] via-[#D2FF00]/60 to-transparent" />

            <div className="relative z-10">
              {/* Stage Top Header */}
              <div className="stage-anim flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#D2FF00]">
                    <Terminal className="h-3.5 w-3.5" />
                    <span className="font-semibold tracking-[0.18em]">
                      {`${active.index} // ${active.companyTag}`}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-4xl leading-[0.92] font-extrabold text-white uppercase md:text-5xl">
                    {active.company}
                  </h3>
                  <p className="mt-1 font-editorial text-2xl text-[#D2FF00]">{active.role}</p>
                </div>

                <div className="flex flex-col items-start gap-1 font-mono text-xs text-[#C5CBC0] sm:items-end">
                  <span>{active.period}</span>
                  <span className="inline-flex items-center gap-1.5 text-[#989E95]">
                    <MapPin className="h-3.5 w-3.5 text-[#D2FF00]" />
                    <span>{active.location}</span>
                  </span>
                </div>
              </div>

              {/* 4 High-Contrast KPI Tiles */}
              <div className="stage-anim mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {active.highlights.map((h) => (
                  <div
                    key={h.label}
                    className="border border-white/12 bg-[#090A0B] p-3.5 transition-colors hover:border-[#D2FF00]/60"
                  >
                    <div className="font-mono text-[9px] tracking-[0.16em] text-[#989E95]">
                      {h.label}
                    </div>
                    <div className="mt-1.5 font-display text-2xl font-extrabold text-[#D2FF00]">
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
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#EBEEE6] md:text-[15px]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#D2FF00]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {/* Core Focus Strip (replaces architecture diagram cleanly) */}
              <div className="stage-anim mt-7 border border-white/10 bg-[#090A0B]/90 p-4">
                <div className="mb-3 flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D2FF00]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>KEY ENGINEERING AREAS</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {active.focusAreas.map((area) => (
                    <div
                      key={area}
                      className="flex items-center gap-2 font-mono text-xs text-[#D4D8D0]"
                    >
                      <span className="h-1 w-1 rounded-full bg-[#D2FF00]" />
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
                    className="border border-white/15 bg-[#090A0B] px-2.5 py-1 font-mono text-[11px] font-medium text-white"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <MagneticWrap>
                <TransitionLink
                  href={`/experience/${active.slug}`}
                  data-cursor="VIEW ROLE"
                  className="btn-wipe group inline-flex items-center gap-2.5 bg-[#D2FF00] px-6 py-3.5 font-mono text-xs font-bold tracking-[0.16em] text-[#090A0B] uppercase"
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
