"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import type Lenis from "lenis";
import SiteNavigation from "@/components/navigation/SiteNavigation";
import InitialLoader from "@/components/navigation/InitialLoader";
import SplashCursor from "@/components/SplashCursor";
import SmoothScroll from "@/components/motion/SmoothScroll";
import { ScrollTrigger } from "@/lib/motion/gsap";

type PageTransitionContextValue = {
  navigate: (href: string) => void;
};

const PageTransitionContext = createContext<PageTransitionContextValue | null>(null);

export function usePageTransition() {
  const value = useContext(PageTransitionContext);
  if (!value) throw new Error("usePageTransition must be used inside PageTransition.");
  return value;
}

export default function PageTransition({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const lenisRef = useRef<Lenis | null>(null);
  const previousPathRef = useRef(pathname);
  const [curtainPhase, setCurtainPhase] = useState<"idle" | "in" | "out">("idle");
  const [enableSplash, setEnableSplash] = useState(false);
  const navTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  // Mount WebGL2 fluid cursor only on fine-pointer desktop screens and only after initial loader reveals
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1025px) and (prefers-reduced-motion: no-preference)");
    const sync = () => {
      const loaderReady =
        document.documentElement.dataset.loaderState === "revealing" ||
        document.documentElement.dataset.loaderState === "done";
      setEnableSplash(mq.matches && loaderReady);
    };
    const raf = requestAnimationFrame(sync);
    const onReveal = () => setEnableSplash(mq.matches);
    window.addEventListener("portfolio:loader-reveal", onReveal);
    mq.addEventListener("change", sync);
    const guard = window.setTimeout(() => setEnableSplash(mq.matches), 2000);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("portfolio:loader-reveal", onReveal);
      mq.removeEventListener("change", sync);
      window.clearTimeout(guard);
    };
  }, []);

  const clearTimers = useCallback(() => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const navigate = useCallback(
    (href: string) => {
      const normalize = (p: string) => p.replace(/\/+$/, "") || "/";
      const targetPath = normalize(href.split("#")[0] || "/");
      const currentPath = normalize(pathname);
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion || targetPath === currentPath) {
        router.push(href);
        return;
      }

      clearTimers();
      setCurtainPhase("in");
      navTimerRef.current = window.setTimeout(() => {
        router.push(href, { scroll: !href.includes("#") });
      }, 170);
      // Failsafe so the curtain always clears even if navigation is interrupted.
      exitTimerRef.current = window.setTimeout(() => {
        setCurtainPhase("out");
        exitTimerRef.current = window.setTimeout(() => setCurtainPhase("idle"), 240);
      }, 720);
    },
    [clearTimers, pathname, router],
  );

  useEffect(() => {
    if (previousPathRef.current !== pathname) {
      previousPathRef.current = pathname;
      clearTimers();
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        setCurtainPhase((current) => (current === "idle" ? "idle" : "out"));
      });
      exitTimerRef.current = window.setTimeout(() => {
        const hash = window.location.hash.slice(1);
        const target = hash ? document.getElementById(hash) : null;
        if (target) {
          const lenis = lenisRef.current;
          if (lenis) {
            lenis.resize();
            lenis.scrollTo(target, { immediate: true, force: true });
          } else {
            target.scrollIntoView({ behavior: "instant", block: "start" });
          }
          if (hash === "personal-dossier") {
            window.dispatchEvent(new CustomEvent("portfolio:open-dossier"));
          }
        }
        setCurtainPhase("idle");
      }, 240);
    }

    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!targets.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((node) => node.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );

    targets.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [clearTimers, pathname]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  return (
    <PageTransitionContext.Provider value={{ navigate }}>
      <SmoothScroll lenisRef={lenisRef}>
        <InitialLoader />
        <SiteNavigation />
        {enableSplash && (
          <SplashCursor
            colors={["#9B1424", "#C9A464", "#540912", "#D4B072"]}
            rainbow={false}
            colorSpeed={0.85}
            size={0.4}
            intensity={0.74}
            force={0.72}
            swirl={3.5}
            trail={0.45}
            momentum={0.82}
            shading={0.8}
            glow={0}
            quality="low"
            clickSplash
            intro={false}
            theme="dark"
            zIndex={25}
            excludeSelector=".living-head"
          />
        )}
        <div className="route-content">{children}</div>
        {curtainPhase !== "idle" && (
          <div
            className={`e33-transition-curtain e33-transition-curtain--${curtainPhase}`}
            aria-hidden="true"
          >
            <div className="e33-transition-rule">
              <span className="e33-transition-line" />
              <svg className="e33-transition-star" viewBox="0 0 18 18">
                <path d="M9 1 L10.2 7.8 L17 9 L10.2 10.2 L9 17 L7.8 10.2 L1 9 L7.8 7.8 Z" fill="#EFECE4" />
              </svg>
            </div>
          </div>
        )}
      </SmoothScroll>
    </PageTransitionContext.Provider>
  );
}
