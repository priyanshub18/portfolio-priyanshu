"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePageTransition } from "@/components/providers/PageTransitionProvider";
import {
  ArrowUpRight,
  Briefcase,
  Code2,
  Copy,
  FileText,
  Layers,
  Search,
  Zap,
} from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { PROJECTS } from "@/data/projects";
import { EXPERIENCES } from "@/data/experience";
import { PROFILE } from "@/data/profile";

interface CommandItem {
  id: string;
  group: "NAVIGATION" | "EXPERIENCE" | "PROJECTS" | "ACTIONS";
  label: string;
  hint: string;
  icon: "nav" | "project" | "exp" | "action" | "resume";
  run: () => void;
}

export function CommandPalette() {
  const { cmdOpen } = usePortfolio();
  if (!cmdOpen) return null;
  return <CommandPaletteDialog />;
}

function CommandPaletteDialog() {
  const { navigateWithTransition } = usePageTransition();
  const { setCmdOpen, showToast, theme, toggleTheme, viewMode, toggleViewMode } = usePortfolio();
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandItem[]>(() => {
    const go = (href: string) => {
      setCmdOpen(false);
      navigateWithTransition(href);
    };

    return [
      {
        id: "nav-exp",
        group: "NAVIGATION",
        label: "01 // Experience (4 Internships)",
        hint: "Section",
        icon: "nav",
        run: () => go("/#experience"),
      },
      {
        id: "nav-proj",
        group: "NAVIGATION",
        label: "02 // Selected Projects",
        hint: "Section",
        icon: "nav",
        run: () => go("/#projects"),
      },
      {
        id: "nav-stack",
        group: "NAVIGATION",
        label: "03 // Achievements & Stack",
        hint: "Section",
        icon: "nav",
        run: () => go("/#stack"),
      },
      {
        id: "nav-ask",
        group: "NAVIGATION",
        label: "04 // Ask About My Work",
        hint: "Press /",
        icon: "nav",
        run: () => {
          setCmdOpen(false);
          window.dispatchEvent(new CustomEvent("portfolio:focus-ai"));
        },
      },
      ...EXPERIENCES.map((e) => ({
        id: `exp-${e.slug}`,
        group: "EXPERIENCE" as const,
        label: `${e.company} — ${e.role}`,
        hint: e.headlineMetric,
        icon: "exp" as const,
        run: () => go(`/experience/${e.slug}`),
      })),
      ...PROJECTS.map((p) => ({
        id: `proj-${p.slug}`,
        group: "PROJECTS" as const,
        label: `${p.title} — ${p.subtitle}`,
        hint: p.accentNote,
        icon: "project" as const,
        run: () => go(`/projects/${p.slug}`),
      })),
      {
        id: "act-view-mode",
        group: "ACTIONS",
        label:
          viewMode === "interactive"
            ? "Switch to Simple / Professional Mode"
            : "Switch to Interactive 3D Mode",
        hint: "View",
        icon: "action",
        run: () => {
          setCmdOpen(false);
          toggleViewMode();
        },
      },
      {
        id: "act-theme",
        group: "ACTIONS",
        label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        hint: "Ripple",
        icon: "action",
        run: () => {
          setCmdOpen(false);
          toggleTheme({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
        },
      },
      {
        id: "act-resume",
        group: "ACTIONS",
        label: "Open Resume PDF",
        hint: "final-resume.pdf",
        icon: "resume",
        run: () => {
          window.open(PROFILE.resumeUrl, "_blank", "noopener,noreferrer");
          setCmdOpen(false);
        },
      },
      {
        id: "act-email",
        group: "ACTIONS",
        label: `Copy Email (${PROFILE.email})`,
        hint: "Clipboard",
        icon: "action",
        run: () => {
          navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
          showToast(`COPIED ${PROFILE.email.toUpperCase()}`);
          setCmdOpen(false);
        },
      },
    ];
  }, [navigateWithTransition, setCmdOpen, showToast, theme, toggleTheme, viewMode, toggleViewMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.hint.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[selectedIdx]) {
      e.preventDefault();
      filtered[selectedIdx].run();
    }
  };

  const renderIcon = (type: CommandItem["icon"]) => {
    switch (type) {
      case "project":
        return <Code2 className="h-4 w-4 text-[#D2FF00]" />;
      case "exp":
        return <Briefcase className="h-4 w-4 text-[#A9C632]" />;
      case "resume":
        return <FileText className="h-4 w-4 text-[#D2FF00]" />;
      case "action":
        return <Zap className="h-4 w-4 text-[#D2FF00]" />;
      default:
        return <Layers className="h-4 w-4 text-[#8E928C]" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={() => setCmdOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden border border-[#D2FF00]/35 bg-[#111315] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-[#D2FF00]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            placeholder="Jump to internship, project, resume, or action..."
            className="w-full bg-transparent font-mono text-sm text-[#F3F4F0] placeholder-[#6F746C] focus:outline-none"
          />
          <kbd className="border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-[#8E928C]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2" data-lenis-prevent>
          {filtered.length === 0 ? (
            <div className="py-10 text-center font-mono text-xs text-[#7F847C]">
              NO MATCHES FOR &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={item.run}
                  className={`flex w-full items-center justify-between gap-4 px-3.5 py-3 text-left transition-colors ${
                    active ? "bg-[#D2FF00]/14 text-[#F3F4F0]" : "text-[#B9BDB5]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {renderIcon(item.icon)}
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-medium">{item.label}</div>
                      <div className="font-mono text-[10px] tracking-[0.16em] text-[#7F847C]">
                        {item.group}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] text-[#D2FF00]">
                    <span>{item.hint}</span>
                    {item.id === "act-email" ? (
                      <Copy className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-[#0C0D0E] px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] text-[#7F847C]">
          <span>↑↓ NAVIGATE • ↵ OPEN</span>
          <span className="text-[#D2FF00]">PRIYANSHU BHARDWAJ</span>
        </div>
      </div>
    </div>
  );
}
