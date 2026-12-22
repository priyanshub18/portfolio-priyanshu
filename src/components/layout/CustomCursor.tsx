"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export function CustomCursor() {
  const { viewMode } = usePortfolio();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || viewMode === "professional") return;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    if (isCoarse) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorTarget = target?.closest<HTMLElement>("[data-cursor]");
      setLabel(cursorTarget?.dataset.cursor ?? null);
    };

    const onLeave = () => setVisible(false);

    const loop = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [viewMode]);

  if (viewMode === "professional") return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[80] hidden transition-opacity duration-200 lg:block ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -mt-1 -ml-1 h-2 w-2 rounded-full bg-[#D2FF00] will-change-transform"
      />
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center border border-[#D2FF00]/65 transition-[width,height,margin,background-color] duration-200 will-change-transform ${
          label
            ? "-mt-4 -ml-12 h-8 w-24 bg-[#D2FF00] text-[#090A0B]"
            : "-mt-4 -ml-4 h-8 w-8 rounded-full bg-transparent"
        }`}
      >
        {label && (
          <span className="font-mono text-[9px] font-bold tracking-[0.16em] uppercase">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
