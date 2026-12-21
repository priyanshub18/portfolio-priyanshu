"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, FileText } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { MagneticWrap } from "@/components/motion/MotionPrimitives";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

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

  const triggerPulse = () => {
    window.dispatchEvent(new CustomEvent("portfolio:pulse-3d"));
  };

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
          <div className="hero-fade-in mb-7 inline-flex items-center gap-2.5 border border-[#D2FF00]/50 bg-[#D2FF00]/12 px-4 py-1.5 font-mono text-xs font-semibold tracking-[0.18em] text-[#D2FF00] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#D2FF00] animate-beacon" />
            <span>{PROFILE.badge}</span>
          </div>

          <h1 className="text-hero-shadow font-display text-[clamp(3.8rem,8.4vw,7.8rem)] leading-[0.84] font-extrabold tracking-[-0.02em] text-white uppercase">
            <span className="block overflow-hidden py-1">
              <span className="hero-mask-line block">PRIYANSHU</span>
            </span>
            <span className="block overflow-hidden py-1">
              <span className="hero-mask-line block text-[#D2FF00]">BHARDWAJ</span>
            </span>
            <span className="mt-2 block overflow-hidden py-1 text-[clamp(2rem,4.2vw,3.9rem)] leading-[1.02] font-normal normal-case">
              <span className="hero-mask-line block">
                <span className="font-editorial text-white">Backend</span>{" "}
                <span className="font-editorial text-[#D2FF00]">&amp; AI Systems.</span>
              </span>
            </span>
          </h1>

          <div className="hero-fade-in mt-7 flex items-start gap-4 border-l-2 border-[#D2FF00] pl-5">
            <p className="max-w-lg text-base leading-relaxed font-medium text-[#E4E7E0] md:text-lg">
              {PROFILE.shortBio}
            </p>
          </div>

          <div className="hero-fade-in mt-9 flex flex-wrap items-center gap-4">
            <MagneticWrap>
              <a
                href="#experience"
                data-cursor="EXPLORE"
                className="btn-wipe group inline-flex items-center gap-3 bg-[#D2FF00] px-7 py-4 font-mono text-xs font-bold tracking-[0.18em] text-[#090A0B] uppercase transition-colors"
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
                className="inline-flex items-center gap-2.5 border border-white/25 bg-[#090A0B]/80 px-7 py-4 font-mono text-xs font-semibold tracking-[0.18em] text-white uppercase backdrop-blur-md transition-all hover:border-[#D2FF00] hover:text-[#D2FF00]"
              >
                <FileText className="h-4 w-4 text-[#D2FF00]" />
                <span>RESUME PDF</span>
              </a>
            </MagneticWrap>
          </div>
        </div>

        {/* RIGHT: Open Interactive Stage Framing the 3D Agent Gateway Mesh */}
        <button
          type="button"
          onClick={triggerPulse}
          aria-label="Trigger agent gateway packet burst"
          data-cursor="PING MESH"
          className="group relative z-10 flex h-[360px] w-full cursor-pointer items-end justify-end bg-transparent p-2 focus:outline-none sm:h-[440px] lg:col-span-6 lg:h-[76vh]"
        >
          <span className="hero-fade-in inline-flex items-center gap-2 border border-white/15 bg-[#090A0B]/70 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#989E95] uppercase backdrop-blur-md transition-colors group-hover:border-[#D2FF00]/60 group-hover:text-[#D2FF00]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D2FF00] animate-beacon" />
            <span>AGENT GATEWAY // CLICK TO PING</span>
          </span>
        </button>
      </div>

      {/* Bottom Telemetry Line */}
      <div className="hero-fade-in relative z-10 mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-white/15 px-6 pt-5 font-mono text-xs tracking-[0.2em] text-[#C5CBC0] md:px-10">
        <span>NIT JALANDHAR • B.TECH CSE (9.52 CGPA)</span>
        <span className="font-semibold text-[#D2FF00]">GATE 2026 AIR 1129 • SCROLL ↓</span>
      </div>
    </section>
  );
}
