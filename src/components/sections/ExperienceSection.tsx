"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, MapPin, Sparkles, Terminal } from "lucide-react";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { EXPERIENCES, type ExperienceItem } from "@/data/experience";
import { MagneticWrap } from "@/components/motion/MotionPrimitives";
import type { AINavigateEventDetail } from "@/lib/ai-navigation";

gsap.registerPlugin(ScrollTrigger);

function ExperienceShowcaseCard({
  exp,
  isActive,
  isSpotlight,
}: {
  exp: ExperienceItem;
  isActive: boolean;
  isSpotlight: boolean;
}) {
  const cardRef = useRef<HTMLElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <article
      id={`exp-${exp.slug}`}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`exp-h-card group relative flex w-full shrink-0 flex-col justify-between overflow-hidden border bg-[#101314]/94 p-6 backdrop-blur-md transition-[border-color,box-shadow] duration-500 md:p-8 lg:w-[76vw] lg:max-w-[1040px] ${
        isSpotlight
          ? "border-[#D2FF00] shadow-[0_0_65px_-12px_rgba(210,255,0,0.48)]"
          : isActive
            ? "border-[#D2FF00]/65 shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
            : "border-white/15 opacity-90 hover:border-white/30"
      }`}
    >
      {/* Dynamic Pointer Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(500px circle at var(--mx, 50%) var(--my, 30%), rgba(210, 255, 0, 0.09), transparent 65%)",
        }}
      />

      {/* Top Signal Lime Accent Bar */}
      <div
        className={`absolute top-0 right-0 left-0 h-[3px] transition-opacity duration-500 ${
          isActive || isSpotlight
            ? "bg-gradient-to-r from-[#D2FF00] via-[#D2FF00]/70 to-transparent opacity-100"
            : "bg-gradient-to-r from-white/25 to-transparent opacity-40"
        }`}
      />

      {/* Giant Hollow Index Watermark inside card (drifts with horizontal parallax) */}
      <div
        aria-hidden="true"
        className="exp-card-num text-stroke-subtle pointer-events-none absolute -right-4 -bottom-10 hidden font-display text-[13rem] leading-none font-extrabold select-none lg:block"
      >
        {exp.index}
      </div>

      {/* TOP HEADER: Logo + Company + Metric */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-5">
        <div className="flex items-center gap-4">
          <div
            data-keep-dark={exp.logoSurface === "dark" ? "true" : undefined}
            className={`flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-xl border shadow-lg md:h-15 md:w-15 ${
              exp.logoSurface === "light"
                ? "border-white/25 bg-[#F4F6FB] p-2"
                : exp.logoSurface === "brand"
                  ? "border-white/20 bg-[#006FCF]"
                  : "border-white/15 bg-[#090A0B]"
            }`}
          >
            <Image
              src={exp.logoUrl}
              alt={`${exp.company} logo`}
              width={60}
              height={60}
              unoptimized
              className={`h-full w-full ${
                exp.logoSurface === "light" ? "object-contain" : "object-cover"
              }`}
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#D2FF00]">
              <Terminal className="h-3.5 w-3.5" />
              <span className="font-bold tracking-[0.18em]">{`${exp.index} // ${exp.companyTag}`}</span>
              <span className="hidden text-white/30 sm:inline">•</span>
              <span className="hidden text-[#989E95] sm:inline">{exp.period}</span>
            </div>
            <h3 className="mt-1.5 font-display text-4xl leading-[0.9] font-extrabold text-white uppercase md:text-5xl">
              {exp.company}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="font-editorial text-xl text-[#D2FF00] md:text-2xl">{exp.role}</p>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#989E95]">
                <MapPin className="h-3 w-3 text-[#D2FF00]" />
                <span>{exp.location}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Heroic Metric Callout */}
        <div className="border-l-2 border-[#D2FF00]/60 pl-4 text-left sm:border-l-0 sm:pl-0 sm:text-right">
          <div className="font-display text-4xl leading-none font-extrabold text-[#D2FF00] md:text-5xl">
            {exp.headlineMetric}
          </div>
          <div className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#C5CBC0]">
            {exp.headlineMetricLabel}
          </div>
        </div>
      </div>

      {/* MAIN BODY: 2-Column Editorial Split */}
      <div className="relative z-10 mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: High-Impact Production Bullets */}
        <div className="lg:col-span-7">
          <ul className="space-y-3">
            {exp.bullets.map((bullet) => (
              <li
                key={bullet}
                className="flex items-start gap-3 text-sm leading-relaxed text-[#EBEEE6] md:text-[14.5px]"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#D2FF00]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: 2x2 KPI Telemetry + Engineering Focus */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="grid grid-cols-2 gap-2.5">
            {exp.highlights.map((h) => (
              <div
                key={h.label}
                className="border border-white/12 bg-[#090A0B]/95 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D2FF00]/60 hover:shadow-[0_10px_24px_-12px_rgba(210,255,0,0.3)]"
              >
                <div className="font-mono text-[9px] tracking-[0.15em] text-[#989E95]">
                  {h.label}
                </div>
                <div className="mt-1 font-display text-2xl leading-none font-extrabold text-[#D2FF00]">
                  {h.value}
                </div>
              </div>
            ))}
          </div>

          <div className="border border-white/10 bg-[#090A0B]/85 p-3.5">
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[9px] font-semibold tracking-[0.2em] text-[#D2FF00]">
              <Sparkles className="h-3 w-3" />
              <span>KEY ENGINEERING AREAS</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {exp.focusAreas.map((area) => (
                <div
                  key={area}
                  className="flex items-center gap-1.5 font-mono text-[11px] text-[#D4D8D0]"
                >
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#D2FF00]" />
                  <span className="truncate">{area}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER: Stack Pills + Role Details CTA */}
      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
        <div className="flex flex-wrap gap-1.5">
          {exp.stack.map((tech) => (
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
            href={`/experience/${exp.slug}`}
            data-cursor="VIEW ROLE"
            className="btn-wipe group/btn inline-flex items-center gap-2 bg-[#D2FF00] px-5 py-3 font-mono text-xs font-bold tracking-[0.16em] text-[#090A0B] uppercase"
          >
            <span>VIEW ROLE DETAILS</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </TransitionLink>
        </MagneticWrap>
      </div>
    </article>
  );
}

export function ExperienceSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [spotlightSlug, setSpotlightSlug] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const ghostTextRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const scrollToExperienceIndex = useCallback((idx: number, slug?: string) => {
    const clamped = Math.max(0, Math.min(EXPERIENCES.length - 1, idx));
    setActiveIdx(clamped);

    if (slug) {
      setSpotlightSlug(slug);
    }

    const st = scrollTriggerRef.current;
    if (st && window.innerWidth >= 1024) {
      const progress = EXPERIENCES.length > 1 ? clamped / (EXPERIENCES.length - 1) : 0;
      const targetY = st.start + progress * (st.end - st.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return true;
    }

    const card = document.getElementById(`exp-${EXPERIENCES[clamped].slug}`);
    if (card) {
      const top = Math.max(0, card.getBoundingClientRect().top + window.scrollY - 88);
      window.scrollTo({ top, behavior: "smooth" });
      return true;
    }
    return false;
  }, []);

  // Listen for AI/Hero jump events and scroll directly to the exact horizontal card
  useEffect(() => {
    let timer: number | undefined;
    const onAINavigate = (e: Event) => {
      const detail = (e as CustomEvent<AINavigateEventDetail>).detail;
      if (!detail || detail.sectionId !== "experience") return;

      const idx = detail.itemSlug
        ? Math.max(
            0,
            EXPERIENCES.findIndex((exp) => exp.slug === detail.itemSlug)
          )
        : 0;
      const targetSlug = EXPERIENCES[idx].slug;

      e.preventDefault();
      scrollToExperienceIndex(idx, targetSlug);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setSpotlightSlug(null), 3600);
    };

    window.addEventListener("portfolio:ai-navigate", onAINavigate);
    return () => {
      window.removeEventListener("portfolio:ai-navigate", onAINavigate);
      window.clearTimeout(timer);
    };
  }, [scrollToExperienceIndex]);

  // Lando-style Pinned Horizontal ScrollTrack on Desktop + Staggered Left-to-Right Reveals on Mobile
  useEffect(() => {
    const section = sectionRef.current;
    const pinStage = pinStageRef.current;
    const track = trackRef.current;
    if (!section || !pinStage || !track) return;

    const mm = gsap.matchMedia();

    // Desktop (>= 1024px) & motion enabled: Vertical scroll scrubs smooth horizontal track!
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const getScrollDistance = () => {
        const viewportW = pinStage.clientWidth || window.innerWidth;
        const padRight = Math.max(64, viewportW * 0.08);
        return Math.max(0, track.scrollWidth - viewportW + padRight);
      };

      const setSkew = gsap.quickTo(track, "skewX", {
        duration: 0.38,
        ease: "power3.out",
      });
      let skewResetTimer: number | undefined;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinStage,
          start: "top top",
          end: () => `+=${Math.max(1200, getScrollDistance() * 1.15)}`,
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            scrollTriggerRef.current = self;
            const p = self.progress;

            // Update horizontal telemetry bar
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, p)})`;
            }

            // Active sector calculation
            const nextIdx = Math.min(
              EXPERIENCES.length - 1,
              Math.round(p * (EXPERIENCES.length - 1))
            );
            setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));

            // Lando-style kinetic velocity micro-skew that settles back smoothly
            const vel = gsap.utils.clamp(-1.8, 1.8, -self.getVelocity() / 900);
            setSkew(vel);
            window.clearTimeout(skewResetTimer);
            skewResetTimer = window.setTimeout(() => setSkew(0), 90);
          },
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger ?? null;

      // Primary horizontal glide: cards sweep right-to-left cleanly across the stage
      tl.to(
        track,
        {
          x: () => -getScrollDistance(),
          ease: "none",
        },
        0
      );

      // Parallax background hollow watermark gliding across
      if (ghostTextRef.current) {
        tl.to(
          ghostTextRef.current,
          {
            xPercent: -28,
            ease: "none",
          },
          0
        );
      }

      // Subtle counter-parallax on the giant index numerals inside each card
      const cardNums = track.querySelectorAll(".exp-card-num");
      if (cardNums.length > 0) {
        tl.fromTo(
          cardNums,
          { x: 45 },
          { x: -45, ease: "none" },
          0
        );
      }

      return () => {
        window.clearTimeout(skewResetTimer);
        scrollTriggerRef.current = null;
      };
    });

    // Mobile / Tablet (< 1024px): Smooth left-to-right kinetic slide-in cards on vertical scroll
    mm.add("(max-width: 1023px)", () => {
      const cards = track.querySelectorAll(".exp-h-card");
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { x: i % 2 === 0 ? -42 : 42, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power4.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              once: true,
            },
          }
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative z-10 overflow-x-clip border-t border-white/10"
    >
      {/* Pinned 100vh Motorsport Horizontal Deck on Desktop, Natural Flow on Mobile */}
      <div
        ref={pinStageRef}
        className="relative flex flex-col justify-between py-20 lg:h-screen lg:min-h-[700px] lg:justify-center lg:overflow-hidden lg:pt-20 lg:pb-16"
      >
        {/* Giant Parallax Hollow Ghost Watermark */}
        <div
          ref={ghostTextRef}
          aria-hidden="true"
          className="text-stroke-subtle pointer-events-none absolute top-14 left-6 hidden font-display text-[14rem] leading-none font-extrabold tracking-[-0.03em] whitespace-nowrap uppercase select-none lg:block"
        >
          EXPERIENCE // TRACK RECORD
        </div>

        {/* TOP HEADER + INTERACTIVE SECTOR RAIL */}
        <div className="relative z-20 mx-auto w-full max-w-[1380px] px-6 md:px-10">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#D2FF00]">
                01 // PRODUCTION TRACK RECORD
              </p>
              <h2 className="mt-2 font-display text-5xl leading-[0.88] font-extrabold tracking-[-0.02em] text-white uppercase md:text-6xl">
                FOUR{" "}
                <span className="font-editorial font-normal text-[#D2FF00] lowercase">
                  internships,
                </span>{" "}
                REAL IMPACT.
              </h2>
            </div>

            {/* Interactive 4-Company Motorsport Sector Selector */}
            <div className="flex flex-col items-start gap-2.5 lg:items-end">
              <div className="flex flex-wrap items-center gap-1.5">
                {EXPERIENCES.map((exp, idx) => {
                  const isCurrent = idx === activeIdx;
                  return (
                    <button
                      key={exp.slug}
                      type="button"
                      onClick={() => scrollToExperienceIndex(idx, exp.slug)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-all ${
                        isCurrent
                          ? "border-[#D2FF00] bg-[#D2FF00] font-bold text-[#090A0B]"
                          : "border-white/15 bg-[#0D1011]/90 text-[#C5CBC0] hover:border-[#D2FF00]/60 hover:text-white"
                      }`}
                    >
                      <span>{exp.index}</span>
                      <span className="hidden sm:inline">{exp.company}</span>
                    </button>
                  );
                })}
              </div>

              {/* Real-Time Horizontal Scroll Scrub Progress Rail (Desktop) */}
              <div className="hidden w-full max-w-[420px] items-center gap-3 lg:flex">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#989E95]">
                  SCROLL ↓ TO GLIDE →
                </span>
                <div className="h-[3px] flex-1 overflow-hidden bg-white/12">
                  <div
                    ref={progressBarRef}
                    className="h-full w-full origin-left bg-[#D2FF00] will-change-transform"
                    style={{ transform: "scaleX(0.06)" }}
                  />
                </div>
                <span className="font-mono text-[10px] font-bold text-[#D2FF00]">
                  {`0${activeIdx + 1}/0${EXPERIENCES.length}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* HORIZONTAL SCROLL-SCRUBBED TRACK (Vertical stack on <lg, Pinned horizontal glide on >=lg) */}
        <div className="relative z-10 mt-7 w-full lg:mt-8">
          <div
            ref={trackRef}
            className="flex flex-col gap-6 px-6 md:px-10 lg:w-max lg:flex-row lg:items-stretch lg:gap-8 lg:pl-[max(2.5rem,calc((100vw-1380px)/2+2.5rem))] lg:pr-24 will-change-transform"
          >
            {EXPERIENCES.map((exp, idx) => (
              <ExperienceShowcaseCard
                key={exp.slug}
                exp={exp}
                isActive={idx === activeIdx}
                isSpotlight={spotlightSlug === exp.slug}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
