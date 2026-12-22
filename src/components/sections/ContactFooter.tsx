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
  const auraRef = useRef<HTMLDivElement>(null);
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
      // Masked editorial line curtain rise (bookends the Hero typography!)
      gsap.fromTo(
        ".footer-mask-line",
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.1,
          ease: "expo.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".footer-reveal",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            once: true,
          },
        }
      );

      // Social rows slide cleanly from right with stagger
      gsap.fromTo(
        ".social-row-anim",
        { x: 36, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.08,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".social-list-wrap",
            start: "top 86%",
            once: true,
          },
        }
      );

      // Ambient bottom glow rises gently in parallax
      if (auraRef.current) {
        gsap.fromTo(
          auraRef.current,
          { y: 80, opacity: 0.3 },
          {
            y: -20,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 0.6,
            },
          }
        );
      }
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
      className="relative z-10 overflow-hidden border-t border-white/15 bg-[#0B0F0A]/75 pt-24 pb-28 backdrop-blur-[2px]"
    >
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 left-1/2 h-80 w-[760px] -translate-x-1/2 rounded-full bg-[#D2FF00]/18 blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="footer-reveal font-mono text-xs font-semibold tracking-[0.26em] text-[#D2FF00]">
              06 // GET IN TOUCH
            </p>
            <h2 className="mt-4 font-display text-[clamp(3.2rem,7.5vw,6.4rem)] leading-[0.86] font-extrabold tracking-[-0.02em] text-white uppercase">
              <span className="block overflow-hidden py-0.5">
                <span className="footer-mask-line block">LET&apos;S BUILD</span>
              </span>
              <span className="block overflow-hidden py-0.5">
                <span className="footer-mask-line block">
                  <span className="font-editorial font-normal text-[#D2FF00] lowercase">
                    high-impact
                  </span>{" "}
                  SYSTEMS.
                </span>
              </span>
            </h2>

            <div className="footer-reveal mt-9 flex flex-wrap items-center gap-4">
              <MagneticWrap>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="COPY"
                  className="btn-wipe inline-flex items-center gap-3 bg-[#D2FF00] px-7 py-4 font-mono text-xs font-bold tracking-[0.14em] text-[#090A0B]"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? "EMAIL COPIED" : PROFILE.email}</span>
                </button>
              </MagneticWrap>

              <MagneticWrap>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 border border-white/25 bg-[#090A0B]/80 px-7 py-4 font-mono text-xs font-semibold tracking-[0.16em] text-white uppercase backdrop-blur-sm transition-colors hover:border-[#D2FF00] hover:text-[#D2FF00]"
                >
                  <span>SEND EMAIL</span>
                  <ArrowUpRight className="h-4 w-4 text-[#D2FF00]" />
                </a>
              </MagneticWrap>
            </div>
          </div>

          <div className="social-list-wrap flex flex-col justify-end lg:col-span-5">
            <div className="divide-y divide-white/12 border-y border-white/12 bg-[#090A0B]/70 backdrop-blur-md">
              {PROFILE.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="social-row-anim group relative flex items-center justify-between overflow-hidden px-5 py-4 transition-all duration-300 hover:bg-[#D2FF00]/8 hover:pl-7"
                >
                  <span className="absolute top-0 bottom-0 left-0 w-1 origin-top scale-y-0 bg-[#D2FF00] transition-transform duration-300 group-hover:scale-y-100" />
                  <div>
                    <div className="font-display text-2xl font-bold tracking-[0.02em] text-white uppercase transition-colors group-hover:text-[#D2FF00]">
                      {social.label}
                    </div>
                    <div className="font-mono text-xs text-[#C5CBC0]">{social.handle}</div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-[#D2FF00] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 font-mono text-xs tracking-[0.16em] text-[#C5CBC0] sm:flex-row sm:items-center">
          <span>{`${PROFILE.fullName.toUpperCase()} • ${PROFILE.phone}`}</span>
          <div className="flex items-center gap-5">
            <span className="font-semibold text-[#D2FF00]">{timeStr}</span>
            <span>PRESS ⌘K</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
