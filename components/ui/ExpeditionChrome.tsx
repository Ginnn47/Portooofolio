"use client";

import { useId } from "react";

// Shared Crimson Red, Antique Gold, and Parchment White palette across all Dither stages (no black/green).
export const EXPEDITION_DITHER_PALETTE: [string, string, string, string] = [
  "#540912",
  "#9B1424",
  "#D4B072",
  "#F4EFE6",
];

// Monumental small-caps helper: taller initial capitals in Cinzel matching Expedition 33 headings.
export function ExpeditionHeading({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, idx) => (
        <span key={`${word}-${idx}`}>
          {idx > 0 ? " " : ""}
          <span className="e33-cap">{word.charAt(0)}</span>
          {word.slice(1)}
        </span>
      ))}
    </>
  );
}

// Distressed chalky parchment-silver corner crosshair frame (reusable across panels/modals/drawers).
export function ExpeditionFrame({
  className = "e33-frame-svg",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const hFadeL = `e33-f-hl-${uid}`;
  const hFadeR = `e33-f-hr-${uid}`;
  const vFadeT = `e33-f-vt-${uid}`;
  const vFadeB = `e33-f-vb-${uid}`;
  const chalk = `e33-f-chk-${uid}`;

  const w = compact ? 420 : 760;
  const h = compact ? 520 : 465;
  const inset = compact ? 18 : 22;
  const hLenL = compact ? 230 : 360;
  const hLenR = compact ? 275 : 535;
  const vLenT = compact ? 210 : 225;
  const vLenB = compact ? 375 : 335;

  return (
    <svg className={className} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id={chalk} filterUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
          <feTurbulence type="fractalNoise" baseFrequency="0.055 0.28" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.15" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <linearGradient id={hFadeL} gradientUnits="userSpaceOnUse" x1="6" y1="0" x2={hLenL} y2="0">
          <stop offset="0%" stopColor="#ECE7DC" stopOpacity="0.18" />
          <stop offset="10%" stopColor="#E6E1D6" stopOpacity="0.82" />
          <stop offset="50%" stopColor="#CCC6B8" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#C4BEB0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={hFadeR} gradientUnits="userSpaceOnUse" x1={w - 8} y1="0" x2={hLenR} y2="0">
          <stop offset="0%" stopColor="#E6E1D6" stopOpacity="0.56" />
          <stop offset="52%" stopColor="#C4BEB0" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#C4BEB0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={vFadeT} gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2={vLenT}>
          <stop offset="0%" stopColor="#ECE7DC" stopOpacity="0.16" />
          <stop offset="10%" stopColor="#E6E1D6" stopOpacity="0.78" />
          <stop offset="54%" stopColor="#C8C2B4" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#C8C2B4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={vFadeB} gradientUnits="userSpaceOnUse" x1="0" y1={h - 10} x2="0" y2={vLenB}>
          <stop offset="0%" stopColor="#DED8CA" stopOpacity="0.46" />
          <stop offset="56%" stopColor="#BDB6A6" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#BDB6A6" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g filter={`url(#${chalk})`}>
        <line x1="6" y1={inset} x2={hLenL} y2={inset} stroke={`url(#${hFadeL})`} strokeWidth="1.25" />
        <line x1={inset} y1="6" x2={inset} y2={vLenT} stroke={`url(#${vFadeT})`} strokeWidth="1.25" />
        <line x1={w - 8} y1={inset} x2={hLenR} y2={inset} stroke={`url(#${hFadeR})`} strokeWidth="1.05" />
        <line x1={w - inset} y1="8" x2={w - inset} y2={Math.round(vLenT * 0.7)} stroke={`url(#${vFadeT})`} strokeWidth="1" />
        <line x1={inset} y1={h - 10} x2={inset} y2={vLenB} stroke={`url(#${vFadeB})`} strokeWidth="0.95" />
        <line x1="12" y1={h - inset} x2={Math.round(hLenL * 0.55)} y2={h - inset} stroke={`url(#${hFadeL})`} strokeWidth="0.9" strokeOpacity="0.6" />
        <line x1={w - inset} y1={h - 10} x2={w - inset} y2={vLenB + 14} stroke={`url(#${vFadeB})`} strokeWidth="0.9" />
        <line x1={w - 12} y1={h - inset} x2={w - Math.round(hLenL * 0.48)} y2={h - inset} stroke={`url(#${hFadeR})`} strokeWidth="0.9" strokeOpacity="0.55" />
      </g>

      <path
        d={`M ${inset} ${inset - 6.4} L ${inset + 1.15} ${inset - 1.15} L ${inset + 6.4} ${inset} L ${inset + 1.15} ${inset + 1.15} L ${inset} ${inset + 6.4} L ${inset - 1.15} ${inset + 1.15} L ${inset - 6.4} ${inset} L ${inset - 1.15} ${inset - 1.15} Z`}
        fill="#EFECE4"
        fillOpacity="0.92"
      />
      <polygon
        points={`${w - inset},${inset - 3.2} ${w - inset + 3.2},${inset} ${w - inset},${inset + 3.2} ${w - inset - 3.2},${inset}`}
        fill="#D4C7AE"
        fillOpacity="0.72"
      />
    </svg>
  );
}

// Tapered chalky hairline + antique-brass filigree spearhead divider ornament.
export function ExpeditionFiligree({
  className = "e33-divider",
  withLine = true,
}: {
  className?: string;
  withLine?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const lineGrad = `e33-d-ln-${uid}`;
  const chalkDiv = `e33-d-ck-${uid}`;

  return (
    <div className={className} aria-hidden="true">
      {withLine && (
        <svg className="e33-divider-line" viewBox="0 0 640 16" preserveAspectRatio="none">
          <defs>
            <filter id={chalkDiv} filterUnits="userSpaceOnUse" x="0" y="0" width="640" height="16">
              <feTurbulence type="fractalNoise" baseFrequency="0.08 0.45" numOctaves="2" seed="11" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="0.9" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <linearGradient id={lineGrad} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="640" y2="8">
              <stop offset="0%" stopColor="#DCD7CB" stopOpacity="0" />
              <stop offset="14%" stopColor="#DCD7CB" stopOpacity="0.54" />
              <stop offset="50%" stopColor="#ECE7DC" stopOpacity="0.8" />
              <stop offset="86%" stopColor="#C8C1B2" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#C8C1B2" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" y1="8" x2="640" y2="8" stroke={`url(#${lineGrad})`} strokeWidth="1.2" filter={`url(#${chalkDiv})`} />
        </svg>
      )}
      <svg className="e33-divider-ornament" viewBox="0 0 58 14">
        <g fill="none" stroke="#CDB07D" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 3 7 L 11 4.2 L 18 7 L 11 9.8 Z" />
          <path d="M 18 7 L 40 7" />
          <path d="M 29 2.6 L 33.4 7 L 29 11.4 L 24.6 7 Z" fill="#110f0e" />
          <circle cx="29" cy="7" r="1.15" fill="#E3CCA0" stroke="none" />
          <path d="M 40 7 L 47 4.2 L 55 7 L 47 9.8 Z" />
        </g>
      </svg>
    </div>
  );
}
