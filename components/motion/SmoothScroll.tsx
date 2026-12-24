"use client";

import { useEffect, type ReactNode, type RefObject } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";

export default function SmoothScroll({ children, lenisRef }: Readonly<{ children: ReactNode; lenisRef: RefObject<Lenis | null> }>) {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touchInput = window.matchMedia("(pointer: coarse)").matches;

    if (reducedMotion || touchInput) return;

    const lenis = new Lenis({
      anchors: { offset: -58 },
      autoRaf: false,
      duration: 1.05,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
    });
    lenisRef.current = lenis;

    const handleScrollTarget = (event: Event) => {
      const target = (event as CustomEvent<string>).detail;
      if (target) lenis.scrollTo(target, { offset: -58, duration: 1.1 });
    };
    const handleResize = () => lenis.resize();
    window.addEventListener("portfolio:scroll-to", handleScrollTarget);
    window.addEventListener("portfolio:dossier-toggle", handleResize);

    const updateScrollTrigger = () => ScrollTrigger.update();
    const updateLenis = (time: number) => lenis.raf(time * 1000);

    lenis.on("scroll", updateScrollTrigger);
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("portfolio:scroll-to", handleScrollTarget);
      window.removeEventListener("portfolio:dossier-toggle", handleResize);
      gsap.ticker.remove(updateLenis);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [lenisRef]);

  return children;
}
