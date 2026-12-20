"use client";

import React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const ContinuousWorldCanvas = dynamic(
  () =>
    import("@/components/three/ContinuousWorldCanvas").then((m) => m.ContinuousWorldCanvas),
  { ssr: false }
);

export function GlobalThreeStage() {
  const pathname = usePathname();
  if (pathname !== "/") return null;
  return <ContinuousWorldCanvas />;
}
