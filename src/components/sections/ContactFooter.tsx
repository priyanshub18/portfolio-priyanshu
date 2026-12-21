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
      className="relative z-10 overflow-hidden border-t border-white/15 bg-[#080912]/78 pt-24 pb-12 backdrop-blur-[2px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 left-1/3 h-80 w-[520px] -translate-x-1/2 rounded-full bg-[#00F5FF]/14 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 left-2/3 h-80 w-[520px] -translate-x-1/2 rounded-full bg-[#FF1E8A]/14 blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="footer-reveal lg:col-span-7">
            <p className="font-mono text-xs font-semibold tracking-[0.26em] text-[#FF1E8A]">
              06 // GET IN TOUCH
            </p>
            <h2 className="mt-4 font-display text-[clamp(3.2rem,7.5vw,6.4rem)] leading-[0.86] font-extrabold tracking-[-0.02em] text-white uppercase">
              LET&apos;S BUILD{" "}
              <span className="font-editorial text-aurora font-normal lowercase">
                high-impact
              </span>{" "}
              SYSTEMS.
            </h2>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <MagneticWrap>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="COPY"
                  className="btn-wipe btn-aurora inline-flex items-center gap-3 px-7 py-4 font-mono text-xs font-bold tracking-[0.14em]"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? "EMAIL COPIED" : PROFILE.email}</span>
                </button>
              </MagneticWrap>

              <MagneticWrap>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 border border-white/25 bg-[#07080D]/80 px-7 py-4 font-mono text-xs font-semibold tracking-[0.16em] text-white uppercase backdrop-blur-sm transition-colors hover:border-[#00F5FF] hover:text-[#00F5FF]"
                >
                  <span>SEND EMAIL</span>
                  <ArrowUpRight className="h-4 w-4 text-[#00F5FF]" />
                </a>
              </MagneticWrap>
            </div>
          </div>

          <div className="footer-reveal flex flex-col justify-end lg:col-span-5">
            <div className="divide-y divide-white/12 border-y border-white/12 bg-[#07080D]/75 backdrop-blur-md">
              {PROFILE.socials.map((social, idx) => {
                const socialAccent = ["#00F5FF", "#A855F7", "#FF9E00", "#FF1E8A"][idx % 4];
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between px-5 py-4 transition-colors hover:bg-white/[0.04]"
                  >
                    <div>
                      <div className="font-display text-2xl font-bold tracking-[0.02em] text-white uppercase transition-colors group-hover:text-[#00F5FF]">
                        {social.label}
                      </div>
                      <div className="font-mono text-xs text-[#C8CEE0]">{social.handle}</div>
                    </div>
                    <ArrowUpRight
                      className="h-5 w-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                      style={{ color: socialAccent }}
                    />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 font-mono text-xs tracking-[0.16em] text-[#C8CEE0] sm:flex-row sm:items-center">
          <span>{`${PROFILE.fullName.toUpperCase()} • ${PROFILE.phone}`}</span>
          <div className="flex items-center gap-5">
            <span className="text-aurora font-semibold">{timeStr}</span>
            <span>PRESS ⌘K</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
