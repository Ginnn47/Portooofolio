"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, type MotionStyle } from "motion/react";
import { Archive } from "lucide-react";
import FlipCard from "@/components/FlipCard";
import FolderFloat from "@/components/ui/FolderFloat";
import Folder from "@/registry/react-bits/Folder";
import { PHOTO_ARCHIVES, type ArchiveCard } from "@/lib/profile-data";

const count = PHOTO_ARCHIVES.length;
const wrap = (index: number) => ((index % count) + count) % count;
const number = (index: number) => String(index + 1).padStart(2, "0");
const clamp = (value: number) => Math.max(-1, Math.min(1, value));
const spring = { stiffness: 120, damping: 22 };
const archivePhotoSizes = "(max-width: 767px) 44vw, (max-width: 1750px) 32vw, 26vw";

function ArchiveJournalFrame() {
  const uid = useId().replace(/:/g, "");
  const hFade = `aj-h-${uid}`;
  const vFadeT = `aj-vt-${uid}`;
  const vFadeB = `aj-vb-${uid}`;
  const chalk = `aj-chalk-${uid}`;

  return (
    <svg
      className="archive-journal-frame"
      viewBox="0 0 400 400"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <filter id={chalk} filterUnits="userSpaceOnUse" x="0" y="0" width="400" height="400">
          <feTurbulence type="fractalNoise" baseFrequency="0.065 0.34" numOctaves="2" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.15" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <linearGradient id={hFade} gradientUnits="userSpaceOnUse" x1="6" y1="0" x2="220" y2="0">
          <stop offset="0%" stopColor="#ECE7DC" stopOpacity="0.18" />
          <stop offset="10%" stopColor="#E6E1D6" stopOpacity="0.78" />
          <stop offset="56%" stopColor="#C8C2B4" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#C8C2B4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={vFadeT} gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="188">
          <stop offset="0%" stopColor="#ECE7DC" stopOpacity="0.16" />
          <stop offset="10%" stopColor="#E6E1D6" stopOpacity="0.74" />
          <stop offset="56%" stopColor="#C4BEB0" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#C4BEB0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={vFadeB} gradientUnits="userSpaceOnUse" x1="0" y1="390" x2="0" y2="286">
          <stop offset="0%" stopColor="#DED8CA" stopOpacity="0.44" />
          <stop offset="58%" stopColor="#BDB6A6" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#BDB6A6" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Top-Left organic distressed parchment-silver crosshair + 4-point star glint */}
      <g filter={`url(#${chalk})`}>
        <line x1="6" y1="18" x2="220" y2="18" stroke={`url(#${hFade})`} strokeWidth="1" />
        <line x1="18" y1="6" x2="18" y2="188" stroke={`url(#${vFadeT})`} strokeWidth="1" />
        <line x1="18" y1="390" x2="18" y2="286" stroke={`url(#${vFadeB})`} strokeWidth="0.75" />
        <line x1="10" y1="382" x2="140" y2="382" stroke={`url(#${hFade})`} strokeWidth="0.75" strokeOpacity="0.56" />
      </g>
      <path
        d="M 18 12.6 L 19 17 L 23.4 18 L 19 19 L 18 23.4 L 17 19 L 12.6 18 L 17 17 Z"
        fill="#EFECE4"
        fillOpacity="0.9"
      />
    </svg>
  );
}

function ArchiveJournal({ card, index, descriptionId }: {
  card: ArchiveCard;
  index: number;
  descriptionId: string;
}) {
  return (
    <div className="archive-journal" data-photo={!!card.image} data-entry={card.id}>
      {card.image && (
        <div className="archive-journal-photo" aria-hidden="true">
          <Image src={card.image.src} alt="" fill draggable={false}
            sizes="(max-width: 500px) 220px, (max-width: 1024px) 340px, 520px" />
        </div>
      )}
      <ArchiveJournalFrame />
      <div className="archive-card-copy">
        <span aria-hidden="true">{number(index)}</span>
        <strong>{card.caption}</strong>
        <div className="archive-journal-note" id={descriptionId}>
          <em>{card.role}</em>
          <p>{card.description}</p>
        </div>
      </div>
    </div>
  );
}

