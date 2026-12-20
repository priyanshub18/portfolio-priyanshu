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
      className="relative z-10 border-t border-white/12 bg-[#060C08]/85 py-24 backdrop-blur-sm md:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="mb-8 flex items-center justify-between font-mono text-xs tracking-[0.24em]">
          <span className="font-semibold text-[#1EE67A]">SOVEREIGN ENGINEERING ETHOS</span>
          <span className="text-[#C49347]">SCROLL-SYNCED DIRECTIVE</span>
        </div>

        <p className="font-sovereign text-[clamp(2rem,4.8vw,4.3rem)] leading-[1.08] font-extrabold tracking-[0.02em] text-[#F1F4F2] uppercase">
          {TOKENS.map((token, idx) => (
            <span
              key={idx}
              className={`scrub-word mr-[0.26em] inline-block ${
                token.lime ? "text-[#1EE67A]" : token.serif ? "text-[#C49347]" : "text-[#F1F4F2]"
              }`}
            >
              {token.text}
            </span>
          ))}
        </p>

        {/* Scroll-Scrubbed Emerald Progress Beam */}
        <div className="mt-12 h-[2px] w-full overflow-hidden bg-white/10">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#0E8544] via-[#1EE67A] to-[#C49347] shadow-[0_0_16px_#1EE67A]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}
