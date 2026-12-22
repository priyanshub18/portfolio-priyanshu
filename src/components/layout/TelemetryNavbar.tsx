"use client";

import React, { useEffect, useState } from "react";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { FileText, Moon, Sparkles, Sun, Terminal } from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { PROFILE } from "@/data/profile";

export function TelemetryNavbar() {
  const { setCmdOpen, theme, toggleTheme } = usePortfolio();
  const [scrollPct, setScrollPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    const sectionIds = ["experience", "projects", "telemetry", "stack", "contact"];
    const onScroll = () => {
      const top = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(top > 24);
      setScrollPct(docHeight > 0 ? Math.min(100, Math.round((top / docHeight) * 100)) : 0);

      let current = "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.42 && rect.bottom >= 80) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/12 bg-[#090A0B]/88 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="h-[2px] w-full bg-white/[0.04]">
        <div
          className="h-full bg-[#D2FF00] transition-[width] duration-100"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between px-6 md:px-10">
        <TransitionLink href="/" className="group flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center border border-[#D2FF00]/70 bg-[#D2FF00]/12 font-mono text-xs font-bold text-[#D2FF00] transition-colors group-hover:bg-[#D2FF00] group-hover:text-[#090A0B]">
            PB
          </div>
          <span className="font-display text-lg font-extrabold tracking-[0.06em] text-white uppercase">
            {PROFILE.name}
          </span>
        </TransitionLink>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("portfolio:focus-ai"))}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#D2FF00] transition-opacity hover:opacity-80"
          >
            <Sparkles className="h-3 w-3" />
            <span>ASK AI</span>
          </button>
          {[
            { id: "experience", label: "01. EXPERIENCE", href: "/#experience" },
            { id: "projects", label: "02. PROJECTS", href: "/#projects" },
            { id: "telemetry", label: "03. TELEMETRY", href: "/#telemetry" },
            { id: "stack", label: "04. STACK", href: "/#stack" },
            { id: "contact", label: "05. CONTACT", href: "/#contact" },
          ].map((link) => {
            const isActive = activeSection === link.id;
            return (
              <TransitionLink
                key={link.href}
                href={link.href}
                className={`relative py-1 font-mono text-[11px] font-medium tracking-[0.18em] transition-colors hover:text-[#D2FF00] ${
                  isActive ? "text-[#D2FF00]" : "text-[#C5CBC0]"
                }`}
              >
                <span>{link.label}</span>
                <span
                  className={`absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-[#D2FF00] transition-transform duration-300 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </TransitionLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {/* Circular-Ripple Light/Dark Mode Toggle */}
          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              toggleTheme({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              });
            }}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            data-cursor={theme === "dark" ? "LIGHT" : "DARK"}
            className="group relative flex h-8 w-8 items-center justify-center overflow-hidden border border-white/15 bg-[#121416]/90 text-[#D2FF00] transition-all duration-300 hover:border-[#D2FF00] hover:scale-105 active:scale-95"
          >
            <Sun
              className={`h-3.5 w-3.5 transition-all duration-300 ${
                theme === "dark"
                  ? "rotate-0 scale-100 opacity-100"
                  : "absolute -rotate-90 scale-0 opacity-0"
              }`}
            />
            <Moon
              className={`h-3.5 w-3.5 transition-all duration-300 ${
                theme === "light"
                  ? "rotate-0 scale-100 opacity-100"
                  : "absolute rotate-90 scale-0 opacity-0"
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="inline-flex items-center gap-2 border border-white/15 bg-[#121416]/90 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white transition-colors hover:border-[#D2FF00] hover:text-[#D2FF00]"
          >
            <Terminal className="h-3.5 w-3.5 text-[#D2FF00]" />
            <kbd className="text-[10px] font-semibold text-[#D2FF00]">⌘K</kbd>
          </button>

          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 bg-[#D2FF00] px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[#090A0B] uppercase transition-opacity hover:opacity-90 lg:inline-flex"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>RESUME</span>
          </a>
        </div>
      </div>
    </header>
  );
}
