"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const BLADE_COUNT = 5;

export function CinematicPreloader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const raf = requestAnimationFrame(() => {
        setDone(true);
        window.dispatchEvent(new CustomEvent("portfolio:preloader-done"));
      });
      return () => cancelAnimationFrame(raf);
    }

    document.documentElement.style.overflow = "hidden";

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.style.overflow = "";
          setDone(true);
        },
      });

      tl.to(counter, {
        val: 100,
        duration: 1.48,
        ease: "power3.inOut",
        onUpdate: () => {
          const v = Math.round(counter.val);
          if (numberRef.current) {
            numberRef.current.textContent = String(v).padStart(2, "0");
          }
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${v / 100})`;
          }
          if (statusRef.current) {
            if (v < 35) statusRef.current.textContent = "FORGING TITANIUM CORE";
            else if (v < 72) statusRef.current.textContent = "IGNITING ARCANE TELEMETRY";
            else if (v < 100) statusRef.current.textContent = "STABILIZING DOOMSDAY PROTOCOL";
            else statusRef.current.textContent = "PROTOCOL ONLINE // ENTER";
          }
        },
      });

      tl.to(
        numberRef.current,
        {
          scale: 1.07,
          duration: 0.16,
          ease: "power2.out",
        },
        "+=0.04"
      );

      tl.to(
        hudRef.current,
        {
          opacity: 0,
          y: -28,
          duration: 0.34,
          ease: "power3.in",
          onStart: () => {
            window.dispatchEvent(new CustomEvent("portfolio:preloader-done"));
          },
        },
        "+=0.05"
      );

      tl.to(
        ".preloader-blade",
        {
          yPercent: -102,
          duration: 0.8,
          stagger: 0.065,
          ease: "expo.inOut",
        },
        "-=0.18"
      );
    }, rootRef);

    return () => {
      document.documentElement.style.overflow = "";
      ctx.revert();
    };
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} aria-hidden="true" className="fixed inset-0 z-[150] overflow-hidden">
      {/* 5 Heavy Armored Obsidian Blades with Glowing Emerald Seams */}
      <div className="absolute inset-0 grid grid-cols-5">
        {Array.from({ length: BLADE_COUNT }).map((_, i) => (
          <div
            key={i}
            className="preloader-blade relative h-full w-full border-r border-[#1EE67A]/12 bg-[#040706] last:border-r-0"
          >
            <div className="absolute right-0 bottom-0 left-0 h-1.5 bg-[#1EE67A] shadow-[0_0_24px_#1EE67A]" />
          </div>
        ))}
      </div>

      {/* Foreground Doomsday Protocol 00 -> 100 HUD */}
      <div
        ref={hudRef}
        className="relative z-10 flex h-full w-full flex-col justify-between p-6 md:p-12"
      >
        <div className="flex items-center justify-between font-mono text-xs tracking-[0.24em]">
          <div className="flex items-center gap-3 text-[#F1F4F2]">
            <span className="h-2.5 w-2.5 rotate-45 bg-[#1EE67A] shadow-[0_0_14px_#1EE67A] animate-beacon" />
            <span className="font-sovereign font-bold tracking-[0.22em]">PRIYANSHU BHARDWAJ</span>
          </div>
          <span ref={statusRef} className="font-semibold text-[#1EE67A]">
            FORGING TITANIUM CORE
          </span>
        </div>

        {/* Center Emerald Energy Progress Beam */}
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-3 flex items-center justify-between font-mono text-[11px] tracking-[0.24em] text-[#849189]">
            <span>YC S26 • AMERICAN EXPRESS • NIT JALANDHAR</span>
            <span className="text-[#C49347]">DOOMSDAY EDITION</span>
          </div>
          <div className="h-[3px] w-full overflow-hidden bg-white/10">
            <div
              ref={barRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#0E8544] via-[#1EE67A] to-[#C49347] shadow-[0_0_20px_#1EE67A]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>

        {/* Massive Forged Metallic 00 -> 100 Counter */}
        <div className="flex items-end justify-between">
          <div className="hidden font-mono text-xs tracking-[0.24em] text-[#849189] sm:block">
            AVENGERS // DOOMSDAY AESTHETIC • 2026
          </div>

          <div className="flex items-baseline gap-2">
            <span
              ref={numberRef}
              className="text-doom-emerald inline-block font-sovereign text-[clamp(5.2rem,17vw,13.5rem)] leading-[0.82] font-black tracking-[-0.03em] tabular-nums"
            >
              00
            </span>
            <span className="font-mono text-xl font-bold text-[#C49347] md:text-3xl">%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
