"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Code2, GitCommitHorizontal, Star } from "lucide-react";
import type { TelemetryPayload } from "@/app/api/telemetry/route";

gsap.registerPlugin(ScrollTrigger);

// Aurora Spectrum Heatmap Levels: Empty -> Indigo -> Ultraviolet -> Electric Cyan -> Signal Lime
const LEVEL_COLORS = [
  "bg-white/[0.04] border-white/[0.05]",
  "bg-[#3B28FF]/40 border-[#3B28FF]/45",
  "bg-[#8B5CF6]/65 border-[#A855F7]/60",
  "bg-[#00F5FF]/78 border-[#00F5FF]/75 shadow-[0_0_8px_rgba(0,245,255,0.35)]",
  "bg-[#D2FF00] border-[#D2FF00] shadow-[0_0_12px_rgba(210,255,0,0.55)]",
];

export function LiveTelemetrySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [data, setData] = useState<TelemetryPayload | null>(null);
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null);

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
        { y: 44, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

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
      className="relative z-10 border-t border-white/12 bg-[#090B12]/80 py-24 backdrop-blur-sm md:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        {/* Header */}
        <div className="tele-reveal mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#00F5FF]">
              LIVE ENGINEERING PULSE // AUTO-SYNCED
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.88] font-extrabold text-white uppercase md:text-7xl">
              CODE{" "}
              <span className="font-editorial text-aurora font-normal lowercase">
                activity
              </span>{" "}
              IN REAL TIME.
            </h2>
          </div>

          <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.18em] text-[#C8CEE0]">
            <span className="h-2 w-2 rounded-full bg-[#00F5FF] animate-beacon" />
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
          <div className="tele-reveal flex flex-col justify-between border border-white/15 bg-[#0E1019]/92 p-6 backdrop-blur-md md:p-7 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5 font-mono text-xs font-semibold text-[#00F5FF]">
                  <GitCommitHorizontal className="h-4 w-4" />
                  <span>GITHUB CONTRIBUTIONS // LAST 28 WEEKS</span>
                </div>

                <div className="font-mono text-xs text-white">
                  {hoveredDay ? (
                    <span>
                      <span className="font-bold text-[#00F5FF]">{hoveredDay.count} commits</span>{" "}
                      on {hoveredDay.date}
                    </span>
                  ) : (
                    <span>
                      <span className="font-bold text-[#00F5FF]">
                        {data ? data.github.totalContributions : "—"}
                      </span>{" "}
                      contributions / yr •{" "}
                      <span className="text-[#C8CEE0]">
                        {data ? `${data.github.publicRepos} repos` : "loading"}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* Aurora Spectrum Contribution Matrix */}
              <div className="mt-6 overflow-x-auto pb-2">
                {weeks.length > 0 ? (
                  <div className="flex min-w-[540px] justify-between gap-1">
                    {weeks.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-1 flex-col gap-1">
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
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#949BB0]">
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
                <span className="text-[#949BB0]">RECENTLY ACTIVE REPOS</span>
                <a
                  href="https://github.com/priyanshub18"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#00F5FF] hover:underline"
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
                    className="group flex flex-col justify-between border border-white/10 bg-[#07080D] p-3.5 transition-colors hover:border-[#00F5FF]/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-bold text-white group-hover:text-[#00F5FF]">
                        {repo.name}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#FF9E00]">
                        <Star className="h-3 w-3" />
                        {repo.stars}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-1 text-xs text-[#949BB0]">
                      {repo.description}
                    </p>
                    <div className="mt-2 font-mono text-[10px] text-[#C8CEE0]">
                      {repo.language}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Live LeetCode Algorithmic Telemetry */}
          <div className="tele-reveal flex flex-col justify-between border border-white/15 bg-[#0E1019]/92 p-6 backdrop-blur-md md:p-7 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#FF9E00]">
                  <Code2 className="h-4 w-4" />
                  <span>LEETCODE TELEMETRY</span>
                </div>
                <a
                  href="https://leetcode.com/u/priyanshub18/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-[#C8CEE0] transition-colors hover:text-[#FF9E00]"
                >
                  PROFILE ↗
                </a>
              </div>

              <div className="mt-6 flex items-baseline justify-between">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#949BB0]">
                    PROBLEMS SOLVED
                  </div>
                  <div className="text-aurora mt-1 font-display text-6xl leading-none font-extrabold">
                    {data ? data.leetcode.totalSolved : "—"}
                  </div>
                </div>
                {data?.leetcode.ranking && (
                  <div className="text-right font-mono">
                    <div className="text-[10px] tracking-[0.18em] text-[#949BB0]">GLOBAL RANK</div>
                    <div className="mt-1 text-lg font-bold text-white">
                      {`#${data.leetcode.ranking.toLocaleString()}`}
                    </div>
                  </div>
                )}
              </div>

              {/* Difficulty Breakdown Bars (Cyan / Solar Gold / Hot Magenta) */}
              <div className="mt-8 space-y-4 font-mono">
                {[
                  {
                    label: "EASY",
                    count: data?.leetcode.easy ?? 0,
                    barClass: "bg-gradient-to-r from-[#3B28FF] to-[#00F5FF]",
                    textClass: "text-[#00F5FF]",
                  },
                  {
                    label: "MEDIUM",
                    count: data?.leetcode.medium ?? 0,
                    barClass: "bg-gradient-to-r from-[#D2FF00] to-[#FF9E00]",
                    textClass: "text-[#FF9E00]",
                  },
                  {
                    label: "HARD",
                    count: data?.leetcode.hard ?? 0,
                    barClass: "bg-gradient-to-r from-[#A855F7] to-[#FF1E8A]",
                    textClass: "text-[#FF1E8A]",
                  },
                ].map((tier) => {
                  const pct = Math.min(100, Math.round((tier.count / totalLc) * 100));
                  return (
                    <div key={tier.label}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className={tier.textClass}>{tier.label}</span>
                        <span className="font-bold text-white">{tier.count}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden bg-white/10">
                        <div
                          className={`h-full transition-all duration-700 ${tier.barClass}`}
                          style={{ width: `${data ? Math.max(6, pct) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 border-t border-white/10 pt-4 font-mono text-[11px] leading-relaxed text-[#C8CEE0]">
              Competitive programming foundation backed by{" "}
              <span className="font-bold text-[#00F5FF]">GATE 2026 AIR 1129</span> (top 0.6%) &amp;{" "}
              <span className="font-bold text-[#FF9E00]">1st Place CodeStorm</span>.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
