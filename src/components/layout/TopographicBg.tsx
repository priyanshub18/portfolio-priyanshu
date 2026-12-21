"use client";

import React from "react";

export function TopographicBg({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.22] ${className}`}
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="topo-fade" cx="55%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#00F5FF" stopOpacity="0.42" />
            <stop offset="40%" stopColor="#8B5CF6" stopOpacity="0.26" />
            <stop offset="72%" stopColor="#FF1E8A" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#07080D" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g stroke="url(#topo-fade)" strokeWidth="1">
          <path d="M-80 180 C 180 90, 340 280, 620 190 C 900 100, 1120 260, 1520 140" />
          <path d="M-80 250 C 210 150, 370 330, 660 245 C 940 160, 1140 315, 1520 210" />
          <path d="M-80 330 C 230 230, 410 390, 710 310 C 990 235, 1170 390, 1520 295" />
          <path d="M-80 420 C 250 320, 450 470, 750 385 C 1040 300, 1210 470, 1520 385" />
          <path d="M-80 520 C 260 440, 490 560, 800 475 C 1080 395, 1250 560, 1520 480" />
          <path d="M-80 630 C 290 560, 520 670, 840 580 C 1110 505, 1290 660, 1520 590" />
          <path d="M-80 745 C 310 690, 550 780, 890 695 C 1150 630, 1320 770, 1520 710" />

          {/* Concentric elevation island contours (right quadrant) */}
          <ellipse cx="1040" cy="360" rx="290" ry="165" transform="rotate(-14 1040 360)" />
          <ellipse cx="1040" cy="360" rx="225" ry="122" transform="rotate(-14 1040 360)" />
          <ellipse cx="1040" cy="360" rx="160" ry="84" transform="rotate(-14 1040 360)" />
          <ellipse cx="1040" cy="360" rx="95" ry="48" transform="rotate(-14 1040 360)" />

          {/* Secondary topographic island (bottom-left) */}
          <ellipse cx="260" cy="690" rx="230" ry="118" transform="rotate(11 260 690)" />
          <ellipse cx="260" cy="690" rx="165" ry="80" transform="rotate(11 260 690)" />
          <ellipse cx="260" cy="690" rx="102" ry="46" transform="rotate(11 260 690)" />
        </g>
      </svg>
    </div>
  );
}
