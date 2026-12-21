"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Terminal as TerminalIcon } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

gsap.registerPlugin(ScrollTrigger);

interface TerminalEntry {
  id: number;
  command: string;
  lines: string[];
  accent?: boolean;
}

const QUICK_COMMANDS = [
  "whoami",
  "internships",
  "projects",
  "achievements",
  "stack",
  "sudo hire",
];

function evaluateCommand(raw: string): { lines: string[]; accent?: boolean; action?: "hire" | "clear" } {
  const cmd = raw.trim().toLowerCase();

  switch (cmd) {
    case "help":
      return {
        lines: [
          "Available commands:",
          "  whoami        — Education, CGPA & core focus",
          "  internships   — List all 4 production internships",
          "  projects      — Live shipped projects + URLs",
          "  achievements  — GATE rank, academic rank & hackathon wins",
          "  stack         — Languages, backend, AI & cloud stack",
          "  sudo hire     — Copy email & unlock resume PDF",
          "  clear         — Reset terminal buffer",
        ],
      };
    case "whoami":
      return {
        lines: [
          `${PROFILE.fullName} // ${PROFILE.role}`,
          `${PROFILE.education.institution} (${PROFILE.education.period})`,
          `${PROFILE.education.degree} — CGPA: ${PROFILE.education.cgpa} (${PROFILE.education.rank})`,
          `GitHub: ${PROFILE.socials[0].handle}  |  Email: ${PROFILE.email}`,
        ],
        accent: true,
      };
    case "internships":
      return {
        lines: EXPERIENCES.map(
          (e) =>
            `[${e.index}] ${e.company.padEnd(18)} | ${e.role.padEnd(26)} | ${e.headlineMetric} (${e.headlineMetricLabel})`
        ),
      };
    case "projects":
      return {
        lines: PROJECTS.map(
          (p) => `[${p.index}] ${p.title.padEnd(12)} — ${p.accentNote} -> ${p.liveUrl}`
        ),
      };
    case "achievements":
      return {
        lines: PROFILE.achievements.map(
          (a) => `★ ${a.rank.padEnd(10)} | ${a.title} — ${a.detail}`
        ),
        accent: true,
      };
    case "stack":
      return {
        lines: PROFILE.skills.map((s) => `${s.label.padEnd(16)}: ${s.items.join(", ")}`),
      };
    case "sudo hire":
      return {
        lines: [
          "[sudo] access granted for priyanshu@nitj.",
          `✓ Email copied to clipboard -> ${PROFILE.email}`,
          `✓ Phone -> ${PROFILE.phone}`,
          `✓ Resume ready -> ${PROFILE.resumeUrl}`,
          "Let's build something fast.",
        ],
        accent: true,
        action: "hire",
      };
    case "clear":
      return { lines: [], action: "clear" };
    default:
      return {
        lines: [`zsh: command not found: ${raw}`, `Type 'help' or click a quick command above.`],
      };
  }
}

export function InteractiveTerminal() {
  const { showToast } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      id: 1,
      command: "whoami",
      lines: evaluateCommand("whoami").lines,
      accent: true,
    },
  ]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".term-reveal",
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

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const res = evaluateCommand(trimmed);

    if (res.action === "clear") {
      setHistory([]);
      setInput("");
      return;
    }

    if (res.action === "hire") {
      navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
      showToast(`COPIED ${PROFILE.email.toUpperCase()}`);
    }

    setHistory((prev) => [
      ...prev.slice(-6),
      {
        id: Date.now(),
        command: trimmed,
        lines: res.lines,
        accent: res.accent,
      },
    ]);
    setInput("");
  };

  return (
    <section
      id="terminal"
      ref={sectionRef}
      className="relative z-10 border-t border-white/12 py-24 md:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="term-reveal mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#00F5FF]">
              05 // INTERACTIVE DEV CONSOLE
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.88] font-extrabold text-white uppercase md:text-6xl">
              QUERY THE{" "}
              <span className="font-editorial text-aurora-cool font-normal lowercase">
                profile
              </span>{" "}
              DIRECTLY.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_COMMANDS.map((cmd, idx) => {
              const chipColors = [
                "text-[#00F5FF] hover:border-[#00F5FF] hover:bg-[#00F5FF] hover:text-[#07080D]",
                "text-[#A855F7] hover:border-[#A855F7] hover:bg-[#A855F7] hover:text-white",
                "text-[#FF1E8A] hover:border-[#FF1E8A] hover:bg-[#FF1E8A] hover:text-white",
                "text-[#FF9E00] hover:border-[#FF9E00] hover:bg-[#FF9E00] hover:text-[#07080D]",
                "text-[#D2FF00] hover:border-[#D2FF00] hover:bg-[#D2FF00] hover:text-[#07080D]",
                "text-[#00F5FF] hover:border-[#00F5FF] hover:bg-[#00F5FF] hover:text-[#07080D]",
              ];
              return (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCommand(cmd)}
                  className={`border border-white/15 bg-[#0E1019] px-3 py-1.5 font-mono text-xs font-medium transition-all hover:-translate-y-0.5 ${
                    chipColors[idx % chipColors.length]
                  }`}
                >
                  {`$ ${cmd}`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Terminal Window */}
        <div className="term-reveal overflow-hidden border border-white/15 bg-[#0A0C14] shadow-2xl">
          {/* Window Chrome */}
          <div className="flex items-center justify-between border-b border-white/12 bg-[#111422] px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF1E8A]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF9E00]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#00F5FF]" />
              <span className="ml-3 inline-flex items-center gap-2 font-mono text-xs text-[#C8CEE0]">
                <TerminalIcon className="h-3.5 w-3.5 text-[#00F5FF]" />
                <span>priyanshu@nitj — zsh</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => runCommand("clear")}
              className="font-mono text-[10px] tracking-[0.18em] text-[#949BB0] transition-colors hover:text-[#00F5FF]"
            >
              CLEAR
            </button>
          </div>

          {/* Output Buffer */}
          <div
            ref={bodyRef}
            data-lenis-prevent
            className="max-h-[300px] space-y-5 overflow-y-auto p-5 font-mono text-xs leading-relaxed md:p-7 md:text-[13px]"
          >
            {history.map((entry) => (
              <div key={entry.id}>
                <div className="flex items-center gap-2 text-white">
                  <span className="font-bold text-[#00F5FF]">priyanshu@nitj:~$</span>
                  <span>{entry.command}</span>
                </div>
                <div className="mt-2 space-y-1 pl-4">
                  {entry.lines.map((line, i) => (
                    <div
                      key={i}
                      className={
                        entry.accent && i === 0
                          ? "font-semibold text-[#D2FF00]"
                          : "text-[#D8DCE8]"
                      }
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Live Prompt Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(input);
              }}
              className="flex items-center gap-2 pt-1"
            >
              <span className="shrink-0 font-bold text-[#00F5FF]">priyanshu@nitj:~$</span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="type 'help', 'internships', 'sudo hire'..."
                aria-label="Terminal command input"
                className="w-full bg-transparent text-white placeholder-[#5F667C] focus:outline-none"
              />
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
