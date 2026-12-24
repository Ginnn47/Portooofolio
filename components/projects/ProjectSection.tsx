"use client";

import Image from "next/image";
import { useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import PageTransitionLink from "@/components/navigation/PageTransitionLink";
import { ExpeditionFiligree, ExpeditionHeading } from "@/components/ui/ExpeditionChrome";
import { projects } from "@/lib/projects/projects";

// Subtle per-project sticker resting tilt so each floating preview feels physical rather than flat.
const HOVER_ROTATIONS = [-5, 4, -3.5, 5, -4, 3.5, -2.5] as const;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function ProjectSection() {
  const listRef = useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  const stickerY = useMotionValue(0);
  const smoothY = useSpring(stickerY, { stiffness: 260, damping: 26, mass: 0.42 });

  const alignStickerToRow = (rowEl: HTMLElement, jump: boolean) => {
    const list = listRef.current;
    if (!list) return;
    const listRect = list.getBoundingClientRect();
    const rowRect = rowEl.getBoundingClientRect();
    const centerY = rowRect.top - listRect.top + rowRect.height / 2;
    if (jump) {
      stickerY.jump(centerY);
    } else {
      stickerY.set(centerY);
    }
  };

  const handleRowEnter = (index: number, event: PointerEvent<HTMLLIElement>) => {
    if (event.pointerType === "touch") return;
    alignStickerToRow(event.currentTarget, hoveredIndex === null);
    setHoveredIndex(index);
  };

  const handleRowFocus = (index: number, event: FocusEvent<HTMLAnchorElement>) => {
    alignStickerToRow(event.currentTarget, hoveredIndex === null);
    setHoveredIndex(index);
  };

  const hoveredProject = hoveredIndex !== null ? projects[hoveredIndex] : null;
  const stickerTilt = hoveredIndex !== null ? HOVER_ROTATIONS[hoveredIndex % HOVER_ROTATIONS.length] : 0;

  return (
    <section className="paper-work spotlight-section" id="projects" aria-label="Selected Projects">
      <div className="paper-container">
        <motion.div
          className="spotlight-head"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.56, ease: EASE }}
        >
          <p className="dossier-kicker spotlight-kicker">Selected Work</p>
          <header className="paper-section-bar spotlight-bar e33-chapter-banner">
            <motion.span
              className="e33-banner-rule"
              aria-hidden="true"
              initial={reduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.72, ease: EASE }}
            />
            <h2 className="paper-roman-eyebrow spotlight-bar-title">
              <ExpeditionHeading text="Recent Projects" />
            </h2>
            <motion.span
              className="e33-banner-rule"
              aria-hidden="true"
              initial={reduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.72, ease: EASE }}
            />
          </header>
          <ExpeditionFiligree className="e33-divider spotlight-bar-filigree" withLine={false} />
        </motion.div>

        <div
          ref={listRef}
          className={`spotlight-list${hoveredIndex !== null ? " has-hover" : ""}`}
          onPointerLeave={() => setHoveredIndex(null)}
        >
          <ul className="spotlight-rows">
            {projects.map((project, index) => {
              const isHovered = hoveredIndex === index;
              const category = project.category ?? "Case Study";
              const num = String(index + 1).padStart(2, "0");

              return (
                <motion.li
                  key={project.slug}
                  className={`spotlight-row${isHovered ? " is-hovered" : ""}`}
                  onPointerEnter={(event) => handleRowEnter(index, event)}
                  initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.48, delay: Math.min(index * 0.045, 0.28), ease: EASE }}
                >
                  <PageTransitionLink
                    href={`/projects/${project.slug}`}
                    className="spotlight-link"
                    onFocus={(event) => handleRowFocus(index, event)}
                    onBlur={() => setHoveredIndex((current) => (current === index ? null : current))}
                  >
                    <span className="spotlight-title-group">
                      <span className="spotlight-num" aria-hidden="true">{num}</span>
                      <span className="spotlight-title">{project.title}</span>
                    </span>
                    <span className="spotlight-meta-group">
                      <span className="spotlight-category">{category}</span>
                      <ArrowUpRight className="spotlight-arrow" size={16} aria-hidden="true" />
                    </span>
                  </PageTransitionLink>
                </motion.li>
              );
            })}
          </ul>

          {/* Horizontally centered floating pixel sticker aligned vertically to the hovered row */}
          <motion.div
            className="spotlight-sticker-float"
            aria-hidden="true"
            style={{ y: smoothY }}
          >
            <AnimatePresence mode="wait">
              {hoveredProject && (
                <motion.div
                  key={hoveredProject.slug}
                  className="spotlight-sticker-frame"
                  initial={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.88, y: 10, rotate: stickerTilt - 4 }
                  }
                  animate={
                    reduceMotion
                      ? { opacity: 1 }
                      : { opacity: 1, scale: 1, y: 0, rotate: stickerTilt }
                  }
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.92, y: -6, rotate: stickerTilt + 3 }
                  }
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  <Image
                    src={hoveredProject.stickerSrc}
                    alt=""
                    width={420}
                    height={260}
                    unoptimized
                    draggable={false}
                    className="spotlight-sticker-img"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
