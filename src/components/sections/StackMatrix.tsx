"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award } from "lucide-react";
import { PROFILE, type AchievementItem } from "@/data/profile";

gsap.registerPlugin(ScrollTrigger);

function HolographicPassCard({ ach, index }: { ach: AchievementItem; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 16;
    const rotX = (0.5 - py) * 14;
    const angle = Math.round(Math.atan2(py - 0.5, px - 0.5) * (180 / Math.PI) + 135);

    el.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(8px)`;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--foil-angle", `${angle}deg`);
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = "perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      data-cursor="PASS"
      style={{ transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)" }}
      className="ach-card group relative flex flex-col justify-between overflow-hidden border border-white/18 bg-[#0A120E] p-6 will-change-transform hover:border-[#1EE67A]"
    >
      {/* Dynamic Iridescent Holographic Foil Reflection Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `
            radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(30,230,122,0.3), transparent 62%),
            linear-gradient(var(--foil-angle, 130deg), transparent 22%, rgba(30,230,122,0.22) 44%, rgba(219,216,204,0.26) 50%, rgba(196,147,71,0.22) 56%, transparent 78%)
          `,
          mixBlendMode: "screen",
        }}
      />

      {/* Metallic Paddock Pass Lanyard Slot Cutout */}
      <div className="relative z-10 mb-5 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#1EE67A]">
          {`PASS // 0${index + 1}`}
        </span>
        <span className="h-1.5 w-10 rounded-full border border-white/20 bg-[#040706]" />
        <span className="font-mono text-[10px] tracking-[0.18em] text-[#989E95]">{ach.year}</span>
      </div>

      {/* Center Foil Emblem */}
      <div className="relative z-10 my-3">
        <div className="inline-flex items-center gap-1.5 border border-[#1EE67A]/40 bg-[#1EE67A]/10 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.2em] text-[#1EE67A]">
          <Award className="h-3 w-3" />
          <span>VERIFIED HONORS</span>
        </div>
        <div className="mt-4 font-display text-5xl leading-[0.88] font-extrabold tracking-[-0.02em] text-[#1EE67A]">
          {ach.rank}
        </div>
        <div className="mt-2 font-display text-xl font-bold text-white uppercase">
          {ach.title}
        </div>
        <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#C5CBC0]">{ach.detail}</p>
      </div>

      {/* Bottom Embossed Paddock Serial Barcode */}
      <div className="relative z-10 mt-6 flex items-center justify-between border-t border-white/12 pt-3.5">
        <div className="flex items-end gap-[2px]" aria-hidden="true">
          {[14, 8, 16, 10, 14, 18, 8, 12, 16, 9, 15, 11, 16].map((h, i) => (
            <span
              key={i}
              className="w-[2px] bg-white/35 transition-colors group-hover:bg-[#1EE67A]/80"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
        <span className="font-mono text-[9px] tracking-[0.22em] text-[#989E95]">
          {`NITJ-27-0${index + 1}`}
        </span>
      </div>
    </div>
  );
}

export function StackMatrix() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ach-card",
        { y: 46, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".ach-grid",
            start: "top 82%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".skill-row",
        { x: -28, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".skills-list",
            start: "top 84%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="stack"
      ref={sectionRef}
      className="relative z-10 border-t border-white/12 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        {/* 3D Holographic Foil Collectible Paddock Passes */}
        <div className="mb-20">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#1EE67A]">
                03 // SOVEREIGN HONORS
              </p>
              <h2 className="mt-3 font-sovereign text-4xl leading-[0.95] font-black tracking-[0.03em] uppercase md:text-6xl">
                <span className="text-forged-steel">PROVEN</span>{" "}
                <span className="text-doom-emerald">COMPETITIVE</span>{" "}
                <span className="text-forged-steel">EDGE.</span>
              </h2>
            </div>
            <span className="font-mono text-xs tracking-[0.18em] text-[#989E95]">
              HOVER PASSES FOR HOLOGRAPHIC FOIL
            </span>
          </div>

          <div className="ach-grid mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROFILE.achievements.map((ach, i) => (
              <HolographicPassCard key={ach.title} ach={ach} index={i} />
            ))}
          </div>
        </div>

        {/* High-Contrast Technical Stack Rows */}
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#1EE67A]">
            04 // TECHNICAL STACK
          </p>
          <div className="skills-list mt-7 divide-y divide-white/12 border-y border-white/12">
            {PROFILE.skills.map((group) => (
              <div
                key={group.label}
                className="skill-row grid grid-cols-1 items-center gap-4 py-5 md:grid-cols-12"
              >
                <div className="font-mono text-xs font-semibold tracking-[0.22em] text-[#1EE67A] md:col-span-3">
                  {group.label}
                </div>
                <div className="flex flex-wrap gap-2.5 md:col-span-9">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="border border-white/15 bg-[#0A120E]/90 px-3.5 py-1.5 font-mono text-xs font-medium text-white transition-all hover:-translate-y-0.5 hover:border-[#1EE67A] hover:bg-[#1EE67A] hover:text-[#040706]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
