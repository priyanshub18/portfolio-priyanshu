"use client";

import React, { useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/layout/TransitionLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  ExternalLink,
  GitBranch,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Sparkles,
  Video,
} from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { MagneticWrap } from "@/components/motion/MotionPrimitives";
import type { AINavigateEventDetail } from "@/lib/ai-navigation";

gsap.registerPlugin(ScrollTrigger);

const INTERVIEWLY_CARDS = [
  {
    topic: "SYSTEM DESIGN",
    q: "How do you prevent duplicate webhook charges under mobile retries?",
    tag: "GEMINI PREP #14",
  },
  {
    topic: "BACKEND & DB",
    q: "Why does cursor pagination beat deep OFFSET scans in PostgreSQL?",
    tag: "GEMINI PREP #42",
  },
  {
    topic: "AI INFRA",
    q: "How do you stream multi-stage LLM worker progress reliably to browsers?",
    tag: "GEMINI PREP #87",
  },
];

function InterviewlyLiveVisual() {
  const [cardIdx, setCardIdx] = useState(0);
  const card = INTERVIEWLY_CARDS[cardIdx];

  return (
    <div className="relative overflow-hidden border border-white/12 bg-[#090A0B] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.18em]">
        <div className="flex items-center gap-2 text-[#D2FF00]">
          <Video className="h-3.5 w-3.5" />
          <span>WEBRTC ROOM // LIVE SESSION</span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#D2FF00] animate-beacon" />
        </div>
        <span className="text-[#989E95]">CONVEX REAL-TIME SYNC</span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
        {/* Live Voice Waveform Bars */}
        <div className="flex flex-col justify-between border border-white/10 bg-[#111415] p-4 sm:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.16em] text-[#989E95]">
            AUDIO SIGNAL // P2P
          </div>
          <div className="my-4 flex h-12 items-end justify-between gap-1">
            {[42, 78, 55, 92, 64, 88, 48, 96, 70, 52, 84, 60].map((h, i) => (
              <span
                key={i}
                className="w-full bg-[#D2FF00] transition-all duration-300"
                style={{
                  height: `${h}%`,
                  opacity: 0.45 + (i % 3) * 0.22,
                  animation: `eq-bounce ${0.8 + (i % 5) * 0.18}s ease-in-out infinite alternate`,
                }}
              />
            ))}
          </div>
          <div className="font-mono text-[10px] text-[#D2FF00]">10+ LIVE INTERVIEWS HOSTED</div>
        </div>

        {/* Interactive Gemini AI Flashcard */}
        <div className="flex flex-col justify-between border border-[#D2FF00]/35 bg-[#151A11] p-4 sm:col-span-7">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#D2FF00]">
              <Sparkles className="h-3 w-3" />
              <span>{card.topic}</span>
            </span>
            <span className="text-[#989E95]">{card.tag}</span>
          </div>
          <p className="my-3 text-sm font-medium leading-snug text-white">{card.q}</p>
          <button
            type="button"
            onClick={() => setCardIdx((i) => (i + 1) % INTERVIEWLY_CARDS.length)}
            className="inline-flex w-fit items-center gap-2 border border-[#D2FF00]/50 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#D2FF00] transition-colors hover:bg-[#D2FF00] hover:text-[#090A0B]"
          >
            <RefreshCw className="h-3 w-3" />
            <span>NEXT AI CARD</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function VibeRoomLiveVisual() {
  const [playing, setPlaying] = useState(true);

  return (
    <div className="relative overflow-hidden border border-white/12 bg-[#090A0B] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.18em]">
        <div className="flex items-center gap-2 text-[#D2FF00]">
          <Radio className="h-3.5 w-3.5" />
          <span>SOCKET.IO STREAM // ROOM #14</span>
          <span
            className={`h-1.5 w-1.5 rounded-full bg-[#D2FF00] ${
              playing ? "animate-beacon" : "opacity-30"
            }`}
          />
        </div>
        <span className="text-[#D2FF00]">DRIFT &lt; 80MS • 20+ ROOMS</span>
      </div>

      {/* Interactive 24-Band Synced Spectrum Equalizer */}
      <div className="mt-5 flex h-24 items-end gap-1.5 px-1">
        {[
          28, 52, 74, 92, 66, 84, 45, 98, 76, 60, 88, 95, 58, 72, 90, 46, 82, 68, 94, 54,
          78, 62, 44, 32,
        ].map((height, i) => (
          <div
            key={i}
            className="flex-1 bg-gradient-to-t from-[#5A6E10] via-[#A9C632] to-[#D2FF00] transition-all duration-300"
            style={{
              height: playing ? `${height}%` : "16%",
              animation: playing
                ? `eq-bounce ${0.55 + (i % 6) * 0.14}s ease-in-out infinite alternate`
                : "none",
            }}
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <div className="font-mono text-xs text-[#E2E6DE]">
          <span className="text-[#D2FF00]">SYNCED PLAYBACK</span> • ALL LISTENERS LOCKED
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-2 border border-[#D2FF00]/50 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#D2FF00] transition-colors hover:bg-[#D2FF00] hover:text-[#090A0B]"
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          <span>{playing ? "PAUSE SYNC" : "RESUME SYNC"}</span>
        </button>
      </div>
    </div>
  );
}

export function ProjectsTrack() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [aiSpotlight, setAiSpotlight] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);

  const active = PROJECTS[activeIdx];

  useEffect(() => {
    let timer: number | undefined;
    const onAINavigate = (e: Event) => {
      const detail = (e as CustomEvent<AINavigateEventDetail>).detail;
      if (!detail || detail.sectionId !== "projects") return;
      if (detail.itemSlug) {
        const idx = PROJECTS.findIndex((p) => p.slug === detail.itemSlug);
        if (idx !== -1) setActiveIdx(idx);
      }
      setAiSpotlight(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAiSpotlight(false), 3600);
    };
    window.addEventListener("portfolio:ai-navigate", onAINavigate);
    return () => {
      window.removeEventListener("portfolio:ai-navigate", onAINavigate);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // Header slides up cleanly
      gsap.fromTo(
        ".proj-header-reveal",
        { y: 38, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: { trigger: el, start: "top 82%", once: true },
        }
      );

      // Opposing Split-Curtain Entrance: Left stage unmasks from left, right deck slides from right!
      gsap.fromTo(
        ".proj-left-reveal",
        { x: -58, opacity: 0, clipPath: "inset(0 12% 0 0)" },
        {
          x: 0,
          opacity: 1,
          clipPath: "inset(0 0% 0 0)",
          duration: 0.95,
          ease: "expo.out",
          clearProps: "transform,clipPath",
          scrollTrigger: { trigger: el, start: "top 78%", once: true },
        }
      );

      gsap.fromTo(
        ".proj-right-reveal",
        { x: 54, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.11,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: { trigger: el, start: "top 78%", once: true },
        }
      );

      // Subtle parallax drift on background PROJECTS ghost text
      if (ghostRef.current) {
        gsap.to(ghostRef.current, {
          xPercent: -18,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      }
    }, el);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".proj-stage-anim",
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.055,
          ease: "power4.out",
          clearProps: "transform",
        }
      );
    }, stage);

    return () => ctx.revert();
  }, [activeIdx]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative z-10 overflow-hidden border-t border-white/12 py-24 md:py-32"
    >
      <style jsx global>{`
        @keyframes eq-bounce {
          0% {
            transform: scaleY(0.35);
            transform-origin: bottom;
          }
          100% {
            transform: scaleY(1);
            transform-origin: bottom;
          }
        }
      `}</style>

      <div
        ref={ghostRef}
        aria-hidden="true"
        className="text-stroke-subtle pointer-events-none absolute -top-6 right-4 hidden font-display text-[13rem] leading-none font-extrabold uppercase select-none lg:block"
      >
        PROJECTS
      </div>

      <div className="relative mx-auto max-w-[1380px] px-6 md:px-10">
        {/* Header */}
        <div className="proj-header-reveal mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#D2FF00]">
              02 // SELECTED BUILDS
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.88] font-extrabold tracking-[-0.02em] text-white uppercase md:text-7xl">
              SHIPPED{" "}
              <span className="font-editorial font-normal text-[#D2FF00] lowercase">
                end-to-end
              </span>{" "}
              LIVE.
            </h2>
          </div>

          <a
            href="https://github.com/priyanshub18"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-white transition-colors hover:text-[#D2FF00]"
          >
            <span>ALL REPOS ON GITHUB</span>
            <ArrowUpRight className="h-4 w-4 text-[#D2FF00]" />
          </a>
        </div>

        {/* Interactive Split-Deck Showcase (Stage Left, Selector Deck Right) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Live Animated Project Stage */}
          <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            className={`proj-left-reveal group relative flex flex-col justify-between overflow-hidden border bg-[#111415]/95 p-7 backdrop-blur-md transition-all duration-500 md:p-9 lg:col-span-7 ${
              aiSpotlight
                ? "border-[#D2FF00] shadow-[0_0_55px_-12px_rgba(210,255,0,0.42)]"
                : "border-white/15"
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(480px circle at var(--mx, 50%) var(--my, 30%), rgba(210, 255, 0, 0.11), transparent 65%)",
              }}
            />
            <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#D2FF00] via-[#D2FF00]/60 to-transparent" />

            <div className="relative z-10">
              {/* Stage Header */}
              <div className="proj-stage-anim flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-5">
                <div>
                  <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#D2FF00]">
                    {`${active.index} // ${active.category}`}
                  </span>
                  <h3 className="mt-2 font-display text-5xl leading-[0.88] font-extrabold text-white uppercase md:text-6xl">
                    {active.title}
                  </h3>
                  <p className="mt-1 font-editorial text-2xl text-[#D2FF00]">{active.subtitle}</p>
                </div>

                <span className="border border-white/15 bg-[#090A0B] px-3 py-1 font-mono text-xs text-[#C5CBC0]">
                  {active.year}
                </span>
              </div>

              {/* Interactive Product Visual */}
              <div className="proj-stage-anim mt-6">
                {active.visualType === "interviewly" ? (
                  <InterviewlyLiveVisual />
                ) : (
                  <VibeRoomLiveVisual />
                )}
              </div>

              {/* 4 KPI Tiles */}
              <div className="proj-stage-anim mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {active.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="border border-white/12 bg-[#090A0B] p-3.5 transition-colors hover:border-[#D2FF00]/60"
                  >
                    <div className="font-mono text-[9px] tracking-[0.16em] text-[#989E95]">
                      {m.label}
                    </div>
                    <div className="mt-1.5 font-display text-2xl font-extrabold text-[#D2FF00]">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bullets */}
              <ul className="proj-stage-anim mt-6 space-y-3">
                {active.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#EBEEE6] md:text-[15px]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#D2FF00]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer Actions */}
            <div className="proj-stage-anim relative z-10 mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6">
              <div className="flex flex-wrap gap-1.5">
                {active.stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-white/15 bg-[#090A0B] px-2.5 py-1 font-mono text-[11px] font-medium text-white"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                <MagneticWrap>
                  <a
                    href={active.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="LAUNCH"
                    className="btn-wipe inline-flex items-center gap-2 bg-[#D2FF00] px-5 py-3.5 font-mono text-xs font-bold tracking-[0.15em] text-[#090A0B] uppercase"
                  >
                    <span>LIVE APP</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </MagneticWrap>

                <MagneticWrap strength={0.3}>
                  <a
                    href={active.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${active.title} GitHub`}
                    className="flex h-[44px] w-[44px] items-center justify-center border border-white/20 text-white transition-colors hover:border-[#D2FF00] hover:text-[#D2FF00]"
                  >
                    <GitBranch className="h-4 w-4" />
                  </a>
                </MagneticWrap>

                <TransitionLink
                  href={`/projects/${active.slug}`}
                  className="inline-flex items-center gap-1.5 border border-white/20 px-4 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:border-[#D2FF00] hover:text-[#D2FF00]"
                >
                  <span>DETAILS</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#D2FF00]" />
                </TransitionLink>
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Project Selector Deck */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="flex flex-col gap-4">
              {PROJECTS.map((project, idx) => {
                const isSelected = idx === activeIdx;

                return (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    data-cursor="SWITCH"
                    className={`proj-right-reveal group relative flex flex-col justify-between overflow-hidden border p-7 text-left transition-all duration-300 ${
                      isSelected
                        ? "lime-glow border-[#D2FF00] bg-[#161B12] -translate-x-1"
                        : "border-white/12 bg-[#111315]/90 hover:-translate-x-1.5 hover:border-white/35 hover:bg-[#16191C]"
                    }`}
                  >
                    <span
                      className={`absolute top-0 right-0 bottom-0 w-1.5 transition-all duration-300 ${
                        isSelected ? "bg-[#D2FF00]" : "bg-transparent group-hover:bg-[#D2FF00]/45"
                      }`}
                    />

                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em] ${
                          isSelected
                            ? "bg-[#D2FF00] text-[#090A0B]"
                            : "border border-white/15 bg-[#090A0B] text-[#C5CBC0]"
                        }`}
                      >
                        {`${project.index} // ${project.category}`}
                      </span>
                      <span className="font-mono text-xs text-[#989E95]">{project.year}</span>
                    </div>

                    <div className="mt-5">
                      <h3 className="font-display text-4xl leading-none font-extrabold text-white uppercase">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 font-editorial text-xl text-[#D2FF00]">
                        {project.subtitle}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#D4D8D0]">
                        {project.tagline}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px]">
                      <span className="font-semibold text-[#D2FF00]">{project.accentNote}</span>
                      <span className="text-white/70">
                        {isSelected ? "ACTIVE STAGE ●" : "CLICK TO PREVIEW →"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Extra Open-Source GitHub Callout Tile */}
            <a
              href="https://github.com/priyanshub18"
              target="_blank"
              rel="noreferrer"
              data-cursor="GITHUB"
              className="proj-right-reveal group flex items-center justify-between border border-white/15 bg-[#111315]/90 p-6 transition-all hover:-translate-y-0.5 hover:border-[#D2FF00] hover:bg-[#161B12]"
            >
              <div>
                <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D2FF00]">
                  OPEN SOURCE &amp; EXPERIMENTS
                </div>
                <div className="mt-1 font-display text-2xl font-extrabold text-white uppercase">
                  EXPLORE GITHUB.COM/PRIYANSHUB18
                </div>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#D2FF00] text-[#090A0B] transition-transform group-hover:translate-x-1">
                <ArrowUpRight className="h-5 w-5" />
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
