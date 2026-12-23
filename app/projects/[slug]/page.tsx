import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PageTransitionLink from "@/components/navigation/PageTransitionLink";
import ProjectVisualZoom from "@/components/projects/ProjectVisualZoom";
import Dither from "@/components/ui/Dither";
import { EXPEDITION_DITHER_PALETTE, ExpeditionFiligree, ExpeditionFrame, ExpeditionHeading } from "@/components/ui/ExpeditionChrome";
import { TechStackBadges } from "@/components/projects/TechStackIcons";
import { projects } from "@/lib/projects/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: `${project.title} — Mohammad Afrizal Haykal Kusuma`,
    description: project.problem,
  };
}

export default async function ProjectCasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const currentIndex = projects.findIndex((item) => item.slug === slug);
  if (currentIndex === -1) notFound();

  const project = projects[currentIndex];
  const number = String(currentIndex + 1).padStart(2, "0");
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];

  const metaRows = [
    { label: "CLIENT", value: project.client },
    { label: "ROLE", value: project.role },
    { label: "CATEGORY", value: project.category },
    { label: "TOOLS", value: project.technologies?.join(" · ") },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  return (
    <main id="main-content" className="case-page">
      <header className="case-hero">
        <div className="case-hero-dither" aria-hidden="true">
          <Dither
            waveColor="#F4EFE6"
            backgroundColor="#540912"
            palette={EXPEDITION_DITHER_PALETTE}
            scrollParallax={80}
            ditherMode="bayer"
            colorNum={4}
            pixelSize={1}
            waveSpeed={0.055}
            waveFrequency={3}
            waveAmplitude={0.3}
            mouseEffect="ripple"
            mouseRadius={0.3}
            brightness={0.04}
            mouseStrength={0.8}
          />
        </div>

        <div className="paper-container case-hero-inner">
          <PageTransitionLink href="/#projects" className="case-back-link">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Selected Work</span>
          </PageTransitionLink>

          <div className="case-hero-card e33-surface-panel">
            <ExpeditionFrame />
            <div className="case-hero-card-inner">
              <p className="head-eyebrow case-eyebrow">
                <span>CASE {number} / {String(projects.length).padStart(2, "0")}</span>
                <span className="case-eyebrow-gem" aria-hidden="true">◇</span>
                <span>{project.category}</span>
              </p>
              <h1 className="case-serif-title">{project.title}</h1>
              <ExpeditionFiligree className="e33-divider case-hero-filigree" />
              <p className="case-hero-lead">{project.problem}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="paper-container case-body">
        {project.image && (
          <ProjectVisualZoom
            src={project.image}
            alt={`${project.title} project visual`}
            title={project.title}
            eyebrow={`CASE ${number} · VISUAL`}
          />
        )}

        <div className="case-content-grid" data-reveal>
          <div className="case-narrative e33-surface-panel">
            <ExpeditionFrame />
            <div className="case-narrative-inner">
              <section className="case-summary-trio" aria-label="Project summary">
                <div className="case-summary-block">
                  <p className="case-e33-label">
                    <ExpeditionHeading text="The Problem" />
                  </p>
                  <p>{project.problem}</p>
                </div>
                <div className="case-summary-block">
                  <p className="case-e33-label">
                    <ExpeditionHeading text="My Contribution" />
                  </p>
                  <p>{project.contribution}</p>
                </div>
                <div className="case-summary-block">
                  <p className="case-e33-label">
                    <ExpeditionHeading text="Outcome" />
                  </p>
                  <p>{project.outcome}</p>
                </div>
              </section>

              <ExpeditionFiligree className="e33-divider case-section-filigree" />

              {project.description?.length ? (
                <section className="case-deep-copy" aria-label="Full case narrative">
                  <p className="case-e33-label">
                    <ExpeditionHeading text="Case Notes" />
                  </p>
                  {project.description.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </section>
              ) : null}

              {project.technologies?.length ? (
                <>
                  <ExpeditionFiligree className="e33-divider case-section-filigree" />
                  <section className="case-tech-block" aria-label="Project tech stack">
                    <p className="case-e33-label">
                      <ExpeditionHeading text="Tech Stack" />
                    </p>
                    <TechStackBadges items={project.technologies} />
                  </section>
                </>
              ) : null}
            </div>
          </div>

          <aside className="case-meta-aside e33-surface-panel" aria-label="Project details">
            <ExpeditionFrame compact />
            <div className="case-meta-inner">
              <p className="case-e33-label">
                <ExpeditionHeading text="Specifications" />
              </p>
              <ExpeditionFiligree className="e33-divider case-meta-filigree" />
              <dl className="case-meta-list">
                {metaRows.map((row) => (
                  <div key={row.label} className="case-meta-row">
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>

        <nav className="case-pager" data-reveal aria-label="Browse other projects">
          <PageTransitionLink href={`/projects/${prevProject.slug}`} className="case-pager-link">
            <span className="paper-mono-label">
              <ArrowLeft size={12} aria-hidden="true" /> PREVIOUS ARTIFACT
            </span>
            <span className="case-pager-title">
              <ExpeditionHeading text={prevProject.title} />
            </span>
          </PageTransitionLink>

          <span className="case-pager-ornament" aria-hidden="true">◇ ◆ ◇</span>

          <PageTransitionLink
            href={`/projects/${nextProject.slug}`}
            className="case-pager-link case-pager-link--next"
          >
            <span className="paper-mono-label">
              NEXT ARTIFACT <ArrowRight size={12} aria-hidden="true" />
            </span>
            <span className="case-pager-title">
              <ExpeditionHeading text={nextProject.title} />
            </span>
          </PageTransitionLink>
        </nav>
      </div>
    </main>
  );
}
