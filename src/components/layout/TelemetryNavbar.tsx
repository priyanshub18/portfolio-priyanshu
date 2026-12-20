"use client";

import React, { useEffect, useState } from "react";
import { FileText, Terminal } from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { PROFILE } from "@/data/profile";
import { TransitionLink } from "@/components/layout/TransitionLink";

export function TelemetryNavbar() {
  const { setCmdOpen } = usePortfolio();
  const [scrollPct, setScrollPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(top > 24);
      setScrollPct(docHeight > 0 ? Math.min(100, Math.round((top / docHeight) * 100)) : 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#1EE67A]/18 bg-[#040706]/88 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      {/* Top 2px Doomsday Emerald Progress Seam */}
      <div className="h-[2px] w-full bg-white/[0.04]">
        <div
          className="h-full bg-gradient-to-r from-[#148549] via-[#1EE67A] to-[#C49347] shadow-[0_0_12px_#1EE67A] transition-[width] duration-100"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between px-6 md:px-10">
        {/* Sovereign Forged Crest */}
        <TransitionLink href="/" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center border border-[#1EE67A]/60 bg-[#0B150F] font-sovereign text-xs font-extrabold text-[#1EE67A] shadow-[0_0_16px_rgba(30,230,122,0.18)] transition-all group-hover:bg-[#1EE67A] group-hover:text-[#040706]">
            PB
          </div>
          <div className="flex flex-col">
            <span className="font-sovereign text-sm font-extrabold tracking-[0.14em] text-[#F1F4F2] uppercase">
              {PROFILE.name}
            </span>
            <span className="font-mono text-[9px] tracking-[0.22em] text-[#C49347]">
              DOOMSDAY // EDITION
            </span>
          </div>
        </TransitionLink>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {[
            { label: "01. EXPERIENCE", href: "/#experience" },
            { label: "02. PROJECTS", href: "/#projects" },
            { label: "03. TELEMETRY", href: "/#telemetry" },
            { label: "04. STACK", href: "/#stack" },
            { label: "05. ASK AI", href: "/#ask" },
          ].map((link) => (
            <TransitionLink
              key={link.href}
              href={link.href}
              className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#CBD2CD] transition-colors hover:text-[#1EE67A]"
            >
              {link.label}
            </TransitionLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="inline-flex items-center gap-2 border border-white/15 bg-[#0B120E]/90 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white transition-colors hover:border-[#1EE67A] hover:text-[#1EE67A]"
          >
            <Terminal className="h-3.5 w-3.5 text-[#1EE67A]" />
            <kbd className="text-[10px] font-semibold text-[#1EE67A]">⌘K</kbd>
          </button>

          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 bg-[#1EE67A] px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[#040706] uppercase shadow-[0_0_20px_rgba(30,230,122,0.3)] transition-opacity hover:opacity-90 lg:inline-flex"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>RESUME</span>
          </a>
        </div>
      </div>
    </header>
  );
}
