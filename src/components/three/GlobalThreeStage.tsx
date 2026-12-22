"use client";

import React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

const ContinuousWorldCanvas = dynamic(
  () =>
    import("@/components/three/ContinuousWorldCanvas").then((m) => m.ContinuousWorldCanvas),
  { ssr: false }
);

export function GlobalThreeStage() {
  const pathname = usePathname();
  const { viewMode } = usePortfolio();
  if (pathname !== "/" || viewMode === "professional") return null;
  return <ContinuousWorldCanvas />;
}
