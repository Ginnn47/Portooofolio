import type { ReactNode, RefObject } from "react";

export interface ScrollRevealProps {
  children?: ReactNode;
  scrollContainerRef?: RefObject<HTMLElement | null>;
  enableBlur?: boolean;
  baseOpacity?: number;
  baseRotation?: number;
  blurStrength?: number;
  baseOffset?: number;
  stagger?: number;
  smoothing?: number;
  splitBy?: "words" | "chars" | "lines";
  effect?: "fade" | "rise" | "flip" | "scale";
  mode?: "scrub" | "enter";
  duration?: number;
  delay?: number;
  as?: "div" | "h1" | "h2" | "h3" | "p" | "section" | "span";
  highlightColor?: string;
  containerClassName?: string;
  textClassName?: string;
  rotationEnd?: string;
  wordAnimationEnd?: string;
}

declare const ScrollReveal: (props: ScrollRevealProps) => ReactNode;
export default ScrollReveal;
