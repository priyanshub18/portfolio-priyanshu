"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Send, Sparkles } from "lucide-react";
import { TransitionLink } from "@/components/layout/TransitionLink";

gsap.registerPlugin(ScrollTrigger);

interface AnswerState {
  question: string;
  answer: string;
  links: Array<{ label: string; href: string; external?: boolean }>;
  engine: "gemini" | "instant";
}

const SUGGESTIONS = [
  "What did he build at YC S26?",
  "Tell me about his American Express impact",
  "Does he have RAG & LLM pipeline experience?",
  "What are his GATE rank & academics?",
];

export function AskPriyanshuBar() {
  const sectionRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnswerState | null>(null);
  const [typedAnswer, setTypedAnswer] = useState("");

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ask-reveal",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 84%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  // Crisp fast typewriter stream on answer update
  useEffect(() => {
    if (!result) return;
    let idx = 0;
    const full = result.answer;
    const id = window.setInterval(() => {
      idx += 4;
      setTypedAnswer(full.slice(0, idx));
      if (idx >= full.length) {
        window.clearInterval(id);
      }
    }, 12);
    return () => window.clearInterval(id);
  }, [result]);

  const ask = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setTypedAnswer("");

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          answer: string;
          links: Array<{ label: string; href: string; external?: boolean }>;
          engine: "gemini" | "instant";
        };
        setResult({
          question: trimmed,
          answer: json.answer,
          links: json.links,
          engine: json.engine,
        });
      }
    } finally {
      setLoading(false);
      setQuery("");
    }
  };

  return (
    <section
      id="ask"
      ref={sectionRef}
      className="relative z-10 border-t border-white/12 py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="ask-reveal border border-[#1EE67A]/30 bg-[#0A140F]/92 p-6 backdrop-blur-md md:p-9">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.24em] text-[#1EE67A]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ASK PRIYANSHU // INSTANT RECRUITER BRIEF</span>
              </div>
              <h2 className="mt-2 font-sovereign text-3xl leading-[0.98] font-black tracking-[0.03em] uppercase md:text-5xl">
                <span className="text-forged-steel">ASK ANYTHING ABOUT MY</span>{" "}
                <span className="text-doom-emerald">WORK &amp; IMPACT.</span>
              </h2>
            </div>

            <span className="font-mono text-[11px] tracking-[0.18em] text-[#989E95]">
              GROUNDED 100% IN VERIFIED RESUME DATA
            </span>
          </div>

          {/* Prompt Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(query);
            }}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about YC S26, American Express, RAG pipelines, GATE rank, or tech stack..."
              aria-label="Ask a question about Priyanshu"
              className="flex-1 border border-white/20 bg-[#040706] px-5 py-4 font-mono text-xs text-white placeholder-[#7A8077] focus:border-[#1EE67A] focus:outline-none md:text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-wipe inline-flex items-center justify-center gap-2.5 bg-[#1EE67A] px-7 py-4 font-mono text-xs font-bold tracking-[0.18em] text-[#040706] uppercase disabled:opacity-50"
            >
              <span>{loading ? "THINKING..." : "ASK"}</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Suggested Chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="border border-white/12 bg-[#040706] px-3 py-1.5 font-mono text-[11px] text-[#C5CBC0] transition-colors hover:border-[#1EE67A] hover:text-[#1EE67A]"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Streamed Answer Output */}
          {result && (
            <div className="mt-6 border-l-2 border-[#1EE67A] bg-[#040706]/90 p-5">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#989E95]">
                <span>{`Q: ${result.question}`}</span>
                <span className="text-[#1EE67A]">
                  {result.engine === "gemini" ? "GEMINI AI" : "INSTANT INDEX"}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-white md:text-base">
                {typedAnswer}
                {typedAnswer.length < result.answer.length && (
                  <span className="ml-1 inline-block h-4 w-1.5 bg-[#1EE67A] align-middle animate-pulse" />
                )}
              </p>

              {result.links.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {result.links.map((link) =>
                    link.external ? (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 border border-[#1EE67A]/50 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#1EE67A] transition-colors hover:bg-[#1EE67A] hover:text-[#040706]"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <TransitionLink
                        key={link.label}
                        href={link.href}
                        className="inline-flex items-center gap-1.5 border border-[#1EE67A]/50 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#1EE67A] transition-colors hover:bg-[#1EE67A] hover:text-[#040706]"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </TransitionLink>
                    )
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
