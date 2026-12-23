import type { Metadata } from "next";
import ProfileContent from "@/components/profile/ProfileContent";

export const metadata: Metadata = {
  title: "Profile — Mohammad Afrizal Haykal Kusuma",
  description:
    "Profile, education, experience, and selected work of Mohammad Afrizal Haykal Kusuma, Information Systems graduate from Airlangga University.",
};

export default function ProfilePage() {
  return (
    <main id="main-content">
      <ProfileContent />
    </main>
  );
}