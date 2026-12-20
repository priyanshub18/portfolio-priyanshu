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
      className="relative z-10 border-t border-white/12 bg-[#0B0D0B] py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="mb-8 flex items-center justify-between font-mono text-xs tracking-[0.24em]">
          <span className="font-semibold text-[#D2FF00]">ENGINEERING ETHOS</span>
          <span className="text-[#989E95]">SCROLL-SYNCED MANIFESTO</span>
        </div>

        <p className="font-display text-[clamp(2.4rem,5.8vw,5.2rem)] leading-[0.98] font-extrabold tracking-[-0.015em] text-white uppercase">
          {TOKENS.map((token, idx) => (
            <span
              key={idx}
              className={`scrub-word mr-[0.24em] inline-block ${
                token.serif ? "font-editorial font-normal lowercase" : ""
              } ${token.lime ? "text-[#D2FF00]" : "text-white"}`}
            >
              {token.text}
            </span>
          ))}
        </p>

        {/* Scroll-Scrubbed Progress Beam */}
        <div className="mt-12 h-[2px] w-full overflow-hidden bg-white/10">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-[#D2FF00]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}
