"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const TOKENS: Array<{ text: string; colorClass?: string; serif?: boolean }> = [
  { text: "Four" },
  { text: "internships" },
  { text: "across" },
  { text: "YC S26,", colorClass: "text-[#00F5FF]" },
  { text: "American Express", colorClass: "text-[#FF9E00]" },
  { text: "&" },
  { text: "AI SaaS" },
  { text: "—" },
  { text: "shipping" },
  { text: "low-latency", serif: true, colorClass: "text-[#A855F7]" },
  { text: "agent" },
  { text: "gateways," },
  { text: "async" },
  { text: "LLM" },
  { text: "pipelines," },
  { text: "and" },
  { text: "real-time", serif: true, colorClass: "text-[#FF1E8A]" },
  { text: "backend" },
  { text: "systems.", colorClass: "text-[#D2FF00]" },
];

export function KineticStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll(".scrub-word");
      gsap.fromTo(
        words,
        { opacity: 0.14, y: 12 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 78%",
            end: "bottom 52%",
            scrub: 0.4,
            onUpdate: (self) => {
              if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${self.progress})`;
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
      className="relative z-10 border-t border-white/12 bg-[#090B12]/90 py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="mb-8 flex items-center justify-between font-mono text-xs tracking-[0.24em]">
          <span className="text-aurora font-semibold">ENGINEERING ETHOS</span>
          <span className="text-[#949BB0]">SCROLL-SYNCED MANIFESTO</span>
        </div>

        <p className="font-display text-[clamp(2.4rem,5.8vw,5.2rem)] leading-[0.98] font-extrabold tracking-[-0.015em] text-white uppercase">
          {TOKENS.map((token, idx) => (
            <span
              key={idx}
              className={`scrub-word mr-[0.24em] inline-block ${
                token.serif ? "font-editorial font-normal lowercase" : ""
              } ${token.colorClass ?? "text-white"}`}
            >
              {token.text}
            </span>
          ))}
        </p>

        {/* Scroll-Scrubbed Aurora Progress Beam */}
        <div className="mt-12 h-[2px] w-full overflow-hidden bg-white/10">
          <div
            ref={progressRef}
            className="bg-aurora-bar h-full w-full origin-left"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}
