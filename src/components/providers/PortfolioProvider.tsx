"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

interface PortfolioContextValue {
  cmdOpen: boolean;
  setCmdOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toast: string | null;
  showToast: (message: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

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

  return (
    <PortfolioContext.Provider
      value={{
        cmdOpen,
        setCmdOpen,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-6 bottom-6 z-[90] flex items-center gap-2.5 border border-[#00F5FF]/50 bg-[#0E1019]/95 px-4 py-2.5 font-mono text-xs font-medium tracking-wider text-white shadow-2xl backdrop-blur-md"
        >
          <span className="h-2 w-2 rounded-full bg-gradient-to-r from-[#00F5FF] to-[#FF1E8A] animate-beacon" />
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
