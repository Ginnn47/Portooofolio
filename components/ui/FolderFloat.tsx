"use client";

import { useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";

type FolderFloatProps = {
  children: ReactNode;
  delaySeconds?: number;
  amplitudePx?: number;
  className?: string;
  tilt?: boolean;
};

export default function FolderFloat({
  children,
  delaySeconds = 0,
  amplitudePx = 7,
  className = "",
  tilt = true,
}: FolderFloatProps) {
  const tiltRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const node = tiltRef.current;
    if (!node) return;
    if (node.querySelector('[aria-expanded="true"]') || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.style.transform = "none";
      return;
    }
    const rect = node.getBoundingClientRect();
    const rx = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * -10;
    const ry = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 12;
    node.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const handleMouseLeave = () => {
    const node = tiltRef.current;
    if (!node) return;
    node.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg)";
  };

  return (
    <div
      className={`folder-float ${className}`.trim()}
      style={
        {
          "--float-delay": `${delaySeconds}s`,
          "--float-amplitude": `${amplitudePx}px`,
        } as CSSProperties
      }
      onMouseMove={tilt ? handleMouseMove : undefined}
      onMouseLeave={tilt ? handleMouseLeave : undefined}
    >
      <div ref={tiltRef} className="folder-float-tilt">
        {children}
      </div>
    </div>
  );
}
