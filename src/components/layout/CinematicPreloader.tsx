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
    let isProSaved = false;
    try {
      isProSaved = window.localStorage.getItem("portfolio-view-mode") === "professional";
    } catch {}
    if (reduced || isProSaved) {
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

      // Phase 1: Eased motorsport 00 -> 100 telemetry acceleration
      tl.to(counter, {
        val: 100,
        duration: 1.45,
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
            if (v < 35) statusRef.current.textContent = "BOOTING WEBGL SHADERS";
            else if (v < 72) statusRef.current.textContent = "SYNCING TELEMETRY SYSTEMS";
            else if (v < 100) statusRef.current.textContent = "CALIBRATING 60FPS CORE";
            else statusRef.current.textContent = "READY // LAUNCH";
          }
        },
      });

      // Brief crisp lock at 100 with lime pulse
      tl.to(
        numberRef.current,
        {
          scale: 1.06,
          duration: 0.16,
          ease: "power2.out",
        },
        "+=0.04"
      );

      // Fade HUD cleanly before blade sweep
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

      // Phase 2: Staggered 5-blade motorsport curtain wipe upward with Signal Lime edge
      tl.to(
        ".preloader-blade",
        {
          yPercent: -102,
          duration: 0.78,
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
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[150] overflow-hidden"
    >
      {/* 5 Vertical Staggered Curtain Blades with Signal Lime Bottom Leading Edge */}
      <div className="absolute inset-0 grid grid-cols-5">
        {Array.from({ length: BLADE_COUNT }).map((_, i) => (
          <div
            key={i}
            className="preloader-blade relative h-full w-full border-r border-white/[0.04] bg-[#090A0B] last:border-r-0"
          >
            <div className="absolute right-0 bottom-0 left-0 h-1.5 bg-[#D2FF00]" />
          </div>
        ))}
      </div>

      {/* Foreground 00 -> 100 Telemetry HUD */}
      <div
        ref={hudRef}
        className="relative z-10 flex h-full w-full flex-col justify-between p-6 md:p-12"
      >
        <div className="flex items-center justify-between font-mono text-xs tracking-[0.24em]">
          <div className="flex items-center gap-3 text-white">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D2FF00] animate-beacon" />
            <span className="font-semibold">PRIYANSHU BHARDWAJ</span>
          </div>
          <span ref={statusRef} className="text-[#D2FF00]">
            BOOTING WEBGL SHADERS
          </span>
        </div>

        {/* Center Sweeping Progress Rail */}
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-3 flex items-center justify-between font-mono text-[11px] tracking-[0.22em] text-[#989E95]">
            <span>DECAWORK AI (YC S26) • AMERICAN EXPRESS • INTERACT AI • EXAMATE</span>
            <span>BACKEND &amp; AI SYSTEMS</span>
          </div>
          <div className="h-[3px] w-full overflow-hidden bg-white/10">
            <div
              ref={barRef}
              className="h-full w-full origin-left bg-[#D2FF00]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>

        {/* Massive Kinetic 00 -> 100 Counter */}
        <div className="flex items-end justify-between">
          <div className="hidden font-mono text-xs tracking-[0.22em] text-[#989E95] sm:block">
            PORTFOLIO // EDITION 2026
          </div>

          <div className="flex items-baseline gap-2">
            <span
              ref={numberRef}
              className="inline-block font-display text-[clamp(5.5rem,18vw,14rem)] leading-[0.82] font-extrabold tracking-[-0.04em] text-[#D2FF00] tabular-nums"
            >
              00
            </span>
            <span className="font-mono text-xl font-bold text-white/60 md:text-3xl">%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
