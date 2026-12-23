"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { withBasePath } from "@/lib/utils";
import HoloCard from "@/components/ui/HoloCard";

type LanyardProps = {
  name?: string;
  role?: string;
  affiliation?: string;
  idCode?: string;
  stripLabel?: string;
  monogram?: string;
  photoSrc?: string;
  className?: string;
};

// Stage SVG coordinate space: 420 × 560.
// Top anchors sit high above the stage (y = -360) so the straps reach seamlessly
// to the top viewport edge of `.living-head` with zero mid-air cut-off.
const STAGE_W = 420;
const STAGE_H = 560;
const PIVOT_X = 210;
const PIVOT_Y = 74;
const CRIMP_OFFSET_Y = 26;
const TOP_Y = -360;
const LEFT_ANCHOR_X = 118;
const RIGHT_ANCHOR_X = 302;

function buildStrapPaths(endX: number, endY: number) {
  const restLen = PIVOT_Y - CRIMP_OFFSET_Y - TOP_Y;
  const dist = Math.hypot(endX - PIVOT_X, endY - TOP_Y);
  // Subtle fabric slack bows outward when lifted up, pulls taut when stretched down/sideways.
  const slack = Math.max(-10, Math.min(34, (restLen - dist) * 0.28));
  const midY = (TOP_Y + endY) * 0.56;

  const leftEndX = endX - 4.5;
  const rightEndX = endX + 4.5;

  const leftCtrlX = (LEFT_ANCHOR_X + leftEndX) * 0.5 - 12 - slack * 0.6;
  const rightCtrlX = (RIGHT_ANCHOR_X + rightEndX) * 0.5 + 12 + slack * 0.6;

  const backD = `M ${LEFT_ANCHOR_X} ${TOP_Y} Q ${leftCtrlX.toFixed(1)} ${midY.toFixed(1)} ${leftEndX.toFixed(1)} ${endY.toFixed(1)}`;
  const frontD = `M ${RIGHT_ANCHOR_X} ${TOP_Y} Q ${rightCtrlX.toFixed(1)} ${midY.toFixed(1)} ${rightEndX.toFixed(1)} ${endY.toFixed(1)}`;

  // Realistic subtle fabric narrowing under heavy downward/sideways stretch.
  const stretchRatio = Math.max(0, Math.min(1, (dist - restLen) / 180));
  const bodyWidth = 22 - stretchRatio * 3.4;

  return { backD, frontD, bodyWidth };
}

function rubberBand(value: number, limit: number) {
  return Math.tanh(value / limit) * limit;
}

