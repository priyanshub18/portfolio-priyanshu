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

gsap.registerPlugin(ScrollTrigger);

const PROJECT_THEMES = [
  {
    hex: "#00F5FF",
    secondaryHex: "#A855F7",
    rgb: "0, 245, 255",
    surfaceBg: "#0B1520",
    inkOnAccent: "#07080D",
  },
  {
    hex: "#FF1E8A",
    secondaryHex: "#FF9E00",
    rgb: "255, 30, 138",
    surfaceBg: "#1D0E19",
    inkOnAccent: "#FFFFFF",
  },
] as const;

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
    <div className="relative overflow-hidden border border-white/12 bg-[#07080D] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.18em]">
        <div className="flex items-center gap-2 text-[#00F5FF]">
          <Video className="h-3.5 w-3.5" />
          <span>WEBRTC ROOM // LIVE SESSION</span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#00F5FF] animate-beacon" />
        </div>
        <span className="text-[#949BB0]">CONVEX REAL-TIME SYNC</span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
        {/* Live Voice Waveform Bars */}
        <div className="flex flex-col justify-between border border-white/10 bg-[#0E1019] p-4 sm:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.16em] text-[#949BB0]">
            AUDIO SIGNAL // P2P
          </div>
          <div className="my-4 flex h-12 items-end justify-between gap-1">
            {[42, 78, 55, 92, 64, 88, 48, 96, 70, 52, 84, 60].map((h, i) => (
              <span
                key={i}
                className="w-full bg-gradient-to-t from-[#3B28FF] via-[#8B5CF6] to-[#00F5FF] transition-all duration-300"
                style={{
                  height: `${h}%`,
                  opacity: 0.55 + (i % 3) * 0.18,
                  animation: `eq-bounce ${0.8 + (i % 5) * 0.18}s ease-in-out infinite alternate`,
                }}
              />
            ))}
          </div>
          <div className="font-mono text-[10px] text-[#00F5FF]">10+ LIVE INTERVIEWS HOSTED</div>
        </div>

        {/* Interactive Gemini AI Flashcard */}
        <div className="flex flex-col justify-between border border-[#A855F7]/40 bg-[#140F24] p-4 sm:col-span-7">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#C084FC]">
              <Sparkles className="h-3 w-3 text-[#00F5FF]" />
              <span>{card.topic}</span>
            </span>
            <span className="text-[#949BB0]">{card.tag}</span>
          </div>
          <p className="my-3 text-sm font-medium leading-snug text-white">{card.q}</p>
          <button
            type="button"
            onClick={() => setCardIdx((i) => (i + 1) % INTERVIEWLY_CARDS.length)}
            className="inline-flex w-fit items-center gap-2 border border-[#00F5FF]/50 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#00F5FF] transition-colors hover:bg-[#00F5FF] hover:text-[#07080D]"
          >
            <RefreshCw className="h-3 w-3" />
            <span>NEXT AI CARD</span>
          </button>
        </div>
      </div>
    </div>
  );
}

const EQ_COLORS = [
  "from-[#3B28FF] via-[#00F5FF] to-[#D2FF00]",
  "from-[#8B5CF6] via-[#FF1E8A] to-[#FF9E00]",
  "from-[#00F5FF] via-[#8B5CF6] to-[#FF1E8A]",
];

