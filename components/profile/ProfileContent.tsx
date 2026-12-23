import Image from "next/image";
import { withBasePath } from "@/lib/utils";
import ExpeditionSkillTree from "@/components/profile/ExpeditionSkillTree";
import ProfileMotion from "@/components/profile/ProfileMotion";
import ProfileStickers, { ContactStickerPortrait } from "@/components/profile/ProfileStickers";
import ScrollReveal from "@/components/ScrollReveal";
import Dither from "@/components/ui/Dither";
import { EXPEDITION_DITHER_PALETTE, ExpeditionFiligree, ExpeditionFrame, ExpeditionHeading } from "@/components/ui/ExpeditionChrome";
import Folder, { FolderGroup } from "@/components/ui/Folder";
import FolderFloat from "@/components/ui/FolderFloat";
import {
  CORE_AREAS,
  CV_QUICK_FACTS,
  EXPERIENCE_ROLES,
  INTERESTS,
  ORGANIZATIONS,
  PHOTO_ARCHIVES,
  type PhotoArchiveNumber,
} from "@/lib/profile-data";

function PhotoArchive({
  number,
  floatDelay = 0,
}: {
  number: PhotoArchiveNumber;
  floatDelay?: number;
}) {
  const archive = PHOTO_ARCHIVES.find((item) => item.number === number) ?? PHOTO_ARCHIVES[0];

  return (
    <aside className="profile-photo-archive" aria-label={`Photo archive ${number}: ${archive.title}`}>
      <div className="profile-photo-archive-head">
        <p className="profile-photo-archive-label">ARCHIVE / {number}</p>
        <span className="profile-photo-archive-sub">{archive.subtitle}</span>
      </div>
      <h3 className="profile-photo-archive-title">{archive.title}</h3>
      <div className="profile-photo-folder-stage">
        <FolderFloat delaySeconds={floatDelay} amplitudePx={6}>
          <Folder
            folderId={number}
            color="#7a0b0b"
            size={1.6}
            galleryLinks={archive.photos}
            stories={archive.stories}
            archiveLabel={`ARCHIVE ${number} · ${archive.title.toUpperCase()}`}
            className="profile-photo-folder"
            items={archive.photos.map((src, index) => (
              <Image
                key={src}
                src={src}
                alt={`Foto ${index + 1} di arsip ${archive.title}`}
                fill
                sizes="(max-width: 767px) 85vw, 340px"
                className="profile-photo-folder-image"
              />
            ))}
          />
        </FolderFloat>
      </div>
    </aside>
  );
}

type ContactIconName = "email" | "phone" | "github" | "linkedin" | "instagram" | "spotify";

function ContactIcon({ name }: { name: ContactIconName }) {
  const shared = {
    "aria-hidden": true as const,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "email":
      return <svg {...shared}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
    case "phone":
      return <svg {...shared}><path d="M7 3h3l1.5 4-2 1.5a15 15 0 0 0 6 6l1.5-2 4 1.5v3c0 1.1-.9 2-2 2A16 16 0 0 1 5 5c0-1.1.9-2 2-2Z" /></svg>;
    case "github":
      return <svg {...shared}><path d="M9 19c-4.4 1.4-4.4-2.2-6.2-2.7M15 21v-3.5a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6A4.7 4.7 0 0 0 18.4 6a4.3 4.3 0 0 0-.1-3.2S17.2 2.5 15 4a12.5 12.5 0 0 0-6 0C6.8 2.5 5.7 2.8 5.7 2.8A4.3 4.3 0 0 0 5.6 6a4.7 4.7 0 0 0-1.3 3.2c0 4.7 2.8 5.7 5.5 6A3 3 0 0 0 9 17.5V21" /></svg>;
    case "linkedin":
      return <svg {...shared}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 10v7M8 7h.01M12 17v-7m0 3a3 3 0 0 1 6 0v4" /></svg>;
    case "instagram":
      return <svg {...shared}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></svg>;
    case "spotify":
      return <svg {...shared}><circle cx="12" cy="12" r="9" /><path d="M7.4 10a10 10 0 0 1 9.2 1.2M8.1 13a7.3 7.3 0 0 1 7.4 1M8.8 16a4.8 4.8 0 0 1 5.5.7" /></svg>;
  }
}

