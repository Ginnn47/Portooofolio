"use client";

import Image from "next/image";
import { withBasePath } from "@/lib/utils";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

const STRIP_ORDER = [1, 2, 3, 4, 5, 11, 6, 7, 8, 9, 10];
const INDEX_RAIN = [
  { number: 4, top: 0.04, inset: 0.02, tilt: -9 },
  { number: 8, top: 0.13, inset: 0.10, tilt: 11 },
  { number: 1, top: 0.30, inset: 0.13, tilt: 6 },
  { number: 10, top: 0.38, inset: 0.02, tilt: -8 },
  { number: 6, top: 0.54, inset: 0.05, tilt: -4 },
  { number: 3, top: 0.63, inset: 0.12, tilt: 8 },
  { number: 9, top: 0.88, inset: 0.09, tilt: 10 },
  { number: 2, top: 0.99, inset: 0.04, tilt: -6 },
];
const CONTACT_RAIN = [
  { number: 5, top: 0.15, inset: 0.15, tilt: -8 },
  { number: 7, top: 0.70, inset: 0.06, tilt: 7 },
];
const STICKERS_PER_PACK = 3;
const CONTACT_PACK = Math.ceil(INDEX_RAIN.length / STICKERS_PER_PACK);

export function HomeStickerArea({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = root.current;
    if (!area) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const strip = area.querySelector(".profile-stickers--strip");
    const portrait = area.querySelector<HTMLElement>(".profile-sticker--portrait");
    const packs = Array.from({ length: CONTACT_PACK + 1 }, (_, index) => Array.from(
      area.querySelectorAll<HTMLElement>(`[data-sticker-pack="${index}"]`),
    ));
    const animations = new Set<Animation>();
    let currentPack = -1;
    let requestedPack = -1;
    let swapping = false;
    let disposed = false;
    let frame = 0;

    function play(target: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
      const animation = target.animate(keyframes, options);
      animations.add(animation);
      void animation.finished.then(
        () => animations.delete(animation),
        () => animations.delete(animation),
      );
      return animation;
    }

    function drop(sticker: HTMLElement, isStrip: boolean, index: number) {
      const image = sticker.querySelector("img");
      sticker.classList.add("is-visible");
      if (reduced.matches || !image) return;
      if (sticker.hasAttribute("data-sticker-pack")) {
        const distance = Math.max(0, image.getBoundingClientRect().bottom) + 12;
        const tilt = parseFloat(sticker.style.getPropertyValue("--sticker-tilt")) * Math.PI / 180;
        // Counter the sticker's resting tilt so the drop follows a vertical screen path.
        const x = -distance * Math.sin(tilt);
        const y = -distance * Math.cos(tilt);
        const rain = play(image, [
          { transform: `translate(${x}px, ${y}px)` },
          { transform: "translate(0, 0)" },
        ], { duration: Math.min(1050, Math.max(560, Math.sqrt(distance) * 34)), delay: index * 90, easing: "ease-in", fill: "backwards" });
        rain.id = "profile-margin-drop";
        return;
      }
      const animation = play(
        image,
        isStrip
          ? [{ transform: "translateY(-115%)", opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: "translateY(0)", opacity: 1 }]
          : [{ transform: "translateY(-100px)", opacity: 0 }, { transform: "translateY(4px)", opacity: 1, offset: 0.84 }, { transform: "translateY(0)", opacity: 1 }],
        { duration: isStrip ? 800 : 620, delay: isStrip ? index * 48 : index * 60, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
      );
      animation.id = isStrip ? "profile-strip-drop" : "profile-margin-drop";
    }

    async function swapPack() {
      if (swapping || requestedPack === currentPack) return;
      swapping = true;
      const outgoing = packs[currentPack] ?? [];
      // Finish fading the old pack before showing the next one.
      const exits = reduced.matches ? [] : outgoing.map((sticker) => play(
        sticker, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-in-out", fill: "forwards" },
      ));
      if (exits.length) await Promise.allSettled(exits.map((animation) => animation.finished));
      if (disposed) return;
      outgoing.forEach((sticker) => {
        sticker.classList.remove("is-visible");
        sticker.querySelector("img")?.getAnimations().forEach((animation) => {
          if (animation.id === "profile-margin-drop") animation.cancel();
        });
      });
      exits.forEach((animation) => animation.cancel());
      currentPack = requestedPack;
      packs[currentPack]?.forEach((sticker, index) => drop(sticker, false, index));
      swapping = false;
    }

    const syncPack = () => {
      frame = 0;
      const height = window.innerHeight;
      const scroll = window.scrollY;
      const scroller = document.scrollingElement ?? document.documentElement;
      const bottom = scroller.scrollHeight - scroller.clientHeight;
      let next = -1;
      packs.forEach((pack, index) => {
        if (!pack.length || index === CONTACT_PACK) return;
        const bounds = pack.map((sticker) => sticker.getBoundingClientRect());
        const firstTop = Math.min(...bounds.map((rect) => rect.top));
        const lastBottom = Math.max(...bounds.map((rect) => rect.bottom));
        const scrollLine = height * (index === 0 ? 0.84 : 0.56);
        const enter = scroll + Math.max(firstTop - scrollLine, lastBottom - height + 12);
        const start = Math.min(enter, bottom - 72 * (packs.length - 1 - index));
        if (scroll >= start - (index <= requestedPack ? 12 : 0)) next = index;
      });
      if (scroll >= bottom - 40) next = CONTACT_PACK;

      // Scroll positions may round to just below the document's maximum.
      if (portrait && scroll >= bottom - 8 && !portrait.classList.contains("is-visible")) {
        drop(portrait, false, 0);
      }
      const portraitBounds = portrait?.getBoundingClientRect();
      area.classList.toggle("has-contact-portrait", !!portraitBounds && !!portrait?.classList.contains("is-visible")
        && portraitBounds.bottom > 0 && portraitBounds.top < height);
      requestedPack = next;
      void swapPack();
    };

    function schedulePack() {
      if (!frame) frame = window.requestAnimationFrame(syncPack);
    }

    const observer = new IntersectionObserver((entries) => {
      if (strip && entries.some((entry) => entry.target === strip && entry.intersectionRatio >= 0.65)) {
        observer.unobserve(strip);
        strip.querySelectorAll<HTMLElement>(".profile-sticker").forEach((sticker, index) => drop(sticker, true, index));
      }
    }, { threshold: 0.65 });

    if (strip) observer.observe(strip);
    window.addEventListener("scroll", schedulePack, { passive: true });
    window.addEventListener("resize", schedulePack);
    syncPack();
    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("scroll", schedulePack);
      window.removeEventListener("resize", schedulePack);
      window.cancelAnimationFrame(frame);
      for (const animation of animations) animation.cancel();
      area.classList.remove("has-contact-portrait");
      area.querySelectorAll(".profile-sticker.is-visible").forEach((sticker) => sticker.classList.remove("is-visible"));
    };
  }, []);

  return <div className="home-sticker-area" ref={root}>{children}</div>;
}

