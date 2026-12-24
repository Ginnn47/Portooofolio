"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";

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
            { y: 24, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.72,
              ease: "power3.out",
              scrollTrigger: { trigger: title, start: "top 90%", once: true },
            },
          );
        }

        // Smooth scrubbed 3D depth plane for the 3D Skill Tree stage
        const planes = gsap.utils.toArray<HTMLElement>("[data-parallax-3d]", page);
        planes.forEach((plane) => {
          gsap.fromTo(
            plane,
            {
              y: 34,
              rotateX: 3.5,
              scale: 0.975,
              transformPerspective: 1400,
              transformOrigin: "50% 0%",
            },
            {
              y: 0,
              rotateX: 0,
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: plane,
                start: "top 96%",
                end: "top 38%",
                scrub: 0.72,
              },
            },
          );
        });

        // Clean GPU-only reveal for Contact header and colophon (zero blur thrash, zero 500ms lag)
        const contactReveals = gsap.utils.toArray<HTMLElement>("[data-contact-reveal]", page);
        contactReveals.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 20, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.62,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 92%", once: true },
            },
          );
        });

        const contactItems = gsap.utils.toArray<HTMLElement>("[data-contact-list] > li", page);
        if (contactItems.length) {
          gsap.fromTo(
            contactItems,
            { y: 18, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.52,
              stagger: 0.055,
              ease: "power3.out",
              scrollTrigger: {
                trigger: page.querySelector("[data-contact-list]"),
                start: "top 90%",
                once: true,
              },
            },
          );
        }
      });

      return () => media.revert();
    }, page);

    const onDossierToggle = () => {
      window.requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    window.addEventListener("portfolio:dossier-toggle", onDossierToggle);

    return () => {
      window.removeEventListener("portfolio:dossier-toggle", onDossierToggle);
      context.revert();
    };
  }, [disabled]);

  return (
    <div ref={pageRef} className="profile-parallax-root">
      {children}
    </div>
  );
}
