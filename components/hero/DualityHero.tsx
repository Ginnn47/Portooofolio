"use client";

import { withBasePath } from "@/lib/utils";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import OptionWheel from "@/components/ui/OptionWheel";
import PageTransitionLink from "@/components/navigation/PageTransitionLink";
import Dither from "@/components/ui/Dither";
import { EXPEDITION_DITHER_PALETTE, ExpeditionFiligree, ExpeditionHeading } from "@/components/ui/ExpeditionChrome";
import FlowGallery, { type FlowGalleryItem } from "@/components/ui/FlowGallery";
import LivingArchive from "@/components/hero/LivingArchive";
import Lanyard from "@/components/ui/Lanyard";
import ProjectShowcase from "@/components/projects/ProjectShowcase";
import { CORE_AREAS, EXPERIENCE_ROLES } from "@/lib/profile-data";

const HERO_FLOW_ITEMS: readonly FlowGalleryItem[] = [
  { src: withBasePath("/images/hero/flow-gallery/01-gelora-bung-tomo.jpg"), title: "Gelora Bung Tomo · Surabaya" },
  { src: withBasePath("/images/hero/flow-gallery/02-wisuda-263.jpg"), title: "UNAIR Wisuda 263 · Cum Laude" },
  { src: withBasePath("/images/hero/flow-gallery/03-graduation-squad.jpg"), title: "Information Systems Cohort" },
  { src: withBasePath("/images/hero/flow-gallery/04-cafe-mirror.jpg"), title: "Coffee & Late Builds" },
  { src: withBasePath("/images/hero/flow-gallery/05-graduation-day.jpg"), title: "Graduation Day · UNAIR" },
  { src: withBasePath("/images/hero/flow-gallery/06-unair-emblem.jpg"), title: "Almamater · Universitas Airlangga" },
  { src: withBasePath("/images/hero/flow-gallery/07-skom-sash.jpg"), title: "B.Sc. Information Systems" },
  { src: withBasePath("/images/hero/flow-gallery/08-stadium-candid.jpg"), title: "Matchday Energy · GBT" },
  { src: withBasePath("/images/hero/flow-gallery/09-fst-medals.jpg"), title: "FST Airlangga · Brotherhood" },
  { src: withBasePath("/images/hero/flow-gallery/10-community-batik.jpg"), title: "Community & Fieldwork" },
  { src: withBasePath("/images/hero/flow-gallery/11-unair-blazer.jpg"), title: "Universitas Airlangga · Blazer" },
  { src: withBasePath("/images/hero/flow-gallery/12-man2-best-graduate.jpg"), title: "MAN 2 Nganjuk · Best Graduate" },
  { src: withBasePath("/images/hero/flow-gallery/13-graduation-portrait.jpg"), title: "Bachelor Thesis · UNAIR" },
  { src: withBasePath("/images/hero/flow-gallery/14-himsi-upgrading.jpg"), title: "HIMSI HRD · Upgrading 2.0" },
  { src: withBasePath("/images/hero/flow-gallery/15-ptpn-regional5.jpg"), title: "PTPN I Regional 5 · Field" },
  { src: withBasePath("/images/hero/flow-gallery/16-field-operations.jpg"), title: "Cohort & Celebration" },
  { src: withBasePath("/images/hero/flow-gallery/17-leadership-forum.jpg"), title: "Student Leadership · Forum" },
  { src: withBasePath("/images/hero/flow-gallery/18-pointer-2025.jpg"), title: "POINTER 2025 · Field Coordinator" },
  { src: withBasePath("/images/hero/flow-gallery/19-blm-pewira.jpg"), title: "BLM FST · PEWIRA Yudisium I" },
];

const MODES = ["overview", "projects", "archive", "profile"] as const;
const LABELS = ["Whoiam?", "Projects", "Recent do", "Moreaboutme"];
// Repeat the 4-mode cycle once so the wheel fills a wider 6+ slot arc seamlessly without skipping any mode.
const WHEEL_ITEMS = [...LABELS, ...LABELS];
const SWITCH_PHRASES = [
  "Software Development.",
  "Data & Analytics.",
  "Artificial Intelligence.",
  "Enterprise Systems.",
];

