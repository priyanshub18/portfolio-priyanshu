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
          duration: 1.08,
          stagger: 0.12,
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
      {/* Clean 50/50 Split: Monumental Doomsday Title Left | Forged 3D Monolith Right */}
      <div className="mx-auto my-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 items-center gap-6 px-6 py-8 md:px-10 lg:grid-cols-12">
        <div ref={contentRef} className="relative z-20 lg:col-span-6">
          <div className="hero-fade-in mb-7 inline-flex items-center gap-2.5 border border-[#1EE67A]/45 bg-[#0A1E12]/80 px-4 py-1.5 font-mono text-xs font-semibold tracking-[0.18em] text-[#1EE67A] shadow-[0_0_24px_rgba(30,230,122,0.16)] backdrop-blur-md">
            <span className="h-2 w-2 rotate-45 bg-[#1EE67A] animate-beacon" />
            <span>{PROFILE.badge}</span>
          </div>

          <h1 className="font-sovereign text-[clamp(3.1rem,6.8vw,6.2rem)] leading-[0.9] font-black tracking-[0.04em] uppercase">
            <span className="block overflow-hidden py-1">
              <span className="hero-mask-line text-forged-steel block">PRIYANSHU</span>
            </span>
            <span className="block overflow-hidden py-1">
              <span className="hero-mask-line text-doom-emerald block">BHARDWAJ</span>
            </span>
          </h1>

          {/* Signature Doomsday Metal-Flanked Subtitle Bar */}
          <div className="hero-fade-in mt-5 flex items-center gap-4">
            <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[#1EE67A]" />
            <span className="font-sovereign text-sm font-bold tracking-[0.34em] text-[#DBD8CC] uppercase md:text-base">
              BACKEND &amp; AI SYSTEMS
            </span>
            <span className="h-[1px] flex-1 max-w-[90px] bg-gradient-to-l from-transparent to-[#C49347]" />
          </div>

          <div className="hero-fade-in mt-7 flex items-start gap-4 border-l-2 border-[#1EE67A] pl-5">
            <p className="max-w-lg text-base leading-relaxed font-medium text-[#D6DDD8] md:text-lg">
              {PROFILE.shortBio}
            </p>
          </div>

          <div className="hero-fade-in mt-9 flex flex-wrap items-center gap-4">
            <MagneticWrap>
              <a
                href="#experience"
                data-cursor="EXPLORE"
                className="btn-wipe group inline-flex items-center gap-3 bg-[#1EE67A] px-7 py-4 font-mono text-xs font-bold tracking-[0.18em] text-[#040706] uppercase shadow-[0_0_28px_rgba(30,230,122,0.3)] transition-colors"
              >
                <span>ENTER ARCHIVE</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:translate-y-1" />
              </a>
            </MagneticWrap>

            <MagneticWrap>
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="DOSSIER"
                className="inline-flex items-center gap-2.5 border border-[#DBD8CC]/25 bg-[#08100C]/85 px-7 py-4 font-mono text-xs font-semibold tracking-[0.18em] text-[#F1F4F2] uppercase backdrop-blur-md transition-all hover:border-[#1EE67A] hover:text-[#1EE67A]"
              >
                <FileText className="h-4 w-4 text-[#C49347]" />
                <span>RESUME PDF</span>
              </a>
            </MagneticWrap>
          </div>
        </div>

        {/* RIGHT: Open Interactive Stage Framing the Persistent Forged Doom 3D Core */}
        <button
          type="button"
          onClick={triggerPulse}
          aria-label="Pulse 3D forged core"
          data-cursor="IGNITE"
          className="relative z-10 h-[360px] w-full cursor-pointer bg-transparent focus:outline-none sm:h-[440px] lg:col-span-6 lg:h-[76vh]"
        />
      </div>

      {/* Bottom Sovereign Telemetry Strip */}
      <div className="hero-fade-in relative z-10 mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-white/12 px-6 pt-5 font-mono text-xs tracking-[0.2em] text-[#B5C0B9] md:px-10">
        <span>NIT JALANDHAR • B.TECH CSE (9.52 CGPA)</span>
        <span className="font-semibold text-[#1EE67A]">GATE 2026 AIR 1129 • SCROLL ↓</span>
      </div>
    </section>
  );
}
