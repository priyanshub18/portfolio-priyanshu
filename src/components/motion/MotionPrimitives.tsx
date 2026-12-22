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

/**
 * Scroll-velocity reactive marquee: smoothly speeds up on scroll,
 * reverses direction when scrolling up, subtly tilts with momentum,
 * and eases down on hover so visitors can read every item.
 */
export function VelocityMarquee({
  items,
  accent = false,
}: {
  items: string[];
  accent?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  const repeated = [...items, ...items, ...items, ...items];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let offset = 0;
    let direction = -1;
    let boost = 0;
    const setSkew = gsap.quickTo(track, "skewX", {
      duration: 0.35,
      ease: "power3.out",
    });

    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (Math.abs(v) > 25) {
          direction = v > 0 ? -1 : 1;
          boost = Math.min(6.5, Math.abs(v) / 360);
          setSkew(gsap.utils.clamp(-4, 4, -v / 420));
        }
      },
    });

    const tick = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime / 1000, 0.05);
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth <= 0) return;

      const baseSpeed = hoveredRef.current ? 28 : 88;
      boost *= Math.exp(-4.5 * dt);
      if (boost < 0.05) setSkew(0);

      offset += direction * baseSpeed * (1 + boost) * dt;
      if (offset <= -halfWidth) offset += halfWidth;
      if (offset >= 0) offset -= halfWidth;

      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  }, []);

  return (
    <div
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      className={`relative z-20 overflow-hidden border-y py-3.5 select-none ${
        accent
          ? "border-[#D2FF00] bg-[#D2FF00] text-[#090A0B]"
          : "border-white/12 bg-[#111315] text-white"
      }`}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center gap-10 whitespace-nowrap will-change-transform"
      >
        {repeated.map((text, i) => (
          <div key={`${text}-${i}`} className="flex items-center gap-10">
            <span className="font-display text-xl font-extrabold tracking-[0.06em] uppercase md:text-2xl">
              {text}
            </span>
            <span
              className={`h-2 w-2 rotate-45 ${
                accent ? "bg-[#090A0B]" : "bg-[#D2FF00]"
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
