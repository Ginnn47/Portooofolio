import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExpeditionFiligree, ExpeditionHeading } from "@/components/ui/ExpeditionChrome";

export default function NotFound() {
  return (
    <main
      id="main-content"
      style={{
        minHeight: "100svh",
        display: "grid",
        placeItems: "center",
        padding: "5.5rem 1.5rem 3rem",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: "30rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
        <p className="dossier-kicker" style={{ margin: 0 }}>404</p>
        <h1 className="dossier-headline" style={{ fontSize: "clamp(2rem, 5vw, 3.25rem)" }}>
          <ExpeditionHeading text="Page Not Found" />
        </h1>
        <ExpeditionFiligree className="e33-divider" />
        <p style={{ margin: 0, color: "var(--ink-muted)", fontFamily: "var(--font-editorial)", fontSize: "1.05rem", lineHeight: 1.6 }}>
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>
        <Link href="/" prefetch={false} className="head-profile-cta" style={{ marginTop: "0.5rem" }}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>
      </div>
    </main>
  );
}