function SwitchHeaderText() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % SWITCH_PHRASES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  const phrase = SWITCH_PHRASES[index];

  return (
    <div className="head-spine-shell head-spine-shell--gallery">
      <div className="head-whoiam-block head-whoiam-block--overlay">
        <EyesightPaintedBanner />

        <div className="head-whoiam-overlay-copy">
          <div className="head-whoiam-lead-col">
            <p className="head-name-lead">
              <ExpeditionHeading text="The name is" />
            </p>
          </div>

          <h1 className="head-serif-title head-serif-title--whoiam" aria-label="The name is Afrizal Haykal.">
            <span className="head-name-main">
              <ExpeditionHeading text="Afrizal Haykal." />
            </span>
          </h1>

          <div className="head-whoiam-divider" aria-hidden="true">
            <span className="head-whoiam-rule head-whoiam-rule--left" />
            <ExpeditionFiligree className="e33-divider head-whoiam-filigree" withLine={false} />
            <span className="head-whoiam-rule" />
          </div>

          <div className="head-intersection-block">
            <p className="head-role-kicker">BUILDING AT THE INTERSECTION OF</p>
            <p className="head-role-switch-line" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`${index}-${phrase}`}
                  className="head-role-switch"
                  initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ExpeditionHeading text={phrase} />
                </motion.span>
              </AnimatePresence>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function EyesightPaintedBanner() {
  return (
    <figure className="head-eyesight-stage">
      <div className="head-eyesight-frame">
        <FlowGallery
          items={HERO_FLOW_ITEMS}
          tileWidth={168}
          gap={12}
          borderRadius={7}
          curvature={0.88}
          speed={14}
          smudge={1.08}
          brushSize={86}
          hoverDelay={280}
          lift={52}
          fade={0.13}
          grayscale
          dark
          className="head-eyesight-flow"
        />

        {/* A4 Modern Fine-Art Exhibition Double Mat + Brass L-Brackets */}
        <svg
          className="head-eyesight-mat-svg"
          viewBox="0 0 960 580"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect x="1" y="1" width="958" height="578" rx="3" fill="none" stroke="rgba(232,202,138,0.52)" strokeWidth="1.2" />
          <rect x="13" y="13" width="934" height="554" rx="2" fill="none" stroke="rgba(232,202,138,0.2)" strokeWidth="0.9" />
          <g stroke="#f0d594" strokeWidth="2.4" fill="none">
            <path d="M 1 34 L 1 1 L 34 1" />
            <path d="M 926 1 L 959 1 L 959 34" />
            <path d="M 1 546 L 1 579 L 34 579" />
            <path d="M 926 579 L 959 579 L 959 546" />
          </g>
        </svg>
      </div>

      <figcaption className="head-eyesight-corners">
        <span className="head-eyesight-corner-hint">
          <span aria-hidden="true">✦</span>
          <span>BRUSH TO SMUDGE</span>
        </span>
        <span className="head-eyesight-corner-hint">
          <span>HOVER TO LIFT</span>
          <span aria-hidden="true">✦</span>
        </span>
      </figcaption>
    </figure>
  );
}

const WHEEL_PRESETS = {
  desktop: { fontSize: 1.55, spacing: 1.55, inset: 74, diameter: 740, heightRatio: 0.22, tilt: 18, textRotation: 11, curve: 0.52 },
  tablet: { fontSize: 1.28, spacing: 1.45, inset: 56, diameter: 560, heightRatio: 0.24, tilt: 18, textRotation: 11, curve: 0.5 },
  mobile: { fontSize: 1.0, spacing: 1.35, inset: 36, diameter: 360, heightRatio: 0.28, tilt: 16, textRotation: 10, curve: 0.48 },
} as const;