function ContactFooter({ showStickers = false }: { showStickers?: boolean }) {
  return (
    <footer className="paper-contact" id="contact" aria-labelledby="profile-contact-heading">
      <div className="paper-contact-dither-strip" aria-hidden="true">
        <Dither
          waveColor="#F4EFE6"
          backgroundColor="#540912"
          scrollParallax={36}
          palette={EXPEDITION_DITHER_PALETTE}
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
        {showStickers && <ProfileStickers placement="strip" />}
      </div>

      <div className={showStickers ? "profile-sticker-zone" : undefined}>
        <div className="paper-container paper-contact-inner">
          <ScrollReveal
            as="div"
            mode="enter"
            effect="rise"
            delay={0.5}
            duration={0.68}
            baseOpacity={0}
            baseRotation={0}
            baseOffset={18}
            enableBlur
            blurStrength={3}
            containerClassName="scroll-reveal--flush"
            textClassName="scroll-reveal-text--inherit"
          >
            <div className="paper-contact-head">
              <p className="paper-mono-label e33-section-kicker">
                <ExpeditionHeading text="Correspondence" />
              </p>
              <h2 className="paper-contact-title" id="profile-contact-heading">
                Have an idea <em>worth building?</em>
              </h2>
              <ExpeditionFiligree className="e33-divider paper-contact-filigree" />
              <p className="paper-contact-note">
                Open for data, web application, and business system collaborations.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal
            as="div"
            mode="enter"
            effect="rise"
            delay={0.5}
            duration={0.68}
            baseOpacity={0}
            baseRotation={0}
            baseOffset={16}
            enableBlur
            blurStrength={2.5}
            containerClassName="scroll-reveal--flush"
            textClassName="scroll-reveal-text--inherit"
          >
            <ul className="profile-contact-list">
              <li><a href="mailto:affurijalhaikal@gmail.com"><ContactIcon name="email" /><span>affurijalhaikal@gmail.com</span></a></li>
              <li><a href="tel:+6282142099775"><ContactIcon name="phone" /><span>+62 821-4209-9775</span></a></li>
              <li><a href="https://github.com/ginnn47" target="_blank" rel="noreferrer"><ContactIcon name="github" /><span>GitHub / ginnn47</span></a></li>
              <li><a href="https://www.linkedin.com/in/m-afrizal-haykal-kusuma/" target="_blank" rel="noreferrer"><ContactIcon name="linkedin" /><span>LinkedIn / m-afrizal-haykal-kusuma</span></a></li>
              <li><a href="https://www.instagram.com/af.rijall/" target="_blank" rel="noreferrer"><ContactIcon name="instagram" /><span>Instagram / af.rijall</span></a></li>
              <li><span className="profile-contact-label"><ContactIcon name="spotify" /><span>Spotify / Ginnn</span></span></li>
            </ul>
          </ScrollReveal>

          {showStickers && <ContactStickerPortrait />}
          <ScrollReveal
            as="div"
            mode="enter"
            effect="fade"
            delay={0.5}
            duration={0.62}
            baseOpacity={0}
            baseRotation={0}
            baseOffset={10}
            enableBlur={false}
            containerClassName="scroll-reveal--flush"
            textClassName="scroll-reveal-text--inherit"
          >
            <div className="paper-colophon">
              <span>all right reserved : M Afrizal Haykal Kusuma - 2026</span>
            </div>
          </ScrollReveal>
        </div>
        {showStickers && <ProfileStickers placement="contact" />}
      </div>
    </footer>
  );
}

