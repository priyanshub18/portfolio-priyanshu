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
      className="ach-card group relative flex flex-col justify-between overflow-hidden border border-white/18 bg-[#101314] p-6 will-change-transform hover:border-[#D2FF00]"
    >
      {/* Dynamic Iridescent Holographic Foil Reflection Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `
            radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(210,255,0,0.28), transparent 62%),
            linear-gradient(var(--foil-angle, 130deg), transparent 22%, rgba(210,255,0,0.18) 44%, rgba(255,255,255,0.22) 50%, rgba(169,198,50,0.16) 56%, transparent 78%)
          `,
          mixBlendMode: "screen",
        }}
      />

      {/* Metallic Paddock Pass Lanyard Slot Cutout */}
      <div className="relative z-10 mb-5 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#D2FF00]">
          {`PASS // 0${index + 1}`}
        </span>
        <span className="h-1.5 w-10 rounded-full border border-white/20 bg-[#090A0B]" />
        <span className="font-mono text-[10px] tracking-[0.18em] text-[#989E95]">{ach.year}</span>
      </div>

      {/* Center Foil Emblem */}
      <div className="relative z-10 my-3">
        <div className="inline-flex items-center gap-1.5 border border-[#D2FF00]/40 bg-[#D2FF00]/10 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.2em] text-[#D2FF00]">
          <Award className="h-3 w-3" />
          <span>VERIFIED HONORS</span>
        </div>
        <div className="mt-4 font-display text-5xl leading-[0.88] font-extrabold tracking-[-0.02em] text-[#D2FF00]">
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
              className="w-[2px] bg-white/35 transition-colors group-hover:bg-[#D2FF00]/80"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
        <span className="font-mono text-[9px] tracking-[0.22em] text-[#989E95]">
          {`PB-2026-0${index + 1}`}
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
      // 3D Perspective Collectible Card Deal for the 4 Holographic Passes
      gsap.fromTo(
        ".ach-card",
        { y: 54, opacity: 0, rotateY: -16, rotateX: 10, scale: 0.94 },
        {
          y: 0,
          opacity: 1,
          rotateY: 0,
          rotateX: 0,
          scale: 1,
          duration: 0.95,
          stagger: 0.11,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".ach-grid",
            start: "top 82%",
            once: true,
          },
        }
      );

      // Self-drawing hairline dividers + springy wave of skill pills per row
      const rows = el.querySelectorAll(".skill-row");
      rows.forEach((row, idx) => {
        const line = row.querySelector(".skill-divider");
        const pills = row.querySelectorAll(".skill-pill");
        const label = row.querySelector(".skill-label");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: "top 88%",
            once: true,
          },
        });

        if (line) {
          tl.fromTo(
            line,
            { scaleX: 0 },
            { scaleX: 1, duration: 0.75, ease: "expo.out" },
            idx * 0.04
          );
        }
        if (label) {
          tl.fromTo(
            label,
            { x: -18, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
            "<0.08"
          );
        }
        if (pills.length > 0) {
          tl.fromTo(
            pills,
            { y: 14, scale: 0.9, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.45,
              stagger: 0.025,
              ease: "back.out(1.4)",
              clearProps: "transform",
            },
            "<0.05"
          );
        }
      });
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
              <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#D2FF00]">
                03 // CREDENTIALS &amp; HONORS
              </p>
              <h2 className="mt-3 font-display text-5xl leading-[0.88] font-extrabold text-white uppercase md:text-6xl">
                PROVEN{" "}
                <span className="font-editorial font-normal text-[#D2FF00] lowercase">
                  competitive
                </span>{" "}
                EDGE.
              </h2>
            </div>
            <span className="font-mono text-xs tracking-[0.18em] text-[#989E95]">
              HOVER PASSES FOR HOLOGRAPHIC FOIL
            </span>
          </div>

          <div
            className="ach-grid mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
            style={{ perspective: "1200px" }}
          >
            {PROFILE.achievements.map((ach, i) => (
              <HolographicPassCard key={ach.title} ach={ach} index={i} />
            ))}
          </div>
        </div>

        {/* High-Contrast Technical Stack Rows */}
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#D2FF00]">
            04 // TECHNICAL STACK
          </p>
          <div className="skills-list mt-7 border-b border-white/12">
            {PROFILE.skills.map((group) => (
              <div
                key={group.label}
                className="skill-row relative grid grid-cols-1 items-center gap-4 py-5 md:grid-cols-12"
              >
                <span
                  aria-hidden="true"
                  className="skill-divider absolute top-0 right-0 left-0 h-px origin-left bg-white/15"
                />
                <div className="skill-label font-mono text-xs font-semibold tracking-[0.22em] text-[#D2FF00] md:col-span-3">
                  {group.label}
                </div>
                <div className="flex flex-wrap gap-2.5 md:col-span-9">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="skill-pill border border-white/15 bg-[#111316]/90 px-3.5 py-1.5 font-mono text-xs font-medium text-white transition-all duration-200 hover:-translate-y-1 hover:border-[#D2FF00] hover:bg-[#D2FF00] hover:text-[#090A0B] hover:shadow-[0_8px_20px_-8px_rgba(210,255,0,0.55)]"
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
