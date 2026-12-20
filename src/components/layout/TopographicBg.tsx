"use client";

import React from "react";

export function TopographicBg({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${className}`}
    >
      {/* Atmospheric Latverian Emerald Nebula Glow */}
      <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-[#1EE67A]/[0.06] blur-[150px]" />
      <div className="absolute right-0 bottom-0 h-[460px] w-[460px] rounded-full bg-[#148549]/[0.08] blur-[160px]" />

      {/* Subtle Arcane Runic Meridians & Geometric Circles */}
      <svg
        className="h-full w-full opacity-[0.24]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="doom-meridian" cx="62%" cy="44%" r="60%">
            <stop offset="0%" stopColor="#1EE67A" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#C49347" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#040706" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g stroke="url(#doom-meridian)" strokeWidth="1">
          {/* Concentric Sovereign Arcane Rings */}
          <circle cx="1030" cy="410" r="360" />
          <circle cx="1030" cy="410" r="290" strokeDasharray="8 10" />
          <circle cx="1030" cy="410" r="215" />
          <circle cx="1030" cy="410" r="135" strokeDasharray="4 8" />

          {/* Diagonal Forged Armor Meridian Lines */}
          <line x1="0" y1="780" x2="1440" y2="120" />
          <line x1="0" y1="860" x2="1440" y2="200" />
          <line x1="220" y1="0" x2="1260" y2="900" />

          {/* Secondary Lower-Left Arcane Emblem */}
          <circle cx="240" cy="700" r="220" strokeDasharray="6 12" />
          <circle cx="240" cy="700" r="145" />
        </g>
      </svg>
    </div>
  );
}
