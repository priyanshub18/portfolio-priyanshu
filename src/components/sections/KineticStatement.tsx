"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const TOKENS: Array<{ text: string; lime?: boolean; serif?: boolean }> = [
  { text: "Four" },
  { text: "internships" },
  { text: "across" },
  { text: "YC S26,", lime: true },
  { text: "American Express", lime: true },
  { text: "&" },
  { text: "AI SaaS" },
  { text: "—" },
  { text: "shipping" },
  { text: "low-latency", serif: true, lime: true },
  { text: "agent" },
  { text: "gateways," },
  { text: "async" },
  { text: "LLM" },
  { text: "pipelines," },
  { text: "and" },
  { text: "real-time", serif: true, lime: true },
  { text: "backend" },
  { text: "systems." },
];

export function KineticStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const beaconRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll(".scrub-word");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      gsap.fromTo(
        words,
        reduced
          ? { opacity: 0.4 }
          : { opacity: 0.12, y: 20, filter: "blur(5px)", scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          scale: 1,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            end: "bottom 50%",
            scrub: 0.45,
            onUpdate: (self) => {
              const p = self.progress;
              if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${p})`;
              }
              if (beaconRef.current) {
                beaconRef.current.style.left = `${(p * 100).toFixed(2)}%`;
              }
              if (pctRef.current) {
                pctRef.current.textContent = `${String(Math.round(p * 100)).padStart(2, "0")}%`;
              }
            },
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 border-t border-white/12 bg-[#0B0D0B] py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="mb-8 flex items-center justify-between font-mono text-xs tracking-[0.24em]">
          <span className="inline-flex items-center gap-2 font-semibold text-[#D2FF00]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D2FF00] animate-beacon" />
            <span>ENGINEERING ETHOS</span>
          </span>
          <span ref={pctRef} className="tabular-nums text-[#989E95]">
            00%
          </span>
        </div>

        <p className="font-display text-[clamp(2.4rem,5.8vw,5.2rem)] leading-[0.98] font-extrabold tracking-[-0.015em] text-white uppercase">
          {TOKENS.map((token, idx) => (
            <span
              key={idx}
              className={`scrub-word mr-[0.24em] inline-block will-change-transform ${
                token.serif ? "font-editorial font-normal lowercase" : ""
              } ${token.lime ? "text-[#D2FF00]" : "text-white"}`}
            >
              {token.text}
            </span>
          ))}
        </p>

        {/* Scroll-Scrubbed Progress Beam with Glowing Leading Beacon */}
        <div className="relative mt-12 h-[2px] w-full bg-white/10">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#D2FF00]/60 via-[#D2FF00] to-white"
            style={{ transform: "scaleX(0)" }}
          />
          <div
            ref={beaconRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D2FF00] shadow-[0_0_16px_4px_rgba(210,255,0,0.75)]"
            style={{ left: "0%" }}
          />
        </div>
      </div>
    </section>
  );
}
