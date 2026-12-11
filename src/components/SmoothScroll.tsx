"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import { gsap, ScrollTrigger, usePrefersReducedMotion } from "@/lib/motion";

/**
 * Lenis drives the scroll, GSAP's ticker drives Lenis, and ScrollTrigger reads
 * the same position, so pinned and scrubbed scenes never drift from the page.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const lenis = lenisRef.current?.lenis;
    const onScroll = () => ScrollTrigger.update();
    lenis?.on("scroll", onScroll);

    // Tabs, role switches and late fonts change the page height. Every trigger
    // below the change needs its positions measured again.
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastHeight = document.body.scrollHeight;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastHeight) < 2) return;
      lastHeight = h;
      clearTimeout(timer);
      timer = setTimeout(() => {
        lenis?.resize();
        ScrollTrigger.refresh();
      }, 220);
    });
    ro.observe(document.body);

    return () => {
      gsap.ticker.remove(update);
      lenis?.off("scroll", onScroll);
      ro.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: reduced ? 1 : 0.11,
        smoothWheel: !reduced,
        anchors: { offset: -72 },
      }}
    >
      {children}
    </ReactLenis>
  );
}