export default function ProfileContent({
  mainId = "profile-details",
  motion = true,
  variant = "full",
}: {
  mainId?: string;
  motion?: boolean;
  variant?: "full" | "home";
}) {
  if (variant === "home") {
    return (
      <div id={mainId}>
        <ContactFooter showStickers />
      </div>
    );
  }

  return (
    <ProfileMotion disabled={!motion}>
      <FolderGroup>
        <div className="profile-publication" id={mainId}>
          <header className="profile-pub-hero" data-profile-section>
            <div className="profile-pub-dither" aria-hidden="true">
              <Dither
                waveColor="#F4EFE6"
                backgroundColor="#540912"
                palette={EXPEDITION_DITHER_PALETTE}
                scrollParallax={96}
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

            <div className="paper-container profile-pub-hero-inner">
              <div className="profile-pub-card e33-surface-panel">
                <ExpeditionFrame />
                <Image
                  className="profile-portrait"
                  src={withBasePath("/images/profile/mohammad-afrizal-haykal-kusuma.jpg")}
                  alt="Mohammad Afrizal Haykal Kusuma"
                  width={853}
                  height={1280}
                  sizes="(max-width: 767px) 85vw, 28vw"
                  priority
                />
                <div className="profile-pub-intro">
                  <p className="head-eyebrow">PERSONAL DOSSIER · SURABAYA, ID</p>
                  <h1 className="profile-serif-title" data-profile-title>
                    Mohammad Afrizal <em>Haykal Kusuma</em>
                  </h1>
                  <p className="profile-manifesto">A Generalist Who Likes Connecting the Dots.</p>
                  <ExpeditionFiligree className="e33-divider profile-hero-filigree" />
                  <p className="profile-summary">
                    I work across data, digital products, and business processes. My experience spans
                    analytics, application development, and practical systems that help people and
                    teams get work done.
                  </p>
                  <dl className="profile-cv-strip">
                    {CV_QUICK_FACTS.map((fact) => (
                      <div key={fact.label} className="profile-cv-fact">
                        <dt>{fact.label}</dt>
                        <dd>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </header>

          <div className="paper-container">
            <section className="profile-section profile-editorial-section" data-profile-section aria-labelledby="profile-education-heading">
              <div className="profile-editorial-grid">
                <div className="profile-editorial-visual">
                  <PhotoArchive number="01" floatDelay={0} />
                </div>
                <div className="profile-editorial-copy">
                  <p className="paper-mono-label">01 / EDUCATION</p>
                  <h2 className="profile-editorial-heading e33-chapter-heading" id="profile-education-heading">
                    <ExpeditionHeading text="Education" />
                  </h2>
                  <ExpeditionFiligree className="e33-divider profile-chapter-filigree" />
                  <p className="profile-editorial-intro">
                    An academic path from natural sciences to information systems, with a focus on practical digital solutions.
                  </p>
                </div>
                <div className="profile-section-content profile-editorial-details">
                  <article className="profile-detail-row">
                    <div className="profile-detail-heading">
                      <span>EDUCATION 01</span>
                      <h3>Bachelor of Information Systems</h3>
                      <p>Airlangga University</p>
                    </div>
                    <p className="profile-detail-meta">Graduated 2026</p>
                    <ul className="profile-detail-points">
                      <li>Cum Laude</li>
                      <li>GPA: 3.61 / 4.00</li>
                      <li>Bachelor thesis: ATL Assessment System for Cita Hati Christian School</li>
                    </ul>
                  </article>
                  <article className="profile-detail-row">
                    <div className="profile-detail-heading">
                      <span>EDUCATION 02</span>
                      <h3>MAN 2 Nganjuk</h3>
                      <p>Natural Sciences program</p>
                    </div>
                    <ul className="profile-detail-points">
                      <li>Recognized as Best Graduate</li>
                      <li>Top 10 Provincial representative at Chemistry Olimpiade Siswa Nasional 2023</li>
                    </ul>
                  </article>
                </div>
              </div>
            </section>

            <section className="profile-section profile-editorial-section profile-section--experience" data-profile-section aria-labelledby="profile-work-heading">
              <div className="profile-editorial-grid">
                <div className="profile-editorial-visual">
                  <PhotoArchive number="02" floatDelay={0.5} />
                </div>
                <div className="profile-editorial-copy">
                  <p className="paper-mono-label">02 / RECENT WORK</p>
                  <h2 className="profile-editorial-heading e33-chapter-heading" id="profile-work-heading">
                    <ExpeditionHeading text="Experience" />
                  </h2>
                  <ExpeditionFiligree className="e33-divider profile-chapter-filigree" />
                  <p className="profile-editorial-intro">
                    From dashboards and data to websites and digitalized business processes, I have worked across different sides of technology.
                  </p>
                </div>
                <div className="profile-section-content profile-editorial-details">
                  {EXPERIENCE_ROLES.map((item) => (
                    <article className="profile-detail-row profile-work-row" key={item.role}>
                      <div className="profile-detail-heading">
                        <span>EXPERIENCE {item.index}</span>
                        <h3>{item.role}</h3>
                        <p>
                          {item.division ? (
                            <>
                              {item.division}
                              <br />
                            </>
                          ) : null}
                          {item.org}
                        </p>
                      </div>
                      <p className="profile-detail-meta">{item.period}</p>
                    </article>
                  ))}
                  <div className="profile-detail-metrics">
                    <span><strong>10+</strong> assigned freelance projects</span>
                    <span><strong>5+</strong> certifications</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="profile-section profile-editorial-section" data-profile-section aria-labelledby="profile-leadership-heading">
              <div className="profile-editorial-grid">
                <div className="profile-editorial-visual">
                  <PhotoArchive number="03" floatDelay={1} />
                </div>
                <div className="profile-editorial-copy">
                  <p className="paper-mono-label">03 / ORGANIZATIONS</p>
                  <h2 className="profile-editorial-heading e33-chapter-heading" id="profile-leadership-heading">
                    <ExpeditionHeading text="Leadership" />
                  </h2>
                  <ExpeditionFiligree className="e33-divider profile-chapter-filigree" />
                  <p className="profile-editorial-intro">
                    Across 20+ programs and committees, I progressed from staff responsibilities to coordinating teams, programs, and field operations.
                  </p>
                </div>
                <div className="profile-section-content profile-editorial-details profile-organization-list">
                  {ORGANIZATIONS.map((item, index) => {
                    const [roleTitle, orgName] = item.split(" — ");
                    return (
                      <article className="profile-detail-row profile-organization-row" key={item}>
                        <span className="profile-row-index">0{index + 1}</span>
                        <div className="profile-org-body">
                          <h3>{roleTitle}</h3>
                          {orgName ? <p>{orgName}</p> : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="profile-section profile-editorial-section" data-profile-section aria-labelledby="profile-toolbox-heading">
              <div className="profile-editorial-grid profile-editorial-grid--two">
                <div className="profile-editorial-copy">
                  <p className="paper-mono-label">04 / SKILLS &amp; INTERESTS</p>
                  <h2 className="profile-editorial-heading e33-chapter-heading" id="profile-toolbox-heading">
                    <ExpeditionHeading text="Areas" />
                  </h2>
                  <ExpeditionFiligree className="e33-divider profile-chapter-filigree" />
                  <p className="profile-editorial-intro">
                    A multidisciplinary toolkit for turning business questions into useful digital products and workflows.
                  </p>
                </div>
                <div className="profile-section-content profile-editorial-details profile-area-details">
                  <div className="profile-area-group">
                    <p className="profile-subheading">
                      <ExpeditionHeading text="Core Areas" />
                    </p>
                    <ul className="e33-pictos-grid">
                      {CORE_AREAS.map((area) => (
                        <li key={area} className="e33-picto-card">
                          <span className="e33-picto-gem" aria-hidden="true">◇</span>
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="profile-area-group">
                    <p className="profile-subheading">
                      <ExpeditionHeading text="Certifications" />
                    </p>
                    <p>Cisco · ESP · Leadership programs</p>
                  </div>
                  <div className="profile-area-group">
                    <p className="profile-subheading">
                      <ExpeditionHeading text="Languages" />
                    </p>
                    <p>Indonesian · English · Javanese · Arabic</p>
                  </div>
                  <div className="profile-area-group">
                    <p className="profile-subheading">
                      <ExpeditionHeading text="Interests & Obsessions" />
                    </p>
                    <ul className="e33-pictos-grid e33-pictos-grid--compact">
                      {INTERESTS.map((interest) => (
                        <li key={interest} className="e33-picto-card">
                          <span className="e33-picto-gem" aria-hidden="true">◇</span>
                          <span>{interest}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <ExpeditionSkillTree />
          </div>

          <ContactFooter />
        </div>
      </FolderGroup>
    </ProfileMotion>
  );
}
