"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Code2, GitCommitHorizontal, Star } from "lucide-react";
import type { TelemetryPayload } from "@/app/api/telemetry/route";

gsap.registerPlugin(ScrollTrigger);

const LEVEL_COLORS = [
  "bg-white/[0.05] border-white/[0.04]",
  "bg-[#D2FF00]/22 border-[#D2FF00]/20",
  "bg-[#D2FF00]/48 border-[#D2FF00]/35",
  "bg-[#D2FF00]/76 border-[#D2FF00]/60",
  "bg-[#D2FF00] border-[#D2FF00] shadow-[0_0_10px_rgba(210,255,0,0.45)]",
];

export function LiveTelemetrySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [data, setData] = useState<TelemetryPayload | null>(null);
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null);
  const [inView, setInView] = useState(false);
  const [displayGithub, setDisplayGithub] = useState(0);
  const [displayLeetcode, setDisplayLeetcode] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/telemetry")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: TelemetryPayload | null) => {
        if (active && json) setData(json);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".tele-reveal",
        { y: 38, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
            onEnter: () => setInView(true),
          },
        }
      );

      gsap.fromTo(
        ".repo-card-anim",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 70%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  // Smooth telemetry counter roll-up once section is in view and live data is loaded
  useEffect(() => {
    if (!inView || !data) return;

    const ghTarget = data.github.totalContributions || 0;
    const lcTarget = data.leetcode.totalSolved || 0;
    const counters = { gh: 0, lc: 0 };

    const tween = gsap.to(counters, {
      gh: ghTarget,
      lc: lcTarget,
      duration: 1.25,
      ease: "power3.out",
      onUpdate: () => {
        setDisplayGithub(Math.round(counters.gh));
        setDisplayLeetcode(Math.round(counters.lc));
      },
    });

    // Cascading left-to-right LED boot wave across heatmap columns
    const cols = sectionRef.current?.querySelectorAll(".heatmap-col");
    if (cols && cols.length > 0) {
      gsap.fromTo(
        cols,
        { opacity: 0, scaleY: 0.4, transformOrigin: "bottom" },
        {
          opacity: 1,
          scaleY: 1,
          duration: 0.45,
          stagger: 0.018,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    }

    return () => {
      tween.kill();
    };
  }, [inView, data]);

  // Group contributions into 7-row columns (weeks)
  const weeks: Array<Array<{ date: string; count: number; level: number }>> = [];
  if (data?.github.contributions) {
    const days = data.github.contributions;
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
  }

  const totalLc = data?.leetcode.totalSolved || 1;

  return (
    <section
      id="telemetry"
      ref={sectionRef}
      className="relative z-10 border-t border-white/12 bg-[#0A0C0B]/80 py-24 backdrop-blur-sm md:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        {/* Header */}
        <div className="tele-reveal mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#D2FF00]">
              LIVE ENGINEERING PULSE // AUTO-SYNCED
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.88] font-extrabold text-white uppercase md:text-7xl">
              CODE{" "}
              <span className="font-editorial font-normal text-[#D2FF00] lowercase">
                activity
              </span>{" "}
              IN REAL TIME.
            </h2>
          </div>

          <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.18em] text-[#C5CBC0]">
            <span className="h-2 w-2 rounded-full bg-[#D2FF00] animate-beacon" />
            <span>
              {data?.source === "live"
                ? "LIVE API FEED • @PRIYANSHUB18"
                : "SYNCING TELEMETRY • @PRIYANSHUB18"}
            </span>
          </div>
        </div>

        {/* Main Telemetry Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: GitHub Contribution Heatmap + Recent Repos */}
          <div className="tele-reveal flex flex-col justify-between border border-white/15 bg-[#111316]/90 p-6 backdrop-blur-md md:p-7 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5 font-mono text-xs font-semibold text-[#D2FF00]">
                  <GitCommitHorizontal className="h-4 w-4" />
                  <span>GITHUB CONTRIBUTIONS // LAST 28 WEEKS</span>
                </div>

                <div className="font-mono text-xs text-white">
                  {hoveredDay ? (
                    <span>
                      <span className="font-bold text-[#D2FF00]">{hoveredDay.count} commits</span>{" "}
                      on {hoveredDay.date}
                    </span>
                  ) : (
                    <span>
                      <span className="font-bold tabular-nums text-[#D2FF00]">
                        {data ? (inView ? displayGithub : data.github.totalContributions) : "—"}
                      </span>{" "}
                      contributions / yr •{" "}
                      <span className="text-[#C5CBC0]">
                        {data ? `${data.github.publicRepos} repos` : "loading"}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* Stealth Carbon + Signal Lime Contribution Matrix */}
              <div className="mt-6 overflow-x-auto pb-2">
                {weeks.length > 0 ? (
                  <div className="flex min-w-[540px] justify-between gap-1">
                    {weeks.map((week, wIdx) => (
                      <div key={wIdx} className="heatmap-col flex flex-1 flex-col gap-1">
                        {week.map((day) => (
                          <button
                            key={day.date}
                            type="button"
                            onMouseEnter={() =>
                              setHoveredDay({ date: day.date, count: day.count })
                            }
                            onMouseLeave={() => setHoveredDay(null)}
                            aria-label={`${day.count} contributions on ${day.date}`}
                            className={`aspect-square w-full border transition-transform duration-150 hover:scale-125 ${
                              LEVEL_COLORS[Math.min(4, Math.max(0, day.level))]
                            }`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid h-36 grid-cols-14 gap-1.5 opacity-30">
                    {Array.from({ length: 70 }).map((_, i) => (
                      <div key={i} className="animate-pulse bg-white/10" />
                    ))}
                  </div>
                )}
              </div>

              {/* Legend */}
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#989E95]">
                <span>HOVER ANY CELL FOR DATE</span>
                <div className="flex items-center gap-1.5">
                  <span>LESS</span>
                  {LEVEL_COLORS.map((cls, i) => (
                    <span key={i} className={`h-2.5 w-2.5 border ${cls}`} />
                  ))}
                  <span>MORE</span>
                </div>
              </div>
            </div>

            {/* Active Repositories Strip */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] tracking-[0.18em]">
                <span className="text-[#989E95]">RECENTLY ACTIVE REPOS</span>
                <a
                  href="https://github.com/priyanshub18"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#D2FF00] hover:underline"
                >
                  <span>@PRIYANSHUB18</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(data?.github.repos ?? []).slice(0, 4).map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="repo-card-anim group flex flex-col justify-between border border-white/10 bg-[#090A0B] p-3.5 transition-all duration-200 hover:-translate-y-1 hover:border-[#D2FF00]/65 hover:shadow-[0_10px_28px_-12px_rgba(210,255,0,0.28)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-bold text-white group-hover:text-[#D2FF00]">
                        {repo.name}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#D2FF00]">
                        <Star className="h-3 w-3" />
                        {repo.stars}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-1 text-xs text-[#989E95]">
                      {repo.description}
                    </p>
                    <div className="mt-2 font-mono text-[10px] text-[#C5CBC0]">
                      {repo.language}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Live LeetCode Algorithmic Telemetry */}
          <div className="tele-reveal flex flex-col justify-between border border-white/15 bg-[#111316]/90 p-6 backdrop-blur-md md:p-7 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#D2FF00]">
                  <Code2 className="h-4 w-4" />
                  <span>LEETCODE TELEMETRY</span>
                </div>
                <a
                  href="https://leetcode.com/u/priyanshub18/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-[#C5CBC0] transition-colors hover:text-[#D2FF00]"
                >
                  PROFILE ↗
                </a>
              </div>

              <div className="mt-6 flex items-baseline justify-between">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#989E95]">
                    PROBLEMS SOLVED
                  </div>
                  <div className="mt-1 font-display text-6xl leading-none font-extrabold tabular-nums text-[#D2FF00]">
                    {data ? (inView ? displayLeetcode : data.leetcode.totalSolved) : "—"}
                  </div>
                </div>
                {data?.leetcode.ranking && (
                  <div className="text-right font-mono">
                    <div className="text-[10px] tracking-[0.18em] text-[#989E95]">GLOBAL RANK</div>
                    <div className="mt-1 text-lg font-bold text-white">
                      {`#${data.leetcode.ranking.toLocaleString()}`}
                    </div>
                  </div>
                )}
              </div>

              {/* Difficulty Breakdown Bars */}
              <div className="mt-8 space-y-4 font-mono">
                {[
                  {
                    label: "EASY",
                    count: data?.leetcode.easy ?? 0,
                    barClass: "bg-[#A9C632]",
                  },
                  {
                    label: "MEDIUM",
                    count: data?.leetcode.medium ?? 0,
                    barClass: "bg-[#D2FF00]",
                  },
                  {
                    label: "HARD",
                    count: data?.leetcode.hard ?? 0,
                    barClass: "bg-white",
                  },
                ].map((tier) => {
                  const pct = Math.min(100, Math.round((tier.count / totalLc) * 100));
                  return (
                    <div key={tier.label}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="text-[#C5CBC0]">{tier.label}</span>
                        <span className="font-bold text-white">{tier.count}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden bg-white/10">
                        <div
                          className={`h-full transition-all duration-1000 ease-out ${tier.barClass}`}
                          style={{ width: `${data && inView ? Math.max(6, pct) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 border-t border-white/10 pt-4 font-mono text-[11px] leading-relaxed text-[#C5CBC0]">
              Systems &amp; algorithmic problem solving applied across production internships at{" "}
              <span className="font-bold text-[#D2FF00]">Decawork AI (YC S26)</span> &amp;{" "}
              <span className="font-bold text-white">American Express</span>.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
