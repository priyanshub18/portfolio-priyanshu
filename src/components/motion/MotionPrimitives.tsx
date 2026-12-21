"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  staggerSelector?: string;
}

export function RevealBlock({
  children,
  className = "",
  staggerSelector = ".reveal-item",
}: RevealSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const items = el.querySelectorAll(staggerSelector);
      if (!items.length) return;

      gsap.fromTo(
        items,
        {
          y: 44,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 84%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [staggerSelector]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function VelocityMarquee({
  items,
  accent = false,
}: {
  items: string[];
  accent?: boolean;
}) {
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div
      className={`relative z-20 overflow-hidden border-y py-3.5 select-none ${
        accent
          ? "bg-aurora-bar border-white/20 text-[#07080D]"
          : "border-white/12 bg-[#0E1019] text-white"
      }`}
    >
      <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap">
        {repeated.map((text, i) => (
          <div key={`${text}-${i}`} className="flex items-center gap-10">
            <span className="font-display text-xl font-extrabold tracking-[0.06em] uppercase md:text-2xl">
              {text}
            </span>
            <span
              className={`h-2 w-2 rotate-45 ${
                accent ? "bg-[#07080D]" : "bg-[#00F5FF]"
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function MagneticWrap({
  children,
  className = "",
  strength = 0.24,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    gsap.to(el, { x: dx, y: dy, duration: 0.35, ease: "power3.out" });
  };

  const handleLeave = () => {
    if (!ref.current) return;
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, 0.45)" });
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}
