import DualityHero from "@/components/hero/DualityHero";
import ProfileContent from "@/components/profile/ProfileContent";
import ProjectSection from "@/components/projects/ProjectSection";
import ProfileStickers, { HomeStickerArea } from "@/components/profile/ProfileStickers";

export default function HomePage() {
  return (
    <main id="main-content">
      <DualityHero />
      <HomeStickerArea>
        <div className="profile-sticker-zone">
          <ProjectSection />
          <ProfileStickers placement="index" />
        </div>
        <ProfileContent variant="home" mainId="profile-overview" motion={false} />
      </HomeStickerArea>
    </main>
  );
}
