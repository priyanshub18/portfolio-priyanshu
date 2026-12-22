"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { PROFILE } from "@/data/profile";
import {
  type AIAnswerEventDetail,
  type AIAskResponse,
  type AILinkItem,
  broadcastAIAnswer,
  navigateToAIDestination,
  nextAIEntryId,
  resolveHybridDestination,
} from "@/lib/ai-navigation";

export function FloatingAIDock() {
  const { showToast } = usePortfolio();
  const [pastHero, setPastHero] = useState(false);
  const [history, setHistory] = useState<AIAnswerEventDetail[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [answerOpen, setAnswerOpen] = useState(false);
  const [typedState, setTypedState] = useState<{ id: number; count: number }>({
    id: -1,
    count: 0,
  });
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeAnswer = historyIdx >= 0 ? history[historyIdx] ?? null : null;

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.52);
    };

    const onAnswer = (e: Event) => {
      const detail = (e as CustomEvent<AIAnswerEventDetail>).detail;
      if (!detail || detail.loading || !detail.answer) return;

      setHistory((prev) => {
        const existingIdx = prev.findIndex((item) => item.id === detail.id);
        if (existingIdx !== -1) {
          const next = [...prev];
          next[existingIdx] = detail;
          setHistoryIdx(existingIdx);
          return next;
        }
        const next = [...prev.slice(-7), detail];
        setHistoryIdx(next.length - 1);
        return next;
      });
      setAnswerOpen(true);
    };

    const onLoading = (e: Event) => {
      const isLoad = Boolean((e as CustomEvent<{ loading?: boolean }>).detail?.loading);
      setLoading(isLoad);
      if (isLoad) setAnswerOpen(false);
    };

    const onFocusAI = () => {
      if (window.scrollY < window.innerHeight * 0.42) {
        const heroInput = document.getElementById("hero-ai-input") as HTMLInputElement | null;
        if (heroInput) {
          heroInput.focus();
          return;
        }
      }
      setPastHero(true);
      window.setTimeout(() => inputRef.current?.focus(), 80);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isEditing = tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement | null)?.isContentEditable;
      if (e.key === "/" && !isEditing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        onFocusAI();
      } else if (e.key === "Escape") {
        setAnswerOpen(false);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("portfolio:ai-answer", onAnswer);
    window.addEventListener("portfolio:ai-loading", onLoading);
    window.addEventListener("portfolio:focus-ai", onFocusAI);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("portfolio:ai-answer", onAnswer);
      window.removeEventListener("portfolio:ai-loading", onLoading);
      window.removeEventListener("portfolio:focus-ai", onFocusAI);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Crisp fast typewriter stream whenever a new complete answer arrives
  useEffect(() => {
    if (!activeAnswer || activeAnswer.loading || !activeAnswer.answer) {
      return;
    }
    const answerId = activeAnswer.id;
    const totalLen = activeAnswer.answer.length;
    let count = 0;
    const timer = window.setInterval(() => {
      count += 5;
      setTypedState({ id: answerId, count });
      if (count >= totalLen) window.clearInterval(timer);
    }, 12);
    return () => window.clearInterval(timer);
  }, [activeAnswer]);

  const typedText =
    activeAnswer && !activeAnswer.loading
      ? typedState.id === activeAnswer.id
        ? activeAnswer.answer.slice(0, typedState.count)
        : ""
      : "";

  const submitQuery = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || loading) return;

    // 1. Hybrid 0ms instant navigation while keeping answer card hidden until ready
    const localDest = resolveHybridDestination(trimmed);
    const entryId = nextAIEntryId();

    setLoading(true);
    setAnswerOpen(false);
    setQuery("");
    navigateToAIDestination(localDest);

    // 2. Fetch natural text response in parallel; reveal answer card only once ready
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

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      showToast(`COPIED ${PROFILE.email.toUpperCase()}`);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast(PROFILE.email);
    }
  };

  const handleLinkClick = (link: AILinkItem) => {
    if (link.action === "copy-email") {
      handleCopyEmail();
      return;
    }
    if (link.sectionId) {
      navigateToAIDestination({
        sectionId: link.sectionId,
        itemSlug: link.itemSlug,
        label: link.label,
      });
    }
  };

  const stepHistory = (delta: number) => {
    const nextIdx = historyIdx + delta;
    if (nextIdx < 0 || nextIdx >= history.length) return;
    setHistoryIdx(nextIdx);
    const entry = history[nextIdx];
    if (entry?.destination) {
      navigateToAIDestination(entry.destination);
    }
  };

  const visible = pastHero || answerOpen;

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed right-0 bottom-5 left-0 z-40 flex justify-center px-4 transition-all duration-300 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      }`}
    >
      <div className="pointer-events-auto w-full max-w-[740px]">
        {/* Sleek Glassmorphic Assistant Answer Card — only shown once answer is ready */}
        {activeAnswer && !activeAnswer.loading && activeAnswer.answer && answerOpen && (
          <div className="mb-2.5 overflow-hidden rounded-2xl border border-white/15 bg-[#0C0F0E]/92 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:p-5">
            {/* Header: Active Destination Pill + History Stepper + Close */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigateToAIDestination(activeAnswer.destination)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#D2FF00] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.12em] text-[#090A0B] uppercase transition-opacity hover:opacity-90"
                >
                  <Compass className="h-3 w-3" />
                  <span>{activeAnswer.destination.label}</span>
                </button>
                <span className="truncate font-mono text-[11px] text-[#8E958B]">
                  {activeAnswer.question}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {history.length > 1 && (
                  <div className="mr-1 inline-flex items-center gap-0.5 rounded-full border border-white/12 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-[#989E95]">
                    <button
                      type="button"
                      disabled={historyIdx <= 0}
                      onClick={() => stepHistory(-1)}
                      aria-label="Previous question"
                      className="p-0.5 transition-colors hover:text-white disabled:opacity-30"
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                    <span className="px-1">{`${historyIdx + 1}/${history.length}`}</span>
                    <button
                      type="button"
                      disabled={historyIdx >= history.length - 1}
                      onClick={() => stepHistory(1)}
                      aria-label="Next question"
                      className="p-0.5 transition-colors hover:text-white disabled:opacity-30"
                    >
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setAnswerOpen(false)}
                  aria-label="Minimize answer"
                  className="rounded-full p-1.5 text-[#989E95] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Answer Body (Smooth Shimmer while loading, Typewriter once ready) */}
            <div className="mt-3">
              {activeAnswer.loading ? (
                <div className="space-y-2 py-1">
                  <div className="h-3 w-11/12 animate-pulse rounded bg-white/10" />
                  <div className="h-3 w-3/4 animate-pulse rounded bg-white/10" />
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-[#EFF2EB]">
                  {typedText}
                  {typedText.length < activeAnswer.answer.length && (
                    <span className="ml-1 inline-block h-3.5 w-1.5 rounded-sm bg-[#D2FF00] align-middle animate-pulse" />
                  )}
                </p>
              )}
            </div>

            {/* Direct Action Links */}
            {activeAnswer.links.length > 0 && (
              <div className="mt-3.5 flex flex-wrap gap-2">
                {activeAnswer.links.map((link) =>
                  link.action === "copy-email" ? (
                    <button
                      key={link.label}
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2FF00]/45 bg-[#D2FF00]/10 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#D2FF00] uppercase transition-colors hover:bg-[#D2FF00] hover:text-[#090A0B]"
                    >
                      {copiedEmail ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>{copiedEmail ? "Email Copied" : link.label}</span>
                    </button>
                  ) : link.sectionId ? (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => handleLinkClick(link)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2FF00]/45 bg-[#D2FF00]/10 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#D2FF00] uppercase transition-colors hover:bg-[#D2FF00] hover:text-[#090A0B]"
                    >
                      <Compass className="h-3 w-3" />
                      <span>{link.label}</span>
                    </button>
                  ) : link.external && link.href ? (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:border-[#D2FF00]/60 hover:text-[#D2FF00]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3 w-3 text-[#D2FF00]" />
                    </a>
                  ) : link.href ? (
                    <TransitionLink
                      key={link.label}
                      href={link.href}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:border-[#D2FF00]/60 hover:text-[#D2FF00]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3 w-3 text-[#D2FF00]" />
                    </TransitionLink>
                  ) : null
                )}
              </div>
            )}

            {/* Contextual Follow-Up Chips */}
            {!activeAnswer.loading && activeAnswer.followUps.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
                <span className="mr-1 font-mono text-[10px] tracking-[0.14em] text-[#80877D] uppercase">
                  Next:
                </span>
                {activeAnswer.followUps.map((nextQ) => (
                  <button
                    key={nextQ}
                    type="button"
                    onClick={() => submitQuery(nextQ)}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-[#C5CBC0] transition-colors hover:border-[#D2FF00]/50 hover:text-[#D2FF00]"
                  >
                    {nextQ}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Compact Persistent Bottom Ask Pill */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuery(query);
          }}
          className="flex items-center gap-2 rounded-full border border-white/18 bg-[#0B0D0C]/92 p-1.5 pl-4 shadow-[0_16px_44px_rgba(0,0,0,0.85)] backdrop-blur-2xl transition-colors focus-within:border-[#D2FF00]/75"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-[#D2FF00]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask anything to jump there (Amex, YC S26, projects, stack, contact)..."
            aria-label="Ask anything to navigate the portfolio"
            className="w-full bg-transparent py-1.5 text-xs text-white placeholder-[#7C8379] focus:outline-none sm:text-sm"
          />
          {activeAnswer && !answerOpen && (
            <button
              type="button"
              onClick={() => setAnswerOpen(true)}
              className="hidden shrink-0 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#D2FF00] uppercase transition-colors hover:border-[#D2FF00] sm:inline-flex"
            >
              SHOW ANSWER
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D2FF00] px-4 py-2 font-mono text-[11px] font-bold tracking-[0.14em] text-[#090A0B] uppercase transition-colors hover:bg-white disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <>
                <span>ASK</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