type Gesture = {
  id: number;
  x: number;
  y: number;
  lastX: number;
  lastTime: number;
  speed: number;
  direction: number;
  travel: number;
};

export default function LivingArchive() {
  const id = useId();
  const reduced = useReducedMotion();
  // Keep whole turns so crossing the last chapter never rewinds the carousel.
  const position = useMotionValue(0);
  const [settled, setSettled] = useState(0);
  const [neighbor, setNeighbor] = useState<number | null>(null);
  const [flipped, setFlipped] = useState<string | null>(null);
  const [folderOpen, setFolderOpen] = useState(true);
  const [folderSize, setFolderSize] = useState(0.8);
  const gesture = useRef<Gesture | null>(null);
  const animating = useRef(false);
  const suppressClick = useRef(false);
  const pointerX = useSpring(0, spring);
  const pointerY = useSpring(0, spring);
  const bounds = useRef<DOMRect | null>(null);
  const changing = neighbor !== null;
  const index = wrap(settled);

  useEffect(() => () => position.stop(), [position]);

  const fitFolder = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    const measure = () => {
      setFolderSize(element.clientWidth / 388);
      bounds.current = null;
    };
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function neutral() {
    pointerX.set(0);
    pointerY.set(0);
    bounds.current = null;
  }

  function prepare(direction: number) {
    neutral();
    setFlipped(null);
    setFolderOpen(true);
    setNeighbor(settled + direction);
  }

  function settle(target: number, dragged = false) {
    animating.current = true;
    const remaining = Math.abs(target - position.get());
    animate(position, target, {
      duration: reduced ? 0.14 : dragged ? Math.max(0.16, 0.68 * remaining) : 0.9,
      ease: dragged ? [0.22, 0.72, 0.32, 1] : [0.4, 0, 0.6, 1],
      onComplete() {
        setSettled(target);
        setNeighbor(null);
        animating.current = false;
      },
    });
  }

  function select(direction: number) {
    if (!direction || animating.current || gesture.current) return;
    prepare(direction);
    settle(settled + direction);
  }

  function beginGesture(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || !event.isPrimary || gesture.current) return;
    suppressClick.current = false;
    if (event.pointerType === "touch") neutral();
    if (animating.current || !(event.target instanceof Element) ||
        !event.target.closest(".archive-gesture, .archive-chapter-selector")) return;
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      lastX: event.clientX, lastTime: event.timeStamp, speed: 0, direction: 0,
      travel: folderSize * 388 * 0.54,
    };
  }

  function moveGesture(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (!start) {
      if (event.pointerType !== "mouse" || reduced || changing || flipped ||
          !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const rect = bounds.current ??= event.currentTarget.getBoundingClientRect();
      pointerX.set(clamp(2 * (event.clientX - rect.left) / rect.width - 1));
      pointerY.set(clamp(2 * (event.clientY - rect.top) / rect.height - 1));
      return;
    }
    if (event.pointerId !== start.id) return;
    const dx = start.x - event.clientX;
    const dy = Math.abs(event.clientY - start.y);
    if (!start.direction) {
      if (dy > 9 && dy > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      if (Math.abs(dx) <= 10 || Math.abs(dx) < dy * 1.25) return;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(start.id);
    }
    const direction = Math.sign(dx) || start.direction;
    if (direction !== start.direction) {
      start.direction = direction;
      prepare(direction);
    }
    start.speed = (start.lastX - event.clientX) / Math.max(1, event.timeStamp - start.lastTime);
    start.lastTime = event.timeStamp;
    start.lastX = event.clientX;
    position.set(settled + clamp(dx / start.travel));
  }

  function endGesture(event: PointerEvent<HTMLElement>, cancelled = false) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;
    if (!start.direction) return;
    const distance = Math.abs(position.get() - settled);
    const flick = event.timeStamp - start.lastTime < 100 && start.speed * start.direction > 0.5 &&
      Math.abs(start.x - start.lastX) > 18;
    settle(!cancelled && (distance >= 0.28 || flick) ? settled + start.direction : settled, true);
  }

  return (
    <motion.section className="head-archive-stage" aria-labelledby={`${id}-heading`}
      data-changing={changing || undefined}
      style={{ "--position": position, "--rest": settled, "--look-x": pointerX, "--look-y": pointerY } as MotionStyle}
      onPointerDown={beginGesture} onPointerMove={moveGesture} onPointerLeave={neutral}
      onPointerUp={event => endGesture(event)} onPointerCancel={event => endGesture(event, true)}
      onLostPointerCapture={event => {
        if (event.target === event.currentTarget) endGesture(event, true);
      }}
      onClickCapture={event => {
        if (!event.detail || !suppressClick.current) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }}>
      <h2 className="archive-section-heading" id={`${id}-heading`}>Experience Archive</h2>
      <div className="archive-story" id={`${id}-chapter`} aria-live="polite" aria-busy={changing}>
        {(changing ? [settled, neighbor] : [settled]).map(slot => {
          const { title, chapter } = PHOTO_ARCHIVES[wrap(slot)];
          const incoming = slot !== settled;
          return (
            <div key={slot} className="archive-chapter" inert={incoming}
              style={{ "--slot": slot } as CSSProperties}>
              <div className="head-archive-intro">
                <p className="archive-chapter-number">{number(wrap(slot))} / {number(count - 1)}</p>
                <h3>{chapter.headline}</h3>
              </div>
              <div className="archive-gesture">
                <div className="archive-folder-scene" ref={incoming ? undefined : fitFolder} style={{ "--archive-scale": folderSize } as CSSProperties}>
                  <FolderFloat className="archive-float" amplitudePx={6} tilt={false}>
                    <div className="archive-captions" aria-hidden="true">
                      {chapter.cards.map((card, position) => (
                        <p key={card.id} className="archive-caption">
                          <span>{number(position)}</span>{card.caption}
                        </p>
                      ))}
                    </div>
                    <Folder className="archive-reactbits-folder" label={title} color="#821a19" paperColor="#e9d7bb"
                      tabPosition="left" size={folderSize} embeddedItems variant="solid" open={folderOpen}
                      focusedItem={chapter.cards.findIndex((card) => card.id === flipped)}
                      onOpenChange={(open) => { setFolderOpen(open); if (!open) setFlipped(null); }}
                      draggable={false} zoomOnClick={false} closeOnOutsideClick={false} intro={false} tilt={0} bounce={0.15}>
                      {chapter.cards.map((card, position) => {
                        const isFlipped = flipped === card.id;
                        const descriptionId = `${id}-${card.id}`;
                        return (
                          <div key={card.id} className="archive-photo" data-lifted={isFlipped || undefined}>
                            <FlipCard className="archive-flip-card" clickOnly disabled={changing} draggable={false} tilt={false}
                              glare={false} shadow={false} hoverScale={1} radius={10}
                              flipped={isFlipped} ariaLabel={card.caption}
                              ariaDescribedBy={isFlipped ? descriptionId : undefined}
                              onFlipChange={(open) => { if (!changing) { neutral(); setFlipped(open ? card.id : null); } }}
                              front={card.image ?
                                <Image src={card.image.src} alt={card.image.alt} fill draggable={false}
                                  sizes={archivePhotoSizes} />
                                : <span className="archive-placeholder"><Archive size={19} aria-hidden="true" />Photo unavailable</span>}
                              back={<ArchiveJournal card={card} index={position} descriptionId={descriptionId} />}
                            />
                          </div>
                        );
                      })}
                    </Folder>
                  </FolderFloat>
                </div>
              </div>
              <p className="archive-support">
                {chapter.supporting.map(line => <span key={line}>{line}</span>)}
              </p>
            </div>
          );
        })}
      </div>
      <nav className="archive-chapter-selector" aria-label="Archive chapters" onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        select(event.key === "ArrowRight" ? 1 : -1);
      }}>
        {PHOTO_ARCHIVES.map((archive, target) => (
          <button key={archive.number} type="button" style={{ "--chapter": target } as CSSProperties}
            aria-current={target === index ? "true" : undefined} aria-controls={`${id}-chapter`}
            onClick={() => select(target === index ? 0 : target === wrap(index + 1) ? 1 : -1)}>
            <span>{archive.title}</span>
          </button>
        ))}
      </nav>
    </motion.section>
  );
}
