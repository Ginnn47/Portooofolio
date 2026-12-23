"use client";

import Image from "next/image";
import { useId, useState, type CSSProperties } from "react";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import FlipCard from "@/components/FlipCard";
import { TechStackBadges } from "@/components/projects/TechStackIcons";
import PageTransitionLink from "@/components/navigation/PageTransitionLink";
import { projects, type Project } from "@/lib/projects/projects";

// Curated asymmetrical 2-column sticker layout and 3D resting/hover/active angles.
const STICKER_PRESENTATION = [
  { col: "1", x: "4px", y: "-6px", rotation: -8, hoverRot: -5, activeRot: -3, scale: 1.05 },
  { col: "2", x: "4px", y: "18px", rotation: 7, hoverRot: 4, activeRot: 2, scale: 1.0 },
  { col: "1", x: "-6px", y: "2px", rotation: -5, hoverRot: -3, activeRot: -2, scale: 0.98 },
  { col: "2", x: "6px", y: "18px", rotation: 8, hoverRot: 5, activeRot: 3, scale: 1.04 },
  { col: "1", x: "0px", y: "4px", rotation: -7, hoverRot: -4, activeRot: -2, scale: 1.0 },
  { col: "2", x: "4px", y: "16px", rotation: 5, hoverRot: 3, activeRot: 1.5, scale: 1.03 },
  { col: "1 / span 2", x: "-8px", y: "0px", rotation: -4, hoverRot: -2, activeRot: -1, scale: 1.05 },
] as const;

