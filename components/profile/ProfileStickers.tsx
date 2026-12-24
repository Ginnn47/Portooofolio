"use client";

import Image from "next/image";
import { withBasePath } from "@/lib/utils";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type MarginSticker = {
  number: number;
  side: "left" | "right";
  top: number;
  inset: number;
  tilt: number;
};

const STRIP_ORDER = [1, 2, 3, 4, 5, 11, 6, 7, 8, 9, 10];

// Distributed across Projects, full Personal Dossier + Skill Tree, and Contact margins with generous vertical breathing room.
const INDEX_RAIN: MarginSticker[] = [
  { number: 4, side: "left", top: 0.08, inset: 0.14, tilt: -9 },
  { number: 8, side: "right", top: 0.46, inset: 0.16, tilt: 11 },
  { number: 1, side: "left", top: 0.84, inset: 0.16, tilt: 6 },
];

const PROFILE_RAIN: MarginSticker[] = [
  { number: 10, side: "right", top: 0.06, inset: 0.14, tilt: -8 },
  { number: 6, side: "left", top: 0.24, inset: 0.15, tilt: -5 },
  { number: 3, side: "right", top: 0.44, inset: 0.16, tilt: 8 },
  { number: 9, side: "left", top: 0.67, inset: 0.14, tilt: 9 },
  { number: 2, side: "right", top: 0.88, inset: 0.15, tilt: -6 },
];

const CONTACT_RAIN: MarginSticker[] = [
  { number: 5, side: "left", top: 0.16, inset: 0.16, tilt: -8 },
  { number: 7, side: "right", top: 0.72, inset: 0.14, tilt: 7 },
];

export function HomeStickerArea({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = root.current;
    if (!area) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const strip = area.querySelector<HTMLElement>(".profile-stickers--strip");
    const portrait = area.querySelector<HTMLElement>(".profile-sticker--portrait");
    const marginStickers = Array.from(
      area.querySelectorAll<HTMLElement>(".profile-stickers--margin .profile-sticker"),
    );
    const animations = new Set<Animation>();

    function play(target: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
      const animation = target.animate(keyframes, options);
      animations.add(animation);
      void animation.finished.then(
        () => animations.delete(animation),
        () => animations.delete(animation),
      );
      return animation;
    }

    function drop(sticker: HTMLElement, mode: "margin" | "strip" | "portrait", index = 0) {
      if (sticker.classList.contains("is-visible")) return;
      const image = sticker.querySelector("img");
      sticker.classList.add("is-visible");
      if (reduced.matches || !image) return;

      if (mode === "margin") {
        // Gentle local drop along the vertical screen axis so every sticker settles smoothly without heavy travel
        const distance = 150;
        const tilt = (parseFloat(sticker.style.getPropertyValue("--sticker-tilt")) || 0) * Math.PI / 180;
        const x = -distance * Math.sin(tilt);
        const y = -distance * Math.cos(tilt);
        play(
          image,
          [
            { transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(0.92)`, opacity: 0 },
            { opacity: 1, offset: 0.35 },
            { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
          ],
          { duration: 640, delay: index * 70, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
        );
        return;
      }

      play(
        image,
        mode === "strip"
          ? [
              { transform: "translateY(-115%)", opacity: 0 },
              { opacity: 1, offset: 0.4 },
              { transform: "translateY(0)", opacity: 1 },
            ]
          : [
              { transform: "translateY(-88px)", opacity: 0 },
              { transform: "translateY(4px)", opacity: 1, offset: 0.84 },
              { transform: "translateY(0)", opacity: 1 },
            ],
        {
          duration: mode === "strip" ? 760 : 620,
          delay: mode === "strip" ? index * 44 : 0,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "backwards",
        },
      );
    }

    // Reveal every margin sticker independently on scroll entry and keep it visible (no 3-sticker cap)
    const marginObserver = new IntersectionObserver(
      (entries) => {
        let batchIdx = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          marginObserver.unobserve(el);
          drop(el, "margin", batchIdx++);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    marginStickers.forEach((sticker) => marginObserver.observe(sticker));

    const stripObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (strip && entry.target === strip) {
            stripObserver.unobserve(strip);
            strip.querySelectorAll<HTMLElement>(".profile-sticker").forEach((sticker, index) => drop(sticker, "strip", index));
          } else if (portrait && entry.target === portrait) {
            stripObserver.unobserve(portrait);
            drop(portrait, "portrait", 0);
          }
        });
      },
      { threshold: 0.25 },
    );

    if (strip) stripObserver.observe(strip);
    if (portrait) stripObserver.observe(portrait);

    return () => {
      marginObserver.disconnect();
      stripObserver.disconnect();
      for (const animation of animations) animation.cancel();
      area.querySelectorAll(".profile-sticker.is-visible").forEach((sticker) => sticker.classList.remove("is-visible"));
    };
  }, []);

  return <div className="home-sticker-area" ref={root}>{children}</div>;
}

export default function ProfileStickers({ placement }: { placement: "index" | "profile" | "contact" | "strip" }) {
  if (placement === "strip") {
    return (
      <div className="profile-stickers profile-stickers--strip" aria-hidden="true">
        {STRIP_ORDER.map((number) => (
          <div key={number} className="profile-sticker">
            <Image src={withBasePath(`/images/profile/stickers/${number}.webp`)} alt="" fill unoptimized loading="lazy" decoding="async" draggable={false} />
          </div>
        ))}
      </div>
    );
  }

  const stickers = placement === "index" ? INDEX_RAIN : placement === "profile" ? PROFILE_RAIN : CONTACT_RAIN;

  return (
    <div className="profile-stickers profile-stickers--margin" aria-hidden="true">
      {stickers.map(({ number, side, top, inset, tilt }) => (
        <div
          key={number}
          className={`profile-sticker${side === "right" ? " profile-sticker--right" : ""}`}
          style={{ "--sticker-top": top, "--sticker-inset": inset, "--sticker-tilt": `${tilt}deg` } as CSSProperties}
        >
          <Image src={withBasePath(`/images/profile/stickers/${number}.webp`)} alt="" fill unoptimized loading="lazy" decoding="async" draggable={false} />
        </div>
      ))}
    </div>
  );
}

export function ContactStickerPortrait() {
  return (
    <div className="profile-sticker profile-sticker--portrait" aria-hidden="true">
      <Image src={withBasePath("/images/profile/stickers/11.webp")} alt="" fill unoptimized loading="lazy" decoding="async" draggable={false} />
    </div>
  );
}
