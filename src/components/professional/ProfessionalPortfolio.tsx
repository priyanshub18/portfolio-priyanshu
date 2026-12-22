"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export function ProfessionalPortfolio() {
  const { showToast, setViewMode } = usePortfolio();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      showToast(`COPIED ${PROFILE.email.toUpperCase()}`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(PROFILE.email);
    }
  };

  return (
    <main className="relative z-10 min-h-screen pt-28 pb-24">
      <div className="mx-auto max-w-[840px] px-6 md:px-8">
        {/* EXECUTIVE HEADER */}
        <header id="hero" className="border-b border-white/15 pb-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#D2FF00] uppercase">
                {PROFILE.role}
              </p>
              <h1 className="mt-2 font-sans text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                {PROFILE.fullName}
              </h1>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#D4D8D0] sm:text-base">
                {PROFILE.shortBio}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#D2FF00] px-4 py-2.5 font-mono text-xs font-bold tracking-[0.12em] text-[#090A0B] uppercase transition-opacity hover:opacity-90"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Resume PDF</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#111315] px-4 py-2 font-mono text-xs font-medium text-[#C5CBC0] transition-colors hover:border-[#D2FF00] hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#D2FF00]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Email Copied" : "Copy Email"}</span>
              </button>
            </div>
          </div>

          {/* Direct Links Row */}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 font-mono text-xs text-[#C5CBC0]">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#D2FF00]"
            >
              <Mail className="h-3.5 w-3.5 text-[#D2FF00]" />
              <span>{PROFILE.email}</span>
            </a>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[#D2FF00]" />
              <span>{PROFILE.phone}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#D2FF00]" />
              <span>India (IST)</span>
            </span>
            {PROFILE.socials.slice(0, 3).map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-white transition-colors hover:text-[#D2FF00]"
              >
                <span>{s.label}</span>
                <ArrowUpRight className="h-3 w-3 text-[#D2FF00]" />
              </a>
            ))}
          </div>
        </header>

        {/* EXPERIENCE — ALL 4 INTERNSHIPS, CLEAN SCANNABLE TYPOGRAPHY */}
        <section id="experience" className="border-b border-white/15 py-12">
          <div className="mb-8 flex items-baseline justify-between">
            <h2 className="font-mono text-xs font-bold tracking-[0.22em] text-[#D2FF00] uppercase">
              Experience
            </h2>
            <span className="font-mono text-xs text-[#989E95]">4 Production Internships</span>
          </div>

          <div className="space-y-9">
            {EXPERIENCES.map((exp) => (
              <article
                key={exp.slug}
                className="rounded-xl border border-white/12 bg-[#111315] p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3.5">
                    <div
                      data-keep-dark={exp.logoSurface === "dark" ? "true" : undefined}
                      className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border ${
                        exp.logoSurface === "light"
                          ? "border-white/25 bg-[#F4F6FB] p-1.5"
                          : exp.logoSurface === "brand"
                            ? "border-white/20 bg-[#006FCF]"
                            : "border-white/15 bg-[#090A0B]"
                      }`}
                    >
                      <Image
                        src={exp.logoUrl}
                        alt={`${exp.company} logo`}
                        width={44}
                        height={44}
                        unoptimized
                        className={`h-full w-full ${
                          exp.logoSurface === "light" ? "object-contain" : "object-cover"
                        }`}
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold tracking-[-0.01em] text-white">
                          {exp.company}
                        </h3>
                        <span className="rounded bg-[#D2FF00]/12 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#D2FF00]">
                          {exp.companyTag}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm font-medium text-[#D4D8D0]">{exp.role}</p>
                    </div>
                  </div>

                  <div className="shrink-0 font-mono text-xs text-[#989E95] sm:text-right">
                    <div>{exp.period}</div>
                    <div className="mt-0.5">{exp.location}</div>
                  </div>
                </div>

                {/* Key Metrics Strip */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {exp.highlights.map((h) => (
                    <span
                      key={h.label}
                      className="inline-flex items-baseline gap-1.5 rounded-md border border-white/10 bg-[#090A0B] px-2.5 py-1 font-mono text-[11px]"
                    >
                      <span className="font-bold text-[#D2FF00]">{h.value}</span>
                      <span className="text-[#989E95]">{h.label.toLowerCase()}</span>
                    </span>
                  ))}
                </div>

                {/* Clean Readable Bullet Points */}
                <ul className="mt-4 space-y-2.5 text-[14.5px] leading-relaxed text-[#E4E7E0]">
                  {exp.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D2FF00]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {/* Stack + Role Deep-Dive Link */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {exp.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-white/12 px-2 py-0.5 font-mono text-[11px] text-[#C5CBC0]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/experience/${exp.slug}`}
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#D2FF00] hover:underline"
                  >
                    <span>Details</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SELECTED PROJECTS */}
        <section id="projects" className="border-b border-white/15 py-12">
          <div className="mb-8 flex items-baseline justify-between">
            <h2 className="font-mono text-xs font-bold tracking-[0.22em] text-[#D2FF00] uppercase">
              Selected Projects
            </h2>
            <a
              href="https://github.com/priyanshub18"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-[#C5CBC0] hover:text-[#D2FF00]"
            >
              <span>github.com/priyanshub18</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {PROJECTS.map((proj) => (
              <article
                key={proj.slug}
                className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#111315] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#989E95]">
                    <span className="font-semibold text-[#D2FF00]">{proj.category}</span>
                    <span>{proj.year}</span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-white">{proj.title}</h3>
                  <p className="mt-1 text-sm font-medium text-[#C5CBC0]">{proj.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#E4E7E0]">{proj.tagline}</p>

                  <ul className="mt-4 space-y-2 text-[13.5px] leading-relaxed text-[#D4D8D0]">
                    {proj.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#D2FF00]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4">
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {proj.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-white/12 px-2 py-0.5 font-mono text-[10.5px] text-[#C5CBC0]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 font-mono text-xs font-semibold">
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#D2FF00] hover:underline"
                    >
                      <span>Live App</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={proj.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#C5CBC0] hover:text-white"
                    >
                      <span>Source</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="ml-auto inline-flex items-center gap-1 text-[#989E95] hover:text-white"
                    >
                      <span>Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* TECHNICAL STACK */}
        <section id="stack" className="border-b border-white/15 py-12">
          <h2 className="mb-7 font-mono text-xs font-bold tracking-[0.22em] text-[#D2FF00] uppercase">
            Technical Stack
          </h2>

          <div className="divide-y divide-white/12 rounded-xl border border-white/12 bg-[#111315]">
            {PROFILE.skills.map((group) => (
              <div
                key={group.label}
                className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12 sm:items-baseline"
              >
                <div className="font-mono text-xs font-semibold tracking-[0.14em] text-[#989E95] sm:col-span-3">
                  {group.label}
                </div>
                <div className="text-sm leading-relaxed text-white sm:col-span-9">
                  {group.items.join(" · ")}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* EDUCATION & HIGHLIGHTS (SINGLE COMPACT BLOCK) */}
        <section className="border-b border-white/15 py-12">
          <h2 className="mb-6 font-mono text-xs font-bold tracking-[0.22em] text-[#D2FF00] uppercase">
            Education &amp; Highlights
          </h2>

          <div className="rounded-xl border border-white/12 bg-[#111315] p-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <div>
                <h3 className="text-base font-bold text-white">
                  {PROFILE.education.institution}
                </h3>
                <p className="mt-0.5 text-sm text-[#D4D8D0]">
                  {`${PROFILE.education.degree} — CGPA ${PROFILE.education.cgpa}`}
                </p>
              </div>
              <span className="font-mono text-xs text-[#989E95]">{PROFILE.education.period}</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4 font-mono text-xs text-[#C5CBC0]">
              <span className="rounded border border-white/12 px-2.5 py-1">
                GATE 2026 (CSE) — AIR 1129
              </span>
              <span className="rounded border border-white/12 px-2.5 py-1">
                1st Place — GDSC CodeStorm
              </span>
              <span className="rounded border border-white/12 px-2.5 py-1">
                Top 10 / 250+ Teams — HackMol 6.0
              </span>
            </div>
          </div>
        </section>

        {/* CLEAN FOOTER */}
        <footer id="contact" className="pt-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="font-mono text-xs text-[#989E95]">
              {`${PROFILE.fullName} · ${PROFILE.email}`}
            </div>

            <button
              type="button"
              onClick={() => setViewMode("interactive")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#111315] px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#D2FF00] uppercase transition-colors hover:border-[#D2FF00]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Switch to Interactive 3D Mode</span>
            </button>
          </div>
        </footer>
      </div>
    </main>
  );
}
