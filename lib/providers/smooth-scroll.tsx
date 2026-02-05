"use client";

import { useRef, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import type { LenisRef } from "lenis/react";
import { cancelFrame, frame } from "motion/react";

const DISABLED_PATHS = ["/playground", "/u/"];

export const scrollState = {
  progress: 0,
  scroll: 0,
  velocity: 0,
  direction: 0,
};

function ScrollStateUpdater() {
  useLenis((lenis) => {
    scrollState.progress = lenis.progress;
    scrollState.scroll = lenis.scroll;
    scrollState.velocity = lenis.velocity;
    scrollState.direction = lenis.direction;
  });
  return null;
}

interface SmoothScrollProviderProps {
  children: ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const pathname = usePathname();
  const lenisRef = useRef<LenisRef>(null);
  const isDisabled = DISABLED_PATHS.some((path) => pathname?.startsWith(path));

  useEffect(() => {
    if (isDisabled) return;

    function update(data: { timestamp: number }) {
      lenisRef.current?.lenis?.raf(data.timestamp);
    }

    frame.update(update, true);

    return () => cancelFrame(update);
  }, [isDisabled]);

  if (isDisabled) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.1,
        duration: 1.2,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
      }}
    >
      <ScrollStateUpdater />
      {children}
    </ReactLenis>
  );
}