export default function ProfileStickers({ placement }: { placement: "index" | "contact" | "strip" }) {
  const isStrip = placement === "strip";
  const stickers = isStrip
    ? STRIP_ORDER.map((number) => ({ number, top: 0, inset: 0, tilt: 0 }))
    : placement === "index" ? INDEX_RAIN : CONTACT_RAIN;

  return (
    <div className={`profile-stickers profile-stickers--${isStrip ? "strip" : "margin"}`} aria-hidden="true">
      {stickers.map(({ number, top, inset, tilt }, index) => (
        <div key={number} className={`profile-sticker${index % 2 ? " profile-sticker--right" : ""}`}
          data-sticker-pack={isStrip ? undefined : placement === "contact" ? CONTACT_PACK : Math.floor(index / STICKERS_PER_PACK)}
          data-pack-extra={placement === "index" && index % STICKERS_PER_PACK === STICKERS_PER_PACK - 1 || undefined}
          style={{ "--sticker-top": top, "--sticker-inset": inset, "--sticker-tilt": `${tilt}deg` } as CSSProperties}>
          <Image src={withBasePath(`/images/profile/stickers/${number}.webp`)} alt="" fill unoptimized loading="eager" draggable={false} />
        </div>
      ))}
    </div>
  );
}

export function ContactStickerPortrait() {
  return (
    <div className="profile-sticker profile-sticker--portrait" aria-hidden="true">
      <Image src={withBasePath("/images/profile/stickers/11.webp")} alt="" fill unoptimized loading="eager" draggable={false} />
    </div>
  );
}
