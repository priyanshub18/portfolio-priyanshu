"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";

interface PageTransitionContextValue {
  navigateWithTransition: (href: string) => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  navigateWithTransition: () => {},
});

export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const waitingPathRef = useRef<string | null>(null);

  const revealCurtain = useCallback(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    const blades = overlay.querySelectorAll(".pt-blade");
    gsap.to(blades, {
      yPercent: -105,
      duration: 0.56,
      stagger: 0.045,
      ease: "expo.inOut",
      onComplete: () => {
        overlay.style.pointerEvents = "none";
        overlay.style.visibility = "hidden";
        busyRef.current = false;
        waitingPathRef.current = null;
      },
    });
  }, []);

  useEffect(() => {
    if (waitingPathRef.current && pathname) {
      const timer = window.setTimeout(() => {
        revealCurtain();
      }, 90);
      return () => window.clearTimeout(timer);
    }
  }, [pathname, revealCurtain]);

  const navigateWithTransition = useCallback(
    (href: string) => {
      // Hash-only or same-page anchor links scroll immediately without wiping
      if (href.startsWith("#")) {
        const target = document.querySelector(href);
        target?.scrollIntoView({ behavior: "smooth" });
        return;
      }

      const [targetPath, hash] = href.split("#");
      if (targetPath === pathname && hash) {
        const target = document.getElementById(hash);
        target?.scrollIntoView({ behavior: "smooth" });
        return;
      }

      if (targetPath === pathname && !hash) return;

      const overlay = overlayRef.current;
      if (!overlay || busyRef.current) {
        router.push(href);
        return;
      }

      busyRef.current = true;
      waitingPathRef.current = targetPath || "/";
      overlay.style.visibility = "visible";
      overlay.style.pointerEvents = "auto";

      const blades = overlay.querySelectorAll(".pt-blade");
      gsap.set(blades, { yPercent: 105 });
      gsap.to(blades, {
        yPercent: 0,
        duration: 0.44,
        stagger: 0.04,
        ease: "expo.inOut",
        onComplete: () => {
          router.push(href);
          // Safety reveal fallback in case route didn't change
          window.setTimeout(() => {
            if (busyRef.current) revealCurtain();
          }, 950);
        },
      });
    },
    [pathname, router, revealCurtain]
  );

  return (
    <PageTransitionContext.Provider value={{ navigateWithTransition }}>
      {children}
      {/* 5-Blade Signal Lime Route Transition Curtain */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        style={{ visibility: "hidden", pointerEvents: "none" }}
        className="fixed inset-0 z-[140] grid grid-cols-5 overflow-hidden"
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="pt-blade relative h-full w-full border-r border-[#1EE67A]/12 bg-[#040706] last:border-r-0"
          >
            <div className="absolute top-0 right-0 left-0 h-1 bg-[#1EE67A] shadow-[0_0_16px_#1EE67A]" />
            <div className="absolute right-0 bottom-0 left-0 h-1 bg-[#1EE67A] shadow-[0_0_16px_#1EE67A]" />
          </div>
        ))}
      </div>
    </PageTransitionContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(PageTransitionContext);
}