export default function Lanyard({
  name = "Afrizal Haykal",
  role = "Software · Data · AI · Systems",
  affiliation = "B.Sc. Information Systems · UNAIR '26",
  idCode = "PASS / 01",
  stripLabel = "EXPEDITION HOLO · CUM LAUDE 3.61",
  monogram = "AH",
  photoSrc = withBasePath("/images/profile/afrizal-painted-portrait.jpg"),
  className = "",
}: LanyardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardWrapRef = useRef<HTMLDivElement>(null);
  const holoHostRef = useRef<HTMLDivElement>(null);
  const backPathRef = useRef<SVGPathElement>(null);
  const frontPathRef = useRef<SVGPathElement>(null);
  const backEdgeRef = useRef<SVGUseElement>(null);
  const backBodyRef = useRef<SVGUseElement>(null);
  const backWeaveRef = useRef<SVGUseElement>(null);
  const frontEdgeRef = useRef<SVGUseElement>(null);
  const frontBodyRef = useRef<SVGUseElement>(null);
  const frontWeaveRef = useRef<SVGUseElement>(null);
  const ribbonId = useId();

  const [isDragging, setIsDragging] = useState(false);

  const physicsRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rotZ: 1.5,
    vRotZ: 0,
    rotY: 0,
    rotX: 0,
    dragging: false,
    pointerId: -1,
    dragStartX: 0,
    dragStartY: 0,
    dragOriginX: 0,
    dragOriginY: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    time: 0,
  });

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    const applyStraps = (endX: number, endY: number) => {
      const { backD, frontD, bodyWidth } = buildStrapPaths(endX, endY);
      backPathRef.current?.setAttribute("d", backD);
      frontPathRef.current?.setAttribute("d", frontD);
      const edgeW = (bodyWidth + 4).toFixed(1);
      const bodyW = bodyWidth.toFixed(1);
      backEdgeRef.current?.setAttribute("stroke-width", edgeW);
      frontEdgeRef.current?.setAttribute("stroke-width", edgeW);
      backBodyRef.current?.setAttribute("stroke-width", bodyW);
      frontBodyRef.current?.setAttribute("stroke-width", bodyW);
      backWeaveRef.current?.setAttribute("stroke-width", bodyW);
      frontWeaveRef.current?.setAttribute("stroke-width", bodyW);
    };

    if (reducedMotion) {
      if (cardWrapRef.current) {
        cardWrapRef.current.style.transform = "rotateZ(1.5deg)";
      }
      applyStraps(PIVOT_X + 0.7, PIVOT_Y - CRIMP_OFFSET_Y);
      return;
    }

    // Gentle initial drop-in swing so the badge feels physically suspended on entry.
    physicsRef.current.x = 14;
    physicsRef.current.y = -18;
    physicsRef.current.rotZ = -4.5;
    physicsRef.current.vx = -1.6;

    const stage = stageRef.current;
    let stageScale = Math.max((stage?.clientWidth ?? STAGE_W) / STAGE_W, 0.1);
    const observer = new ResizeObserver(() => {
      stageScale = Math.max((stage?.clientWidth ?? STAGE_W) / STAGE_W, 0.1);
    });
    if (stage) observer.observe(stage);

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const p = physicsRef.current;
      p.time += 0.016;

      if (!p.dragging) {
        const swayX = Math.sin(p.time * 1.05) * 4.2;
        const swayY = Math.cos(p.time * 0.8) * 1.8;

        const stiffness = 0.056;
        const damping = 0.885;

        p.vx = (p.vx + (swayX - p.x) * stiffness) * damping;
        p.vy = (p.vy + (swayY - p.y) * stiffness) * damping;
        p.x += p.vx;
        p.y += p.vy;

        const targetRotZ = 1.6 + Math.max(-22, Math.min(22, -p.x * 0.16 - p.vx * 0.95));
        p.vRotZ = (p.vRotZ + (targetRotZ - p.rotZ) * 0.11) * 0.84;
        p.rotZ += p.vRotZ;

        const targetRotY = Math.max(-18, Math.min(18, p.vx * 1.65 + Math.sin(p.time * 0.9) * 2.8));
        const targetRotX = Math.max(-14, Math.min(14, -p.vy * 1.15));
        p.rotY += (targetRotY - p.rotY) * 0.12;
        p.rotX += (targetRotX - p.rotX) * 0.12;
      }

      if (cardWrapRef.current) {
        cardWrapRef.current.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) rotateZ(${p.rotZ.toFixed(2)}deg) rotateY(${p.rotY.toFixed(2)}deg) rotateX(${p.rotX.toFixed(2)}deg)`;
      }

      // Compute exact top-of-clasp coordinates in SVG space using the top-center pivot (50% 0%).
      const rad = (p.rotZ * Math.PI) / 180;
      const attachX = PIVOT_X + p.x / stageScale + CRIMP_OFFSET_Y * Math.sin(rad);
      const attachY = PIVOT_Y + p.y / stageScale - CRIMP_OFFSET_Y * Math.cos(rad);
      applyStraps(attachX, attachY);

      // Feed subtle swing motion into the holographic foil strip & ambient sheen.
      if (holoHostRef.current) {
        const foilShift = 50 + p.rotY * 2.4 + p.x * 0.25;
        holoHostRef.current.style.setProperty("--swing-foil-x", `${Math.max(0, Math.min(100, foilShift)).toFixed(1)}%`);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const p = physicsRef.current;
    p.dragging = true;
    p.pointerId = event.pointerId;
    p.dragStartX = event.clientX;
    p.dragStartY = event.clientY;
    p.dragOriginX = p.x;
    p.dragOriginY = p.y;
    p.lastPointerX = event.clientX;
    p.lastPointerY = event.clientY;
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging || p.pointerId !== event.pointerId) return;

    const dx = event.clientX - p.lastPointerX;
    const dy = event.clientY - p.lastPointerY;
    p.lastPointerX = event.clientX;
    p.lastPointerY = event.clientY;

    const rawX = p.dragOriginX + (event.clientX - p.dragStartX);
    const rawY = p.dragOriginY + (event.clientY - p.dragStartY);

    // Smooth elastic rubber-band stretch so users can pull the lanyard generously in all directions.
    const stageW = stageRef.current?.clientWidth ?? 360;
    const maxX = Math.max(115, stageW * 0.44);
    const maxYDown = Math.max(120, stageW * 0.42);
    const maxYUp = Math.max(54, stageW * 0.17);

    p.x = rubberBand(rawX, maxX);
    p.y = rawY >= 0 ? rubberBand(rawY, maxYDown) : -rubberBand(-rawY, maxYUp);
    p.vx = Math.max(-28, Math.min(28, dx * 0.95));
    p.vy = Math.max(-28, Math.min(28, dy * 0.95));
    p.rotZ = 1.6 + Math.max(-24, Math.min(24, -p.x * 0.14 - dx * 0.52));
    p.rotY = Math.max(-18, Math.min(18, dx * 1.05));
    p.rotX = Math.max(-14, Math.min(14, -dy * 0.85));
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (p.pointerId !== event.pointerId) return;
    p.dragging = false;
    p.pointerId = -1;
    setIsDragging(false);
  };

  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0] ?? name;
  const lastName = nameParts.slice(1).join(" ");
  const initialStraps = buildStrapPaths(PIVOT_X, PIVOT_Y - CRIMP_OFFSET_Y);

  return (
    <div ref={stageRef} className={`lanyard-stage ${className}`.trim()} aria-label="Interactive holographic identity pass">
      <svg className="lanyard-strap-svg" viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true">
        <defs>
          <path ref={backPathRef} id={`${ribbonId}-back`} d={initialStraps.backD} />
          <path ref={frontPathRef} id={`${ribbonId}-front`} d={initialStraps.frontD} />

          {/* Obsidian-Charcoal × Deep Jade woven lanyard gradients (never crimson, so it stands out against the dither) */}
          <linearGradient id={`${ribbonId}-strap-back`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a1010" />
            <stop offset="48%" stopColor="#122b26" />
            <stop offset="100%" stopColor="#0b1312" />
          </linearGradient>
          <linearGradient id={`${ribbonId}-strap-front`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0d1514" />
            <stop offset="42%" stopColor="#1a4037" />
            <stop offset="72%" stopColor="#122b26" />
            <stop offset="100%" stopColor="#0c1413" />
          </linearGradient>
          <pattern id={`${ribbonId}-twill`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#6ee0c0" strokeOpacity="0.11" strokeWidth="1.4" />
            <line x1="4" y1="0" x2="4" y2="8" stroke="#050808" strokeOpacity="0.45" strokeWidth="1.6" />
          </pattern>
        </defs>

        {/* Back strap */}
        <use ref={backEdgeRef} href={`#${ribbonId}-back`} fill="none" stroke="#060a0a" strokeWidth="26" strokeLinecap="round" />
        <use ref={backBodyRef} href={`#${ribbonId}-back`} fill="none" stroke={`url(#${ribbonId}-strap-back)`} strokeWidth="22" strokeLinecap="round" />
        <use ref={backWeaveRef} href={`#${ribbonId}-back`} fill="none" stroke={`url(#${ribbonId}-twill)`} strokeWidth="22" strokeLinecap="round" />
        <use href={`#${ribbonId}-back`} fill="none" stroke="#e5c989" strokeOpacity="0.52" strokeWidth="1.2" strokeDasharray="6 7" />

        {/* Front overlapping strap */}
        <use ref={frontEdgeRef} href={`#${ribbonId}-front`} fill="none" stroke="#050808" strokeWidth="26" strokeLinecap="round" />
        <use ref={frontBodyRef} href={`#${ribbonId}-front`} fill="none" stroke={`url(#${ribbonId}-strap-front)`} strokeWidth="22" strokeLinecap="round" />
        <use ref={frontWeaveRef} href={`#${ribbonId}-front`} fill="none" stroke={`url(#${ribbonId}-twill)`} strokeWidth="22" strokeLinecap="round" />
        <use href={`#${ribbonId}-front`} fill="none" stroke="#e8c983" strokeOpacity="0.72" strokeWidth="1.25" strokeDasharray="6 7" />
      </svg>

      <div
        ref={cardWrapRef}
        className={`lanyard-card-wrap${isDragging ? " is-dragging" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        role="button"
        tabIndex={0}
        aria-label={`Drag or flick holographic identity pass for ${name}, ${role}, ${affiliation}`}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            physicsRef.current.vx = (Math.random() > 0.5 ? 1 : -1) * 16;
            physicsRef.current.vy = 10;
          }
        }}
      >
        <div className="lanyard-clasp" aria-hidden="true">
          <span className="lanyard-crimp" />
          <span className="lanyard-swivel" />
          <span className="lanyard-hook" />
        </div>

        <div ref={holoHostRef} className="lanyard-holo-host">
          <HoloCard isDragging={isDragging} className="lanyard-holo-card">
            <article className="lanyard-card">
              <div className="lanyard-portrait-frame">
                <Image
                  src={photoSrc}
                  alt={name}
                  fill
                  priority
                  sizes="(max-width: 767px) 78vw, 340px"
                  className="lanyard-portrait"
                  draggable={false}
                />
              </div>

              <span className="lanyard-slot-punch" aria-hidden="true" />

              <header className="lanyard-card-head">
                <span className="lanyard-code">{idCode}</span>
                <span className="lanyard-status">
                  <span className="lanyard-status-dot" aria-hidden="true" />
                  ACTIVE
                </span>
              </header>

              <div className="lanyard-card-body">
                <p className="lanyard-card-name">
                  <span>{firstName}</span>
                  {lastName ? <span>{lastName}</span> : null}
                </p>
                <p className="lanyard-card-role">{role}</p>
                <p className="lanyard-card-affiliation">{affiliation}</p>
              </div>

              <footer className="lanyard-holo-strip">
                <span className="lanyard-holo-strip-text">{stripLabel}</span>
                <span className="lanyard-holo-strip-mono">{monogram}</span>
              </footer>
            </article>
          </HoloCard>
        </div>
      </div>

      <p className="lanyard-hint">
        <span className="lanyard-hint-star" aria-hidden="true">✦</span>
        DRAG TO SWING · HOVER FOR HOLO FOIL
      </p>
    </div>
  );
}
