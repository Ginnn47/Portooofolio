"use client";

import Image from "next/image";
import { useId, useState } from "react";
import type { EmblemVariant, ProjectEmblemConfig } from "@/lib/projects/projects";

const SILHOUETTE_PATHS: Record<EmblemVariant, { outer: string; inner: string }> = {
  circle: {
    outer: "M 50 4 A 46 46 0 1 1 49.99 4 Z",
    inner: "M 50 11 A 39 39 0 1 1 49.99 11 Z",
  },
  octagon: {
    outer: "M 31 5 L 69 5 L 95 31 L 95 69 L 69 95 L 31 95 L 5 69 L 5 31 Z",
    inner: "M 34 12 L 66 12 L 88 34 L 88 66 L 66 88 L 34 88 L 12 66 L 12 34 Z",
  },
  shield: {
    outer: "M 16 11 L 50 5 L 84 11 L 90 56 C 89 76 70 89 50 96 C 30 89 11 76 10 56 Z",
    inner: "M 22 17 L 50 12 L 78 17 L 83 55 C 82 71 66 82 50 88 C 34 82 18 71 17 55 Z",
  },
  chamfered: {
    outer: "M 24 6 L 76 6 L 94 24 L 94 76 L 76 94 L 24 94 L 6 76 L 6 24 Z",
    inner: "M 27 13 L 73 13 L 87 27 L 87 73 L 73 87 L 27 87 L 13 73 L 13 27 Z",
  },
};

export type ProjectEmblemProps = {
  config: ProjectEmblemConfig;
  title: string;
  size?: number;
  active?: boolean;
  className?: string;
};

export default function ProjectEmblem({
  config,
  title,
  size = 82,
  active = false,
  className = "",
}: ProjectEmblemProps) {
  const uid = useId().replace(/:/g, "");
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const shape = SILHOUETTE_PATHS[config.variant] ?? SILHOUETTE_PATHS.octagon;
  const enamel = config.enamelColor ?? "#15211D";
  const showLogo = Boolean(config.logoSrc && failedSrc !== config.logoSrc);

  return (
    <span
      className={`antique-emblem${active ? " antique-emblem--active" : ""}${className ? ` ${className}` : ""}`}
      style={{ width: size, height: size }}
    >
      <svg
        className="antique-emblem__svg"
        viewBox="0 0 100 100"
        width={size}
        height={size}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`gold-${uid}`} x1="12%" y1="6%" x2="88%" y2="94%">
            <stop offset="0%" stopColor="#E8D3A7" />
            <stop offset="42%" stopColor="#CBB383" />
            <stop offset="76%" stopColor="#A58C5D" />
            <stop offset="100%" stopColor="#6D5A39" />
          </linearGradient>
          <radialGradient id={`enamel-${uid}`} cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor={enamel} />
            <stop offset="78%" stopColor="#0E1614" />
            <stop offset="100%" stopColor="#0B100E" />
          </radialGradient>
        </defs>

        <path
          d={shape.outer}
          fill={`url(#enamel-${uid})`}
          stroke={`url(#gold-${uid})`}
          strokeWidth={active ? 3.2 : 2.6}
          strokeLinejoin="round"
        />
        <path
          d={shape.inner}
          fill="none"
          stroke="#E8D3A7"
          strokeOpacity={active ? 0.52 : 0.34}
          strokeWidth={1.05}
          strokeLinejoin="round"
        />
        <polygon points="50,15 52.3,17.8 50,20.6 47.7,17.8" fill="#CBB383" fillOpacity={0.68} />
        <polygon points="50,79.4 52.3,82.2 50,85 47.7,82.2" fill="#CBB383" fillOpacity={0.68} />
      </svg>

      <span className="antique-emblem__face">
        {showLogo && config.logoSrc ? (
          <Image
            src={config.logoSrc}
            alt={`${title} emblem`}
            width={Math.round(size * 0.72)}
            height={Math.round(size * 0.72)}
            className="antique-emblem__logo"
            draggable={false}
            onError={() => setFailedSrc(config.logoSrc ?? null)}
          />
        ) : (
          <span className="antique-emblem__fallback">{config.fallbackLabel}</span>
        )}
      </span>
    </span>
  );
}
