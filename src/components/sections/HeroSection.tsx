"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, ArrowUpRight, FileText, Loader2, Sparkles } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import {
  type AIAskResponse,
  broadcastAIAnswer,
  buildLinksForDestination,
  getContextualFollowUps,
  navigateToAIDestination,
  nextAIEntryId,
  resolveHybridDestination,
} from "@/lib/ai-navigation";

gsap.registerPlugin(ScrollTrigger);

const QUICK_PROMPTS = [
  { label: "30s Recruiter Brief", query: "Give me a quick 30-second recruiter summary of Priyanshu's strongest work" },
  { label: "YC S26 Gateway", query: "What did Priyanshu build at Decawork AI YC S26?" },
  { label: "Amex $2.8M", query: "Tell me about his American Express impact" },
  { label: "RAG Pipelines", query: "Show me his pgvector RAG and LLM pipeline work at Interact AI" },
  { label: "Docker Sandbox", query: "Tell me about his Docker sandbox at Examate" },
  { label: "Live Projects", query: "Show me his shipped live projects" },
  { label: "GitHub & LeetCode", query: "Show me his live GitHub and LeetCode activity" },
  { label: "Contact & Resume", query: "How can I contact or hire Priyanshu?" },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (contentRef.current) {
        gsap.to(contentRef.current, {
          y: -60,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      gsap.set(".hero-mask-line", { yPercent: 115, rotate: 1.5, opacity: 0 });
      gsap.set(".hero-fade-in", { y: 26, opacity: 0 });

      let played = false;
      const playEntrance = () => {
        if (played) return;
        played = true;

        const tl = gsap.timeline();
        tl.to(".hero-mask-line", {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.11,
          ease: "expo.out",
        }).to(
          ".hero-fade-in",
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.08,
            ease: "power4.out",
          },
          "-=0.62"
        );
      };

      const onPreloaderDone = () => {
        window.setTimeout(playEntrance, 180);
      };

      window.addEventListener("portfolio:preloader-done", onPreloaderDone);
      const fallbackTimer = window.setTimeout(playEntrance, 2200);

      return () => {
        window.removeEventListener("portfolio:preloader-done", onPreloaderDone);
        window.clearTimeout(fallbackTimer);
      };
    }, section);

    return () => ctx.revert();
  }, []);

  const triggerPulse = () => {
    window.dispatchEvent(new CustomEvent("portfolio:pulse-3d"));
  };

  const askAndLand = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || loading) return;

    // 1. Hybrid 0ms navigation: resolve destination & start gliding immediately!
    const localDest = resolveHybridDestination(trimmed);
    const localLinks = buildLinksForDestination(localDest);
    const localFollowUps = getContextualFollowUps(localDest);
    const entryId = nextAIEntryId();

    setLoading(true);
    setQuery("");

    broadcastAIAnswer({
      id: entryId,
      question: trimmed,
      answer: "",
      loading: true,
      destination: localDest,
      links: localLinks,
      followUps: localFollowUps,
    });
    navigateToAIDestination(localDest);

    // 2. Generate natural tailored response in parallel
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      if (res.ok) {
        const data = (await res.json()) as AIAskResponse;
        broadcastAIAnswer({
          id: entryId,
          question: trimmed,
          answer: data.answer,
          loading: false,
          destination: data.destination,
          links: data.links,
          followUps: data.followUps,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative z-10 flex min-h-screen flex-col justify-between overflow-hidden pt-20 pb-8"
    >
      {/* Clean 50/50 Split: Interactive Assistant Hero Left | Persistent 3D Portrait Right */}
      <div className="mx-auto my-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 items-center gap-6 px-6 py-6 md:px-10 lg:grid-cols-12">
        {/* LEFT: Editorial Typography + Sleek Hybrid Assistant */}
        <div ref={contentRef} className="relative z-20 lg:col-span-6">
          <div className="hero-fade-in mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#D2FF00]/40 bg-[#D2FF00]/10 px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#D2FF00] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#D2FF00] animate-beacon" />
            <span>{PROFILE.badge}</span>
          </div>

          <h1 className="text-hero-shadow font-display text-[clamp(3.3rem,7.2vw,6.5rem)] leading-[0.84] font-extrabold tracking-[-0.02em] text-white uppercase">
            <span className="block overflow-hidden py-1">
              <span className="hero-mask-line block">PRIYANSHU</span>
            </span>
            <span className="block overflow-hidden py-1">
              <span className="hero-mask-line block text-[#D2FF00]">BHARDWAJ</span>
            </span>
            <span className="mt-1.5 block overflow-hidden py-1 text-[clamp(1.7rem,3.4vw,3.1rem)] leading-[1.04] font-normal normal-case">
              <span className="hero-mask-line block">
                <span className="font-editorial text-white">Backend</span>{" "}
                <span className="font-editorial text-[#D2FF00]">&amp; AI Systems.</span>
              </span>
            </span>
          </h1>

          {/* Sleek Hybrid Interactive Assistant Card */}
          <div className="hero-fade-in mt-6 rounded-2xl border border-white/15 bg-[#0D100F]/85 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-colors focus-within:border-[#D2FF00]/60 md:p-5">
            <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#D2FF00]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ASK ANYTHING — JUMP STRAIGHT THERE</span>
              </span>
              <span className="hidden text-[#8B9288] sm:inline">PRESS / TO FOCUS</span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                askAndLand(query);
              }}
              className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#090A0B]/95 p-1.5 pl-4 transition-colors focus-within:border-[#D2FF00]/75"
            >
              <input
                id="hero-ai-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about YC S26, Amex impact, RAG, projects, stack..."
                aria-label="Ask a question to navigate Priyanshu's portfolio"
                className="w-full bg-transparent py-2 text-sm text-white placeholder-[#7A8177] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                data-cursor="ASK"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#D2FF00] px-4 py-2.5 font-mono text-xs font-bold tracking-[0.14em] text-[#090A0B] uppercase transition-all hover:bg-white disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>ASK</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Clean Quick-Jump Topic Pills */}
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={loading}
                  onClick={() => askAndLand(item.query)}
                  className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.06em] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] disabled:opacity-50 ${
                    i === 0
                      ? "border-[#D2FF00]/45 bg-[#D2FF00]/12 font-semibold text-[#D2FF00] hover:bg-[#D2FF00] hover:text-[#090A0B]"
                      : "border-white/12 bg-white/[0.03] text-[#D4D8D0] hover:border-[#D2FF00]/60 hover:bg-[#D2FF00]/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Secondary Manual Browse + Resume Row */}
          <div className="hero-fade-in mt-5 flex flex-wrap items-center gap-5 px-1">
            <a
              href="#experience"
              data-cursor="EXPLORE"
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-[#C5CBC0] uppercase transition-colors hover:text-[#D2FF00]"
            >
              <span>BROWSE FULL PORTFOLIO</span>
              <ArrowDownRight className="h-4 w-4 text-[#D2FF00]" />
            </a>

            <span className="h-3.5 w-px bg-white/18" />

            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noreferrer"
              data-cursor="RESUME"
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:text-[#D2FF00]"
            >
              <FileText className="h-3.5 w-3.5 text-[#D2FF00]" />
              <span>RESUME PDF</span>
            </a>
          </div>
        </div>

        {/* RIGHT: Open Interactive Stage Framing the Persistent 3D Bust */}
        <button
          type="button"
          onClick={triggerPulse}
          aria-label="Pulse 3D portrait"
          data-cursor="PULSE 3D"
          className="relative z-10 h-[340px] w-full cursor-pointer bg-transparent focus:outline-none sm:h-[420px] lg:col-span-6 lg:h-[76vh]"
        />
      </div>

      {/* Bottom Telemetry Strip with Official Company Logos (click any to jump) */}
      <div className="hero-fade-in relative z-10 mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-white/15 px-6 pt-5 font-mono text-xs tracking-[0.18em] text-[#C5CBC0] md:px-10">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {EXPERIENCES.map((exp) => (
            <button
              key={exp.slug}
              type="button"
              onClick={() =>
                navigateToAIDestination({
                  sectionId: "experience",
                  itemSlug: exp.slug,
                  label: exp.company,
                })
              }
              className="group inline-flex items-center gap-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:text-[#D2FF00]"
            >
              <span
                data-keep-dark={exp.logoSurface === "dark" ? "true" : undefined}
                className={`flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded border ${
                  exp.logoSurface === "light"
                    ? "border-white/25 bg-[#F4F6FB] p-0.5"
                    : exp.logoSurface === "brand"
                      ? "border-white/20 bg-[#006FCF]"
                      : "border-white/15 bg-[#090A0B]"
                }`}
              >
                <Image
                  src={exp.logoUrl}
                  alt={`${exp.company} logo`}
                  width={20}
                  height={20}
                  unoptimized
                  className={`h-full w-full ${
                    exp.logoSurface === "light" ? "object-contain" : "object-cover"
                  }`}
                />
              </span>
              <span className="uppercase">
                {exp.slug === "decawork-ai-yc-s26" ? "DECAWORK AI (YC S26)" : exp.company}
              </span>
            </button>
          ))}
        </div>
        <span className="font-semibold text-[#D2FF00]">4× PRODUCTION INTERN • SCROLL ↓</span>
      </div>
    </section>
  );
}
