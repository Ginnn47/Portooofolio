import ExpeditionSkillTree from "@/components/profile/ExpeditionSkillTree";
import ProfileDossier from "@/components/profile/ProfileDossier";
import ProfileMotion from "@/components/profile/ProfileMotion";
import ProfileStickers, { ContactStickerPortrait } from "@/components/profile/ProfileStickers";
import Dither from "@/components/ui/Dither";
import { EXPEDITION_DITHER_PALETTE, ExpeditionFiligree } from "@/components/ui/ExpeditionChrome";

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
          <div className="paper-contact-head" data-contact-reveal>
            <p className="paper-mono-label dossier-kicker">Contact</p>
            <h2 className="paper-contact-title" id="profile-contact-heading">
              Have an idea <em>worth building?</em>
            </h2>
            <ExpeditionFiligree className="e33-divider paper-contact-filigree" />
            <p className="paper-contact-note">
              Open for data, web application, and business system collaborations.
            </p>
          </div>

          <ul className="profile-contact-list" data-contact-list>
            <li><a href="mailto:affurijalhaikal@gmail.com"><ContactIcon name="email" /><span>affurijalhaikal@gmail.com</span></a></li>
            <li><a href="tel:+6282142099775"><ContactIcon name="phone" /><span>+62 821-4209-9775</span></a></li>
            <li><a href="https://github.com/ginnn47" target="_blank" rel="noreferrer"><ContactIcon name="github" /><span>GitHub / ginnn47</span></a></li>
            <li><a href="https://www.linkedin.com/in/m-afrizal-haykal-kusuma/" target="_blank" rel="noreferrer"><ContactIcon name="linkedin" /><span>LinkedIn / m-afrizal-haykal-kusuma</span></a></li>
            <li><a href="https://www.instagram.com/af.rijall/" target="_blank" rel="noreferrer"><ContactIcon name="instagram" /><span>Instagram / af.rijall</span></a></li>
            <li><span className="profile-contact-label"><ContactIcon name="spotify" /><span>Spotify / Ginnn</span></span></li>
          </ul>

          {showStickers && <ContactStickerPortrait />}
          <div className="paper-colophon" data-contact-reveal>
            <span>All rights reserved — Mohammad Afrizal Haykal Kusuma · 2026</span>
          </div>
        </div>
        {showStickers && <ProfileStickers placement="contact" />}
      </div>
    </footer>
  );
}

export default function ProfileContent({
  mainId = "personal-dossier",
  motion = true,
  variant = "full",
}: {
  mainId?: string;
  motion?: boolean;
  variant?: "full" | "home";
}) {
  const isHome = variant === "home";

  return (
    <ProfileMotion disabled={!motion}>
      <div className={`profile-publication${isHome ? " profile-publication--embedded" : ""}`} id={mainId}>
        <div className={isHome ? "profile-sticker-zone" : undefined}>
          <ProfileDossier />

          <div className="paper-container">
            <ExpeditionSkillTree />
          </div>

          {isHome && <ProfileStickers placement="profile" />}
        </div>

        <ContactFooter showStickers={isHome} />
      </div>
    </ProfileMotion>
  );
}
