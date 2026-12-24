"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { withBasePath } from "@/lib/utils";
import { ExpeditionFiligree } from "@/components/ui/ExpeditionChrome";
import {
  CORE_AREAS,
  EXPERIENCE_ROLES,
  INTERESTS,
  ORGANIZATIONS,
} from "@/lib/profile-data";

const EASE_FLOW: [number, number, number, number] = [0.42, 0, 0.22, 1];
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function ProfileDossier() {
  const stageRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [openedByMotion, setOpenedByMotion] = useState(false);
  const isOpen = Boolean(reduceMotion) || openedByMotion;

  useEffect(() => {
    if (reduceMotion) return;

    const stage = stageRef.current;
    if (!stage) return;

    let openTimer: number | null = null;
    const clearTimer = () => {
      if (openTimer !== null) {
        window.clearTimeout(openTimer);
        openTimer = null;
      }
    };

    // Open automatically as the dossier slides cleanly into view; fold back shut only when scrolled well above it
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          clearTimer();
          openTimer = window.setTimeout(() => setOpenedByMotion(true), 120);
        } else if (entry.boundingClientRect.top > window.innerHeight * 0.92) {
          clearTimer();
          setOpenedByMotion(false);
        }
      },
      { threshold: 0.02, rootMargin: "0px 0px -14% 0px" },
    );
    observer.observe(stage);

    // Also open immediately right as Hero CTA ("Open Full Profile & Skill Tree") or nav Profile glides here
    const handleForceOpen = () => {
      clearTimer();
      openTimer = window.setTimeout(() => setOpenedByMotion(true), 320);
    };
    window.addEventListener("portfolio:open-dossier", handleForceOpen);

    return () => {
      clearTimer();
      observer.disconnect();
      window.removeEventListener("portfolio:open-dossier", handleForceOpen);
    };
  }, [reduceMotion]);

  const rows = [
    {
      id: "dossier-exp-label",
      label: "Experience",
      body: (
        <div className="dossier-row-body">
          {EXPERIENCE_ROLES.map((item) => (
            <div className="dossier-entry" key={item.role}>
              <span className="dossier-entry-org">{item.org}</span>
              <span className="dossier-entry-role">
                {item.role}
                {item.division ? <small>{item.division}</small> : null}
              </span>
              <span className="dossier-entry-period">{item.period}</span>
            </div>
          ))}
          <p className="dossier-footnote">
            10+ assigned freelance projects · 5+ certifications across data, web &amp; leadership.
          </p>
        </div>
      ),
    },
    {
      id: "dossier-edu-label",
      label: "Education",
      body: (
        <div className="dossier-row-body">
          <div className="dossier-entry">
            <span className="dossier-entry-org">Airlangga University</span>
            <span className="dossier-entry-role">
              B.Sc. Information Systems · Cum Laude (GPA 3.61 / 4.00)
              <small>Thesis: ATL Assessment System (Fuzzy AHP) for Cita Hati Christian School</small>
            </span>
            <span className="dossier-entry-period">2026</span>
          </div>
          <div className="dossier-entry">
            <span className="dossier-entry-org">MAN 2 Nganjuk</span>
            <span className="dossier-entry-role">
              Natural Sciences · Best Graduate
              <small>Top 10 Provincial Representative — Chemistry Olimpiade Siswa Nasional 2023</small>
            </span>
            <span className="dossier-entry-period">2023</span>
          </div>
        </div>
      ),
    },
    {
      id: "dossier-org-label",
      label: "Leadership",
      body: (
        <div className="dossier-row-body">
          {ORGANIZATIONS.map((item) => {
            const [roleTitle, orgName] = item.split(" — ");
            return (
              <div className="dossier-entry dossier-entry--two" key={item}>
                <span className="dossier-entry-org">{orgName ?? roleTitle}</span>
                <span className="dossier-entry-role">{orgName ? roleTitle : ""}</span>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      id: "dossier-areas-label",
      label: "Core Areas",
      body: (
        <p className="dossier-inline-stream">
          {CORE_AREAS.map((area, idx) => (
            <span key={area}>
              {area}
              {idx < CORE_AREAS.length - 1 ? <i className="dossier-sep" aria-hidden="true"> · </i> : null}
            </span>
          ))}
        </p>
      ),
    },
    {
      id: "dossier-cert-label",
      label: "Credentials",
      body: (
        <p className="dossier-inline-stream">
          <span>Cisco</span>
          <i className="dossier-sep" aria-hidden="true"> · </i>
          <span>ESP</span>
          <i className="dossier-sep" aria-hidden="true"> · </i>
          <span>Leadership Programs</span>
          <i className="dossier-sep" aria-hidden="true"> · </i>
          <span>Indonesian · English · Javanese · Arabic</span>
        </p>
      ),
    },
    {
      id: "dossier-int-label",
      label: "Interests",
      body: (
        <p className="dossier-inline-stream">
          {INTERESTS.map((interest, idx) => (
            <span key={interest}>
              {interest}
              {idx < INTERESTS.length - 1 ? <i className="dossier-sep" aria-hidden="true"> · </i> : null}
            </span>
          ))}
        </p>
      ),
    },
  ];

  return (
    <section
      className="dossier-editorial"
      data-profile-section
      aria-labelledby="dossier-headline"
    >
      <div className="paper-container dossier-container">
        <header className="dossier-header">
          <p className="dossier-kicker">Profile</p>
          <h2 className="dossier-headline" id="dossier-headline" data-profile-title>
            A Generalist, <em>connecting the dots.</em>
          </h2>
          <ExpeditionFiligree className="e33-divider dossier-header-filigree" />
        </header>

        {/* Closed-to-Open Automatic Motion-Slide Folio Stage (opens on scroll entry or Hero CTA) */}
        <div
          ref={stageRef}
          className={`dossier-folio-stage${isOpen ? " is-open" : ""}`}
          data-dossier-open={isOpen ? "true" : "false"}
        >
          {/* Matte Obsidian Bi-Fold Cover Leaves — part smoothly outward when triggered */}
          <div className="dossier-shutter" aria-hidden="true">
            <div className="dossier-shutter-leaf dossier-shutter-leaf--left">
              <span className="dossier-shutter-label">Mohammad Afrizal</span>
            </div>
            <span className="dossier-shutter-seam" />
            <div className="dossier-shutter-leaf dossier-shutter-leaf--right">
              <span className="dossier-shutter-label">Surabaya · ID</span>
            </div>
          </div>

          <div className="dossier-folio-content">
            {/* Minimalist 2-Column Editorial Bio + Painted-Veil Curtain Portrait */}
            <div className="dossier-bio-grid">
              <figure className="dossier-portrait-wrap">
                <span className="dossier-portrait-brush" aria-hidden="true" />
                <motion.div
                  className="dossier-portrait-frame"
                  initial={false}
                  animate={isOpen ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0.25, y: 20, scale: 0.96 }}
                  transition={{ duration: 0.72, delay: isOpen ? 0.14 : 0, ease: EASE_FLOW }}
                >
                  <span className="dossier-handle dossier-handle--tl" aria-hidden="true" />
                  <span className="dossier-handle dossier-handle--tr" aria-hidden="true" />
                  <span className="dossier-handle dossier-handle--bl" aria-hidden="true" />
                  <span className="dossier-handle dossier-handle--br" aria-hidden="true" />
                  <motion.div
                    className="dossier-portrait-curtain"
                    initial={false}
                    animate={
                      isOpen
                        ? { clipPath: "inset(0% 0% 0% 0%)" }
                        : { clipPath: "inset(100% 0% 0% 0%)" }
                    }
                    transition={{ duration: 0.86, delay: isOpen ? 0.16 : 0, ease: EASE_FLOW }}
                  >
                    <motion.div
                      initial={false}
                      animate={isOpen ? { scale: 1 } : { scale: 1.12 }}
                      transition={{ duration: 0.96, delay: isOpen ? 0.16 : 0, ease: EASE_OUT }}
                    >
                      <Image
                        src={withBasePath("/images/profile/afrizal-dossier-gbt.jpg")}
                        alt="Mohammad Afrizal Haykal Kusuma at Gelora Bung Tomo"
                        width={690}
                        height={920}
                        sizes="(max-width: 767px) 72vw, 260px"
                        className="dossier-portrait-img"
                      />
                    </motion.div>
                  </motion.div>
                </motion.div>
              </figure>

              <motion.div
                className="dossier-narrative"
                initial={false}
                animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
                transition={{ duration: 0.7, delay: isOpen ? 0.22 : 0, ease: EASE_OUT }}
              >
                <p>
                  Hi! I&apos;m <strong>Mohammad Afrizal Haykal Kusuma</strong> — an Information Systems graduate from
                  Airlangga University <em>(Cum Laude, GPA 3.61 / 4.00)</em>.
                </p>
                <p>
                  I work across data analytics, software development, and business process digitalization. Turning messy
                  operational questions into clear, dependable digital systems is where I feel most at home.
                </p>
                <p>
                  From internal operational dashboards at PTPN I Regional 5 and 10+ freelance web builds with
                  RumahDeveloper IDN to my Fuzzy AHP bachelor thesis and 20+ student leadership programs, I love
                  bridging people, data, and software craft.
                </p>
                <p>Want to build something meaningful together? Let me know.</p>

                <nav className="dossier-inline-links" aria-label="Direct links">
                  <a href="mailto:affurijalhaikal@gmail.com">affurijalhaikal@gmail.com</a>
                  <span aria-hidden="true">·</span>
                  <a href="https://github.com/ginnn47" target="_blank" rel="noreferrer">github</a>
                  <span aria-hidden="true">·</span>
                  <a href="https://www.linkedin.com/in/m-afrizal-haykal-kusuma/" target="_blank" rel="noreferrer">linkedin</a>
                  <span aria-hidden="true">·</span>
                  <a
                    href="#skill-tree"
                    onClick={(event) => {
                      const target = document.getElementById("skill-tree");
                      if (!target) return;
                      event.preventDefault();
                      window.dispatchEvent(new CustomEvent("portfolio:scroll-to", { detail: "#skill-tree" }));
                    }}
                  >
                    skill tree ↓
                  </a>
                </nav>
              </motion.div>
            </div>

            {/* Minimalist Tabular Ledger Rows */}
            <div className="dossier-ledger">
              {rows.map((row, idx) => (
                <motion.section
                  key={row.id}
                  className="dossier-row"
                  aria-labelledby={row.id}
                  initial={false}
                  animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                  transition={{
                    duration: 0.56,
                    delay: isOpen ? 0.28 + idx * 0.055 : 0,
                    ease: EASE_OUT,
                  }}
                >
                  <h3 className="dossier-row-label" id={row.id}>
                    {row.label}
                  </h3>
                  {row.body}
                </motion.section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
