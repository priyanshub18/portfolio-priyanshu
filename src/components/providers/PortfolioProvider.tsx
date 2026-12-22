"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";

export type ThemeMode = "dark" | "light";
export type ViewMode = "interactive" | "professional";

interface PortfolioContextValue {
  cmdOpen: boolean;
  setCmdOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toast: string | null;
  showToast: (message: string) => void;
  theme: ThemeMode;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  toggleViewMode: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

const THEME_STORAGE_KEY = "portfolio-theme";
const VIEW_MODE_STORAGE_KEY = "portfolio-view-mode";

function spawnRippleFrontier(x: number, y: number, radius: number, nextTheme: ThemeMode) {
  if (typeof document === "undefined") return;
  const ring = document.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  ring.style.position = "fixed";
  ring.style.left = `${x}px`;
  ring.style.top = `${y}px`;
  ring.style.width = "0px";
  ring.style.height = "0px";
  ring.style.borderRadius = "9999px";
  ring.style.pointerEvents = "none";
  ring.style.zIndex = "10000";
  ring.style.transform = "translate(-50%, -50%)";
  ring.style.border =
    nextTheme === "light"
      ? "2px solid rgba(110, 152, 0, 0.75)"
      : "2px solid rgba(210, 255, 0, 0.85)";
  ring.style.boxShadow =
    nextTheme === "light"
      ? "0 0 28px 4px rgba(110, 152, 0, 0.35)"
      : "0 0 36px 6px rgba(210, 255, 0, 0.45)";
  document.body.appendChild(ring);

  const diameter = radius * 2;
  const anim = ring.animate(
    [
      { width: "0px", height: "0px", opacity: 0.95 },
      { width: `${diameter}px`, height: `${diameter}px`, opacity: 0 },
    ],
    {
      duration: 720,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    }
  );
  anim.onfinish = () => ring.remove();
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [viewMode, setViewModeState] = useState<ViewMode>("interactive");

  // Sync initial theme and viewMode from DOM / localStorage
  useEffect(() => {
    const attr = document.documentElement.getAttribute("data-theme");
    let savedMode: ViewMode | null = null;
    try {
      const raw = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      if (raw === "professional" || raw === "interactive") {
        savedMode = raw;
      }
    } catch {}

    const raf = requestAnimationFrame(() => {
      if (attr === "light" || attr === "dark") setTheme(attr);
      if (savedMode) {
        document.documentElement.setAttribute("data-view", savedMode);
        setViewModeState(savedMode);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const setViewMode = useCallback((mode: ViewMode) => {
    document.documentElement.setAttribute("data-view", mode);
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {}
    setViewModeState(mode);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const toggleViewMode = useCallback(() => {
    setViewMode(viewMode === "interactive" ? "professional" : "interactive");
  }, [viewMode, setViewMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2400);
  }, []);

  const applyThemeDom = useCallback((next: ThemeMode) => {
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.style.colorScheme = next;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}
    setTheme(next);
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: ThemeMode = theme === "dark" ? "light" : "dark";
      const x = origin?.x ?? window.innerWidth - 110;
      const y = origin?.y ?? 32;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!reduced && typeof docWithVT.startViewTransition === "function") {
        const transition = docWithVT.startViewTransition(() => {
          flushSync(() => {
            applyThemeDom(next);
          });
        });

        spawnRippleFrontier(x, y, endRadius, next);

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 680,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          })
          .catch(() => {});
        return;
      }

      // Clean circular ripple fallback for browsers without View Transitions API
      if (!reduced) {
        spawnRippleFrontier(x, y, endRadius, next);
      }
      applyThemeDom(next);
    },
    [theme, applyThemeDom]
  );

  return (
    <PortfolioContext.Provider
      value={{
        cmdOpen,
        setCmdOpen,
        toast,
        showToast,
        theme,
        toggleTheme,
        viewMode,
        setViewMode,
        toggleViewMode,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-6 bottom-6 z-[90] flex items-center gap-2.5 border border-[#D2FF00]/50 bg-[#111315]/95 px-4 py-2.5 font-mono text-xs font-medium tracking-wider text-white shadow-2xl backdrop-blur-md"
        >
          <span className="h-2 w-2 rounded-full bg-[#D2FF00] animate-beacon" />
          <span>{toast}</span>
        </div>
      )}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within PortfolioProvider");
  }
  return ctx;
}