export default function DualityHero() {
  const [mode, setMode] = useState<(typeof MODES)[number]>("overview");
  const [viewport, setViewport] = useState<keyof typeof WHEEL_PRESETS>("desktop");

  useEffect(() => {
    const mqMobile = window.matchMedia("(max-width: 767px)");
    const mqTablet = window.matchMedia("(max-width: 1080px)");
    const sync = () => {
      setViewport(mqMobile.matches ? "mobile" : mqTablet.matches ? "tablet" : "desktop");
    };
    const rafId = requestAnimationFrame(sync);
    mqMobile.addEventListener("change", sync);
    mqTablet.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(rafId);
      mqMobile.removeEventListener("change", sync);
      mqTablet.removeEventListener("change", sync);
    };
  }, []);

  const wheel = WHEEL_PRESETS[viewport];

  return (
    <header className="living-head" id="top" aria-label="Interactive portfolio">
      <div className="living-head-dither" aria-hidden="true">
        <Dither
          waveColor="#F4EFE6"
          backgroundColor="#540912"
          palette={EXPEDITION_DITHER_PALETTE}
          scrollParallax={140}
          ditherMode="bayer"
          colorNum={4}
          pixelSize={2}
          waveSpeed={0.05}
          waveFrequency={3}
          waveAmplitude={0.48}
          mouseEffect="ripple"
          mouseRadius={0.12}
          scale={1}
          contrast={1.22}
          brightness={-0.06}
          mouseStrength={1.05}
          trail={0.5}
          enableMouseInteraction
          clickRipple
          intro
          disableAnimation={false}
        />
      </div>

      {mode === "projects" && <div className="head-projects-atmosphere" aria-hidden="true" />}
      {mode === "profile" && <div className="head-profile-atmosphere" aria-hidden="true" />}

      <aside className="head-wheel-dock" aria-label="Section switcher">
        <OptionWheel
          items={WHEEL_ITEMS}
          defaultSelected={0}
          onChange={(index) => setMode(MODES[index % MODES.length])}
          textColor="#b8b0a1"
          activeColor="#E8DFCE"
          fontSize={wheel.fontSize}
          spacing={wheel.spacing}
          inset={wheel.inset}
          diameter={wheel.diameter}
          heightRatio={wheel.heightRatio}
          tilt={wheel.tilt}
          textRotation={wheel.textRotation}
          maxVisible={5}
          curve={wheel.curve}
          blur={0}
          fade={0.22}
          minOpacity={0.3}
          smoothing={120}
          loop
        />
      </aside>

      <div className="living-head-frame">
        <div
          className={`head-stage${mode === "overview" ? " head-stage--minimal" : ""}`}
          key={mode}
          id="head-panel"
          role="region"
          aria-label={`${LABELS[MODES.indexOf(mode)]} content`}
        >
          {mode === "overview" && (
            <div className="head-overview-minimal">
              <SwitchHeaderText />
            </div>
          )}

          {mode === "projects" && <ProjectShowcase variant="hero" />}

          {mode === "archive" && <LivingArchive />}

          {mode === "profile" && (
            <div className="head-grid head-grid--profile">
              <div className="head-sheet head-profile-top">
                <p className="head-eyebrow">IV · PERSONAL DOSSIER</p>
                <h2 className="head-panel-serif" aria-label="A Generalist Connecting the Dots.">
                  <span className="head-profile-title-line"><ExpeditionHeading text="A Generalist" /></span>
                  <span className="head-profile-title-line"><ExpeditionHeading text="Connecting" /></span>
                  <span className="head-profile-title-line"><ExpeditionHeading text="the Dots." /></span>
                </h2>
                <p className="head-brief-text">
                  B.Sc. Information Systems, Airlangga University · Cum Laude (3.61 / 4.00).
                  <br />
                  Bridging data analytics, enterprise systems, and software craft.
                </p>
              </div>

              <div className="head-lanyard-col">
                <Lanyard
                  name="Afrizal Haykal"
                  role="Software · Data · AI · Systems"
                  affiliation="B.Sc. Information Systems · UNAIR '26"
                  idCode="PASS / 01"
                  stripLabel="EXPEDITION HOLO · CUM LAUDE 3.61"
                  monogram="AH"
                  photoSrc={withBasePath("/images/profile/afrizal-painted-portrait.jpg")}
                />
              </div>

              <div className="head-sheet head-profile-details">
                <ExpeditionFiligree className="e33-divider head-profile-filigree" />
                <ul className="dotted-leader-list" aria-label="Experience summary">
                  {EXPERIENCE_ROLES.map((item) => (
                    <li key={item.role} className="dotted-leader-row">
                      <span className="dotted-leader-left">{item.role}</span>
                      <span className="dotted-leader-dots" aria-hidden="true" />
                      <span className="dotted-leader-right">{item.org}</span>
                    </li>
                  ))}
                </ul>

                <div className="head-profile-chips" aria-label="Core areas">
                  {CORE_AREAS.map((area) => (
                    <span key={area} className="head-profile-chip">{area}</span>
                  ))}
                </div>

                <div className="head-profile-cta-row">
                  <PageTransitionLink href="/profile#skill-tree" className="head-profile-cta">
                    <span>Open Full Profile &amp; Skill Tree</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </PageTransitionLink>
                  <span className="head-profile-chip head-profile-chip--lang" aria-label="Languages: Indonesian, English, Javanese, Arabic">
                    ID · EN · JV · AR
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
