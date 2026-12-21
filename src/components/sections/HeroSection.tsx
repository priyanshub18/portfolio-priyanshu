"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, FileText } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { MagneticWrap } from "@/components/motion/MotionPrimitives";

gsap.registerPlugin(ScrollTrigger);

const ATTRACTOR_LABELS = [
  { id: "01", name: "LORENZ-63 BUTTERFLY", eq: "σ=10 ρ=28 β=8/3" },
  { id: "02", name: "AIZAWA CHAOS TORUS", eq: "a=0.95 d=3.5" },
  { id: "03", name: "HALVORSEN 3-FOLD KNOT", eq: "a=1.40 SYMMETRIC" },
] as const;

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [attractorIdx, setAttractorIdx] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (contentRef.current) {
        gsap.to(contentRef.current, {
          y: -60,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      gsap.set(".hero-mask-line", { yPercent: 115, rotate: 1.5, opacity: 0 });
      gsap.set(".hero-fade-in", { y: 26, opacity: 0 });

      let played = false;
      const playEntrance = () => {
        if (played) return;
        played = true;

        const tl = gsap.timeline();
        tl.to(".hero-mask-line", {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.11,
          ease: "expo.out",
        }).to(
          ".hero-fade-in",
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.08,
            ease: "power4.out",
          },
          "-=0.62"
        );
      };

      const onPreloaderDone = () => {
        window.setTimeout(playEntrance, 180);
      };

      window.addEventListener("portfolio:preloader-done", onPreloaderDone);
      const fallbackTimer = window.setTimeout(playEntrance, 2200);

      return () => {
        window.removeEventListener("portfolio:preloader-done", onPreloaderDone);
        window.clearTimeout(fallbackTimer);
      };
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onAttractorChange = (e: Event) => {
      const detail = (e as CustomEvent<{ index: number }>).detail;
      if (detail && typeof detail.index === "number") {
        setAttractorIdx(detail.index % ATTRACTOR_LABELS.length);
      }
    };
    window.addEventListener("portfolio:attractor-change", onAttractorChange);
    return () => window.removeEventListener("portfolio:attractor-change", onAttractorChange);
  }, []);

  const triggerPulse = () => {
    window.dispatchEvent(new CustomEvent("portfolio:pulse-3d"));
  };

  const activeAttractor = ATTRACTOR_LABELS[attractorIdx];

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative z-10 flex min-h-screen flex-col justify-between overflow-hidden pt-20 pb-8"
    >
      {/* Clean 50/50 Split: Typography Left | Persistent 3D World Unobstructed on Right */}
      <div className="mx-auto my-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 items-center gap-6 px-6 py-8 md:px-10 lg:grid-cols-12">
        {/* LEFT: High-Contrast Editorial Typography */}
        <div ref={contentRef} className="relative z-20 lg:col-span-6">
          <div className="hero-fade-in mb-7 inline-flex items-center gap-2.5 border border-[#00F5FF]/45 bg-[#00F5FF]/10 px-4 py-1.5 font-mono text-xs font-semibold tracking-[0.18em] text-[#00F5FF] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-gradient-to-r from-[#00F5FF] via-[#D2FF00] to-[#FF1E8A] animate-beacon" />
            <span>{PROFILE.badge}</span>
          </div>

          <h1 className="text-hero-shadow font-display text-[clamp(3.8rem,8.4vw,7.8rem)] leading-[0.84] font-extrabold tracking-[-0.02em] text-white uppercase">
            <span className="block overflow-hidden py-1">
              <span className="hero-mask-line block">PRIYANSHU</span>
            </span>
            <span className="block overflow-hidden py-1">
              <span className="hero-mask-line text-aurora block">BHARDWAJ</span>
            </span>
            <span className="mt-2 block overflow-hidden py-1 text-[clamp(2rem,4.2vw,3.9rem)] leading-[1.02] font-normal normal-case">
              <span className="hero-mask-line block">
                <span className="font-editorial text-white">Backend</span>{" "}
                <span className="font-editorial text-aurora-cool">&amp; AI Systems.</span>
              </span>
            </span>
          </h1>

          <div className="hero-fade-in relative mt-7 flex items-start gap-4 pl-5">
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-0 w-[2px] bg-gradient-to-b from-[#00F5FF] via-[#8B5CF6] to-[#FF1E8A]"
            />
            <p className="max-w-lg text-base leading-relaxed font-medium text-[#E4E8F5] md:text-lg">
              {PROFILE.shortBio}
            </p>
          </div>

          <div className="hero-fade-in mt-9 flex flex-wrap items-center gap-4">
            <MagneticWrap>
              <a
                href="#experience"
                data-cursor="EXPLORE"
                className="btn-wipe btn-aurora group inline-flex items-center gap-3 px-7 py-4 font-mono text-xs font-bold tracking-[0.18em] uppercase transition-colors"
              >
                <span>EXPLORE WORK</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:translate-y-1" />
              </a>
            </MagneticWrap>

            <MagneticWrap>
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="RESUME"
                className="inline-flex items-center gap-2.5 border border-white/25 bg-[#07080D]/80 px-7 py-4 font-mono text-xs font-semibold tracking-[0.18em] text-white uppercase backdrop-blur-md transition-all hover:border-[#00F5FF] hover:text-[#00F5FF]"
              >
                <FileText className="h-4 w-4 text-[#00F5FF]" />
                <span>RESUME PDF</span>
              </a>
            </MagneticWrap>
          </div>
        </div>

        {/* RIGHT: Open Interactive Stage Framing the Morphing Strange Attractor */}
        <button
          type="button"
          onClick={triggerPulse}
          aria-label="Morph 3D strange attractor"
          data-cursor="MORPH 3D"
          className="group relative z-10 flex h-[360px] w-full cursor-pointer items-end justify-end bg-transparent p-2 focus:outline-none sm:h-[440px] lg:col-span-6 lg:h-[76vh]"
        >
          <span className="hero-fade-in inline-flex items-center gap-2.5 border border-white/15 bg-[#07080D]/75 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#C8CEE0] uppercase backdrop-blur-md transition-colors group-hover:border-[#00F5FF]/60 group-hover:text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#00F5FF] via-[#D2FF00] to-[#FF1E8A] animate-beacon" />
            <span className="text-white">{`${activeAttractor.id} // ${activeAttractor.name}`}</span>
            <span className="hidden text-[#949BB0] sm:inline">• AUTO-MORPH</span>
          </span>
        </button>
      </div>

      {/* Bottom Telemetry Line */}
      <div className="hero-fade-in relative z-10 mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-white/15 px-6 pt-5 font-mono text-xs tracking-[0.2em] text-[#C8CEE0] md:px-10">
        <span>NIT JALANDHAR • B.TECH CSE (9.52 CGPA)</span>
        <span className="text-aurora font-semibold">GATE 2026 AIR 1129 • SCROLL ↓</span>
      </div>
    </section>
  );
}
