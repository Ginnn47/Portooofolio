"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/motion/gsap";

export default function ProfileMotion({ children, disabled = false }: Readonly<{ children: ReactNode; disabled?: boolean }>) {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page || disabled) return;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const title = page.querySelector<HTMLElement>("[data-profile-title]");
        if (title) {
          gsap.fromTo(
            title,
            { y: 24, autoAlpha: 0, clipPath: "inset(0 0 100% 0)", letterSpacing: "0.06em" },
            {
              y: 0,
              autoAlpha: 1,
              clipPath: "inset(0 0 0% 0)",
              letterSpacing: "-0.07em",
              duration: 0.75,
              ease: "power2.out",
              scrollTrigger: { trigger: page, start: "top top", once: true },
            },
          );
        }

        const sections = gsap.utils.toArray<HTMLElement>("[data-profile-section]", page);
        sections.forEach((section, index) => {
          const direction = index % 2 === 0 ? 1 : -1;
          gsap.fromTo(
            section,
            { y: 24, x: direction * 8, autoAlpha: 0.55, clipPath: "inset(0 0 8% 0)" },
            {
              y: 0,
              x: 0,
              autoAlpha: 1,
              clipPath: "inset(0 0 0% 0)",
              duration: 0.72,
              ease: "power2.out",
              scrollTrigger: { trigger: section, start: "top 86%", once: true },
            },
          );
        });
      });

      return () => media.revert();
    }, page);

    return () => context.revert();
  }, [disabled]);

  return <div ref={pageRef}>{children}</div>;
}