function VibeRoomLiveVisual() {
  const [playing, setPlaying] = useState(true);

  return (
    <div className="relative overflow-hidden border border-white/12 bg-[#07080D] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.18em]">
        <div className="flex items-center gap-2 text-[#FF1E8A]">
          <Radio className="h-3.5 w-3.5" />
          <span>SOCKET.IO STREAM // ROOM #14</span>
          <span
            className={`h-1.5 w-1.5 rounded-full bg-[#FF1E8A] ${
              playing ? "animate-beacon" : "opacity-30"
            }`}
          />
        </div>
        <span className="text-[#FF9E00]">DRIFT &lt; 80MS • 20+ ROOMS</span>
      </div>

      {/* Interactive 24-Band Aurora Spectrum Equalizer */}
      <div className="mt-5 flex h-24 items-end gap-1.5 px-1">
        {[
          28, 52, 74, 92, 66, 84, 45, 98, 76, 60, 88, 95, 58, 72, 90, 46, 82, 68, 94, 54,
          78, 62, 44, 32,
        ].map((height, i) => (
          <div
            key={i}
            className={`flex-1 bg-gradient-to-t transition-all duration-300 ${
              EQ_COLORS[i % EQ_COLORS.length]
            }`}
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
        <div className="font-mono text-xs text-[#E2E6F2]">
          <span className="text-[#FF1E8A]">SYNCED PLAYBACK</span> • ALL LISTENERS LOCKED
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-2 border border-[#FF1E8A]/50 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#FF1E8A] transition-colors hover:bg-[#FF1E8A] hover:text-white"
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
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const active = PROJECTS[activeIdx];
  const activeTheme = PROJECT_THEMES[activeIdx % PROJECT_THEMES.length];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".proj-reveal",
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            once: true,
          },
        }
      );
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
        aria-hidden="true"
        className="text-stroke-subtle pointer-events-none absolute -top-6 right-4 hidden font-display text-[13rem] leading-none font-extrabold uppercase select-none lg:block"
      >
        PROJECTS
      </div>

      <div className="relative mx-auto max-w-[1380px] px-6 md:px-10">
        {/* Header */}
        <div className="proj-reveal mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#FF1E8A]">
              02 // SELECTED BUILDS
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.88] font-extrabold tracking-[-0.02em] text-white uppercase md:text-7xl">
              SHIPPED{" "}
              <span className="font-editorial text-aurora-cool font-normal lowercase">
                end-to-end
              </span>{" "}
              LIVE.
            </h2>
          </div>

          <a
            href="https://github.com/priyanshub18"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-white transition-colors hover:text-[#00F5FF]"
          >
            <span>ALL REPOS ON GITHUB</span>
            <ArrowUpRight className="h-4 w-4 text-[#00F5FF]" />
          </a>
        </div>

        {/* Interactive Split-Deck Showcase */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Live Animated Project Stage */}
          <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            className="proj-reveal group relative flex flex-col justify-between overflow-hidden border border-white/15 bg-[#0E1019]/95 p-7 backdrop-blur-md md:p-9 lg:col-span-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background: `radial-gradient(480px circle at var(--mx, 50%) var(--my, 30%), rgba(${activeTheme.rgb}, 0.14), transparent 65%)`,
              }}
            />
            <div
              className="absolute top-0 right-0 left-0 h-1 transition-all duration-500"
              style={{
                background: `linear-gradient(90deg, ${activeTheme.hex}, ${activeTheme.secondaryHex}, transparent)`,
              }}
            />

            <div className="relative z-10">
              {/* Stage Header */}
              <div className="proj-stage-anim flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-5">
                <div>
                  <span
                    className="font-mono text-xs font-semibold tracking-[0.2em]"
                    style={{ color: activeTheme.hex }}
                  >
                    {`${active.index} // ${active.category}`}
                  </span>
                  <h3 className="mt-2 font-display text-5xl leading-[0.88] font-extrabold text-white uppercase md:text-6xl">
                    {active.title}
                  </h3>
                  <p
                    className="mt-1 font-editorial text-2xl"
                    style={{ color: activeTheme.secondaryHex }}
                  >
                    {active.subtitle}
                  </p>
                </div>

                <span className="border border-white/15 bg-[#07080D] px-3 py-1 font-mono text-xs text-[#C8CEE0]">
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
                    className="border border-white/12 bg-[#07080D] p-3.5 transition-colors hover:border-white/35"
                  >
                    <div className="font-mono text-[9px] tracking-[0.16em] text-[#949BB0]">
                      {m.label}
                    </div>
                    <div
                      className="mt-1.5 font-display text-2xl font-extrabold"
                      style={{ color: activeTheme.hex }}
                    >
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
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#E8ECF5] md:text-[15px]"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0"
                      style={{ backgroundColor: activeTheme.hex }}
                    />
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
                    className="border border-white/15 bg-[#07080D] px-2.5 py-1 font-mono text-[11px] font-medium text-white"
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
                    style={{
                      backgroundColor: activeTheme.hex,
                      color: activeTheme.inkOnAccent,
                    }}
                    className="btn-wipe inline-flex items-center gap-2 px-5 py-3.5 font-mono text-xs font-bold tracking-[0.15em] uppercase hover:text-[#07080D]"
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
                    className="flex h-[44px] w-[44px] items-center justify-center border border-white/20 text-white transition-colors hover:border-[#00F5FF] hover:text-[#00F5FF]"
                  >
                    <GitBranch className="h-4 w-4" />
                  </a>
                </MagneticWrap>

                <TransitionLink
                  href={`/projects/${active.slug}`}
                  className="inline-flex items-center gap-1.5 border border-white/20 px-4 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:border-[#00F5FF] hover:text-[#00F5FF]"
                >
                  <span>DETAILS</span>
                  <ArrowUpRight className="h-3.5 w-3.5" style={{ color: activeTheme.hex }} />
                </TransitionLink>
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Project Selector Deck */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="flex flex-col gap-4">
              {PROJECTS.map((project, idx) => {
                const isSelected = idx === activeIdx;
                const theme = PROJECT_THEMES[idx % PROJECT_THEMES.length];

                return (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    data-cursor="SWITCH"
                    style={
                      isSelected
                        ? {
                            borderColor: theme.hex,
                            backgroundColor: theme.surfaceBg,
                            boxShadow: `0 0 0 1px rgba(${theme.rgb}, 0.35), 0 0 38px -10px rgba(${theme.rgb}, 0.42)`,
                          }
                        : undefined
                    }
                    className={`proj-reveal group relative flex flex-col justify-between overflow-hidden border p-7 text-left transition-all duration-300 ${
                      isSelected
                        ? "-translate-x-1"
                        : "border-white/12 bg-[#0E1019]/90 hover:-translate-x-1.5 hover:border-white/30 hover:bg-[#141724]"
                    }`}
                  >
                    <span
                      className="absolute top-0 right-0 bottom-0 w-1.5 transition-all duration-300"
                      style={{
                        backgroundColor: isSelected ? theme.hex : `rgba(${theme.rgb}, 0.35)`,
                      }}
                    />

                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em]"
                        style={
                          isSelected
                            ? { backgroundColor: theme.hex, color: theme.inkOnAccent }
                            : {
                                border: "1px solid rgba(255,255,255,0.15)",
                                backgroundColor: "#07080D",
                                color: "#C8CEE0",
                              }
                        }
                      >
                        {`${project.index} // ${project.category}`}
                      </span>
                      <span className="font-mono text-xs text-[#949BB0]">{project.year}</span>
                    </div>

                    <div className="mt-5">
                      <h3 className="font-display text-4xl leading-none font-extrabold text-white uppercase">
                        {project.title}
                      </h3>
                      <p
                        className="mt-1.5 font-editorial text-xl"
                        style={{ color: theme.secondaryHex }}
                      >
                        {project.subtitle}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#D8DCE8]">
                        {project.tagline}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px]">
                      <span className="font-semibold" style={{ color: theme.hex }}>
                        {project.accentNote}
                      </span>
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
              className="proj-reveal group flex items-center justify-between border border-white/15 bg-[#0E1019]/90 p-6 transition-all hover:border-[#00F5FF] hover:bg-[#0B1520]"
            >
              <div>
                <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#00F5FF]">
                  OPEN SOURCE &amp; EXPERIMENTS
                </div>
                <div className="mt-1 font-display text-2xl font-extrabold text-white uppercase">
                  EXPLORE GITHUB.COM/PRIYANSHUB18
                </div>
              </div>
              <div className="btn-aurora flex h-11 w-11 shrink-0 items-center justify-center transition-transform group-hover:translate-x-1">
                <ArrowUpRight className="h-5 w-5" />
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
