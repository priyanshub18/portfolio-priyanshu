"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { MagneticWrap } from "@/components/motion/MotionPrimitives";

gsap.registerPlugin(ScrollTrigger);

export function ContactFooter() {
  const { showToast } = usePortfolio();
  const footerRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [timeStr, setTimeStr] = useState("IST --:--");

  useEffect(() => {
    const updateClock = () => {
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
      setTimeStr(`IST ${formatted}`);
    };
    updateClock();
    const id = window.setInterval(updateClock, 10000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".footer-reveal",
        { y: 40, opacity: 0 },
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
    <footer
      id="contact"
      ref={footerRef}
      className="relative z-10 overflow-hidden border-t border-white/15 bg-[#050B07]/75 pt-24 pb-12 backdrop-blur-[2px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 left-1/2 h-80 w-[760px] -translate-x-1/2 rounded-full bg-[#1EE67A]/16 blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="footer-reveal lg:col-span-7">
            <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#1EE67A]">
              06 // GET IN TOUCH
            </p>
            <h2 className="mt-4 font-sovereign text-[clamp(2.5rem,5.8vw,5.2rem)] leading-[0.94] font-black tracking-[0.03em] uppercase">
              <span className="text-forged-steel">LET&apos;S FORGE</span>{" "}
              <span className="text-doom-emerald">HIGH-IMPACT</span>{" "}
              <span className="text-forged-steel">SYSTEMS.</span>
            </h2>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <MagneticWrap>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="COPY"
                  className="btn-wipe inline-flex items-center gap-3 bg-[#1EE67A] px-7 py-4 font-mono text-xs font-bold tracking-[0.14em] text-[#040706]"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? "EMAIL COPIED" : PROFILE.email}</span>
                </button>
              </MagneticWrap>

              <MagneticWrap>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 border border-white/25 bg-[#040706]/80 px-7 py-4 font-mono text-xs font-semibold tracking-[0.16em] text-white uppercase backdrop-blur-sm transition-colors hover:border-[#1EE67A] hover:text-[#1EE67A]"
                >
                  <span>SEND EMAIL</span>
                  <ArrowUpRight className="h-4 w-4 text-[#1EE67A]" />
                </a>
              </MagneticWrap>
            </div>
          </div>

          <div className="footer-reveal flex flex-col justify-end lg:col-span-5">
            <div className="divide-y divide-white/12 border-y border-white/12 bg-[#040706]/70 backdrop-blur-md">
              {PROFILE.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between px-5 py-4 transition-colors hover:bg-[#1EE67A]/8"
                >
                  <div>
                    <div className="font-display text-2xl font-bold tracking-[0.02em] text-white uppercase group-hover:text-[#1EE67A]">
                      {social.label}
                    </div>
                    <div className="font-mono text-xs text-[#C5CBC0]">{social.handle}</div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-[#1EE67A] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 font-mono text-xs tracking-[0.16em] text-[#C5CBC0] sm:flex-row sm:items-center">
          <span>{`${PROFILE.fullName.toUpperCase()} • ${PROFILE.phone}`}</span>
          <div className="flex items-center gap-5">
            <span className="font-semibold text-[#1EE67A]">{timeStr}</span>
            <span>PRESS ⌘K</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