// Monumental small-caps helper: taller initial capitals in Cinzel matching Expedition 33 headings.
function ExpeditionHeading({ text }: { text: string }) {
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

// Clair Obscur: Expedition 33 distressed chalky parchment-silver crosshair hairlines + filigree star glint.
function ExpeditionCardFrame() {
  const uid = useId().replace(/:/g, "");
  const hFadeL = `e33-hl-${uid}`;
  const hFadeR = `e33-hr-${uid}`;
  const vFadeT = `e33-vt-${uid}`;
  const vFadeB = `e33-vb-${uid}`;
  const chalkFilter = `e33-chalk-${uid}`;

  return (
    <svg
      className="ps-e33-frame"
      viewBox="0 0 760 465"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <filter id={chalkFilter} filterUnits="userSpaceOnUse" x="0" y="0" width="760" height="465">
          <feTurbulence type="fractalNoise" baseFrequency="0.055 0.28" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <linearGradient id={hFadeL} gradientUnits="userSpaceOnUse" x1="6" y1="0" x2="360" y2="0">
          <stop offset="0%" stopColor="#ECE7DC" stopOpacity="0.18" />
          <stop offset="9%" stopColor="#E6E1D6" stopOpacity="0.82" />
          <stop offset="48%" stopColor="#CCC6B8" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#C4BEB0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={hFadeR} gradientUnits="userSpaceOnUse" x1="752" y1="0" x2="535" y2="0">
          <stop offset="0%" stopColor="#E6E1D6" stopOpacity="0.58" />
          <stop offset="52%" stopColor="#C4BEB0" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#C4BEB0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={vFadeT} gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="225">
          <stop offset="0%" stopColor="#ECE7DC" stopOpacity="0.16" />
          <stop offset="10%" stopColor="#E6E1D6" stopOpacity="0.78" />
          <stop offset="54%" stopColor="#C8C2B4" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#C8C2B4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={vFadeB} gradientUnits="userSpaceOnUse" x1="0" y1="452" x2="0" y2="335">
          <stop offset="0%" stopColor="#DED8CA" stopOpacity="0.46" />
          <stop offset="55%" stopColor="#BDB6A6" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#BDB6A6" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Top-Left organic distressed silver-parchment crosshair tapering into darkness */}
      <g filter={`url(#${chalkFilter})`}>
        <line x1="6" y1="22" x2="360" y2="22" stroke={`url(#${hFadeL})`} strokeWidth="1.35" />
        <line x1="22" y1="6" x2="22" y2="225" stroke={`url(#${vFadeT})`} strokeWidth="1.35" />
        <line x1="752" y1="22" x2="535" y2="22" stroke={`url(#${hFadeR})`} strokeWidth="1.1" />
        <line x1="738" y1="8" x2="738" y2="155" stroke={`url(#${vFadeT})`} strokeWidth="1.05" />
        <line x1="22" y1="452" x2="22" y2="335" stroke={`url(#${vFadeB})`} strokeWidth="1" />
        <line x1="12" y1="444" x2="180" y2="444" stroke={`url(#${hFadeL})`} strokeWidth="0.95" strokeOpacity="0.65" />
        <line x1="738" y1="452" x2="738" y2="352" stroke={`url(#${vFadeB})`} strokeWidth="0.95" />
        <line x1="748" y1="444" x2="600" y2="444" stroke={`url(#${hFadeR})`} strokeWidth="0.95" strokeOpacity="0.58" />
      </g>

      {/* Crisp luminous 4-point star glint at the top-left crosshair intersection */}
      <path
        d="M 22 15.2 L 23.2 20.8 L 28.8 22 L 23.2 23.2 L 22 28.8 L 20.8 23.2 L 15.2 22 L 20.8 20.8 Z"
        fill="#EFECE4"
        fillOpacity="0.92"
      />
      <polygon points="738,18.8 741.2,22 738,25.2 734.8,22" fill="#D4C7AE" fillOpacity="0.72" />
    </svg>
  );
}

// Delicate antique-gold filigree spearhead divider ornament inspired by Expedition 33 Journal headers.
function ExpeditionFiligreeDivider() {
  const uid = useId().replace(/:/g, "");
  const lineGrad = `e33-div-${uid}`;
  const chalkDiv = `e33-div-chalk-${uid}`;

  return (
    <div className="ps-back-hrule" aria-hidden="true">
      <svg className="ps-back-hrule-svg" viewBox="0 0 640 16" preserveAspectRatio="none">
        <defs>
          <filter id={chalkDiv} filterUnits="userSpaceOnUse" x="0" y="0" width="640" height="16">
            <feTurbulence type="fractalNoise" baseFrequency="0.08 0.45" numOctaves="2" seed="11" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="0.95" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <linearGradient id={lineGrad} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="640" y2="8">
            <stop offset="0%" stopColor="#DCD7CB" stopOpacity="0" />
            <stop offset="12%" stopColor="#DCD7CB" stopOpacity="0.58" />
            <stop offset="50%" stopColor="#ECE7DC" stopOpacity="0.82" />
            <stop offset="86%" stopColor="#C8C1B2" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#C8C1B2" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="8" x2="640" y2="8" stroke={`url(#${lineGrad})`} strokeWidth="1.25" filter={`url(#${chalkDiv})`} />
      </svg>
      <svg className="ps-back-filigree" viewBox="0 0 58 14" aria-hidden="true">
        <g fill="none" stroke="#CDB07D" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 3 7 L 11 4.2 L 18 7 L 11 9.8 Z" />
          <path d="M 18 7 L 40 7" />
          <path d="M 29 2.6 L 33.4 7 L 29 11.4 L 24.6 7 Z" fill="#141210" />
          <circle cx="29" cy="7" r="1.15" fill="#E3CCA0" stroke="none" />
          <path d="M 40 7 L 47 4.2 L 55 7 L 47 9.8 Z" />
        </g>
      </svg>
    </div>
  );
}

function ProjectStickerButton({
  item,
  index,
  isActive,
  onSelect,
}: {
  item: Project;
  index: number;
  isActive: boolean;
  onSelect: () => void;
}) {
  const preset = STICKER_PRESENTATION[index % STICKER_PRESENTATION.length];

  const style = {
    gridColumn: preset.col,
    "--sticker-x": preset.x,
    "--sticker-y": preset.y,
    "--sticker-rotation": `${preset.rotation}deg`,
    "--sticker-hover-rotation": `${preset.hoverRot}deg`,
    "--sticker-active-rotation": `${preset.activeRot}deg`,
    "--sticker-base-scale": String(preset.scale),
  } as CSSProperties;

  return (
    <button
      type="button"
      className="project-sticker-button"
      style={style}
      data-active={isActive ? "true" : "false"}
      aria-pressed={isActive}
      aria-label={`Select ${item.title}`}
      onClick={onSelect}
    >
      <span className="project-sticker-motion">
        <Image
          src={item.stickerSrc}
          alt=""
          width={420}
          height={260}
          unoptimized
          draggable={false}
          className="project-sticker-image"
        />
      </span>
    </button>
  );
}

export default function ProjectShowcase({
  variant = "section",
}: {
  variant?: "hero" | "section";
}) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const activeIndex = activeSlug
    ? projects.findIndex((item) => item.slug === activeSlug)
    : -1;
  const project = activeIndex >= 0 ? projects[activeIndex] : null;
  const indexCode = project ? String(activeIndex + 1).padStart(2, "0") : "--";
  const totalCode = String(projects.length).padStart(2, "0");
  const institution = project
    ? project.client ?? "Universitas Airlangga"
    : "SELECT A PROJECT";
  const techList = project?.technologies?.length ? project.technologies : [];

  const handleSelect = (slug: string) => {
    if (slug === activeSlug) return;
    setActiveSlug(slug);
    setIsFlipped(false);
  };

  return (
    <div className={`ps-showcase ps-showcase--${variant}`}>
      {/* Center / Main Flip Card Showcase (~51% viewport) */}
      <div className="ps-main">
        <header className="ps-header" aria-live="polite" aria-atomic="true">
          <div className="ps-counter">
            <span className="ps-counter-active">{indexCode}</span>
            <span className="ps-counter-slash" aria-hidden="true">/</span>
            <span className="ps-counter-total">{totalCode}</span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.h2
              key={project ? project.slug : "idle"}
              className={`ps-title${project ? "" : " ps-title--idle"}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {project ? project.title : "Selected Projects"}
            </motion.h2>
          </AnimatePresence>

          <p className="ps-institution">{institution}</p>
          <div className="ps-header-rule" aria-hidden="true" />
        </header>

        {/* Dominant Hero Flip Card Pane — Expedition 33 Painterly Obsidian Frame */}
        <div className="ps-card-stage">
          <FlipCard
            flipped={isFlipped}
            onFlipChange={setIsFlipped}
            disabled={!project}
            front={
              <div className={`ps-e33-face ps-card-front${project ? " is-active" : " is-idle"}`}>
                <ExpeditionCardFrame />
                <div className="ps-e33-inner">
                  <AnimatePresence mode="wait" initial={false}>
                    {project && project.image ? (
                      <motion.div
                        key={project.slug}
                        className="ps-card-media"
                        initial={{ opacity: 0, scale: 0.985 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.99 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Image
                          src={project.image}
                          alt={`${project.title} preview`}
                          fill
                          sizes="(max-width: 1080px) 92vw, 760px"
                          className="ps-card-img"
                          draggable={false}
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="idle-pane"
                        className="ps-card-idle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.24 }}
                      >
                        <p className="ps-idle-kicker">
                          <ExpeditionHeading text="Select A Project" />
                        </p>
                        <span className="ps-idle-ornament" aria-hidden="true">
                          <svg className="ps-idle-filigree" viewBox="0 0 58 14">
                            <g fill="none" stroke="#CDB07D" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M 3 7 L 11 4.2 L 18 7 L 11 9.8 Z" />
                              <path d="M 18 7 L 40 7" />
                              <path d="M 29 2.6 L 33.4 7 L 29 11.4 L 24.6 7 Z" fill="#141210" />
                              <circle cx="29" cy="7" r="1.15" fill="#E3CCA0" stroke="none" />
                              <path d="M 40 7 L 47 4.2 L 55 7 L 47 9.8 Z" />
                            </g>
                          </svg>
                        </span>
                        <p className="ps-idle-copy">
                          Choose a project sticker to reveal its preview and architecture.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            }
            back={
              <div className="ps-e33-face ps-card-back">
                <ExpeditionCardFrame />
                {project ? (
                  <div className="ps-back-layout">
                    <div className="ps-back-top">
                      <section className="ps-back-section">
                        <h3 className="ps-back-label">
                          <ExpeditionHeading text="Contribution" />
                        </h3>
                        <p className="ps-back-copy">{project.contribution}</p>
                      </section>

                      <div className="ps-back-vrule" aria-hidden="true" />

                      <section className="ps-back-section">
                        <h3 className="ps-back-label">
                          <ExpeditionHeading text="Problem" />
                        </h3>
                        <p className="ps-back-copy">{project.problem}</p>
                      </section>
                    </div>

                    <ExpeditionFiligreeDivider />

                    <section className="ps-back-section ps-back-section--tech">
                      <h3 className="ps-back-label">
                        <ExpeditionHeading text="Tech Stack" />
                      </h3>
                      <TechStackBadges items={techList} />
                    </section>
                  </div>
                ) : null}
              </div>
            }
            axis="y"
            flipOnClick={Boolean(project)}
            draggable={Boolean(project)}
            dragDistance={0}
            tilt
            tiltMax={7}
            glare
            glareOpacity={0.14}
            hoverScale={1.01}
            perspective={1150}
            stiffness={170}
            damping={21}
            width={760}
            height={465}
            radius={4}
            background="#111112"
            color="#EDE5D6"
            shadow
            shadowColor="#000000"
            shadowOpacity={0.62}
            ariaLabel={
              !project
                ? "Project showcase idle — select a project sticker to activate"
                : isFlipped
                  ? `Flip ${project.title} back to preview`
                  : `Flip ${project.title} to inspect technical details`
            }
            className="ps-flip-card"
          />
        </div>

        {/* Lower Actions Bar (Case Study + Inspect) */}
        <div className="ps-lower">
          <div className="ps-actions-bar">
            {project ? (
              <PageTransitionLink href={`/projects/${project.slug}`} className="ps-action-link">
                <span>Case Study</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </PageTransitionLink>
            ) : (
              <span className="ps-action-link ps-action-link--muted" aria-hidden="true">
                Case Study ↗
              </span>
            )}

            <button
              type="button"
              className="ps-action-link"
              disabled={!project}
              aria-pressed={isFlipped}
              onClick={() => setIsFlipped((current) => !current)}
            >
              <span>{isFlipped ? "Back to Preview" : "Inspect"}</span>
              <RotateCw size={12} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Right Curated 3D Pixel Sticker Cluster (~26% viewport) */}
      <nav className="ps-stickers" aria-label="Select project">
        {projects.map((item, index) => (
          <ProjectStickerButton
            key={item.slug}
            item={item}
            index={index}
            isActive={item.slug === activeSlug}
            onSelect={() => handleSelect(item.slug)}
          />
        ))}
      </nav>
    </div>
  );
}
