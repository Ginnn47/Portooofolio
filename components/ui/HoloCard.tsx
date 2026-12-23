"use client";

import { useCallback, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type HoloCardProps = {
  children: ReactNode;
  className?: string;
  /** Disable internal pointer-tilt when an outer physics container (e.g. Lanyard) is actively dragging. */
  isDragging?: boolean;
  /** Optional external foil coordinates (0-100) driven by parent swing physics when not directly hovered. */
  externalTilt?: { x: number; y: number };
};

export default function HoloCard({
  children,
  className = "",
  isDragging = false,
  externalTilt,
}: HoloCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      const dx = px - 0.5;
      const dy = py - 0.5;

      el.style.setProperty("--holo-x", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--holo-y", `${(py * 100).toFixed(1)}%`);
      el.style.setProperty("--holo-bg-x", `${(50 + dx * 68).toFixed(1)}%`);
      el.style.setProperty("--holo-bg-y", `${(50 + dy * 68).toFixed(1)}%`);
      el.style.setProperty("--holo-angle", `${(118 + dx * 48 - dy * 28).toFixed(1)}deg`);
      el.style.setProperty("--holo-active", "1");

      if (!isDragging) {
        el.style.setProperty("--holo-rx", `${(-dy * 11).toFixed(2)}deg`);
        el.style.setProperty("--holo-ry", `${(dx * 13).toFixed(2)}deg`);
      } else {
        el.style.setProperty("--holo-rx", "0deg");
        el.style.setProperty("--holo-ry", "0deg");
      }
    },
    [isDragging],
  );

  const handlePointerLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--holo-rx", "0deg");
    el.style.setProperty("--holo-ry", "0deg");
    el.style.setProperty("--holo-active", "0");
  }, []);

  const externalStyle = externalTilt
    ? ({
        "--holo-x": `${externalTilt.x.toFixed(1)}%`,
        "--holo-y": `${externalTilt.y.toFixed(1)}%`,
      } as CSSProperties)
    : undefined;

  return (
    <div
      ref={cardRef}
      className={`holo-card${isDragging ? " is-dragging" : ""} ${className}`.trim()}
      style={externalStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="holo-card__inner">
        {children}
        <div className="holo-card__foil" aria-hidden="true" />
        <div className="holo-card__grain" aria-hidden="true" />
        <div className="holo-card__glare" aria-hidden="true" />
      </div>
    </div>
  );
}
