"use client";

import { useEffect, useState } from "react";
import { ExpeditionHeading } from "@/components/ui/ExpeditionChrome";

export default function InitialLoader() {
  const [phase, setPhase] = useState<"loading" | "dissolving" | "done">("loading");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      document.documentElement.dataset.loaderState = "done";
      window.dispatchEvent(new CustomEvent("portfolio:loader-reveal"));
      const raf = requestAnimationFrame(() => setPhase("done"));
      return () => cancelAnimationFrame(raf);
    }

    document.documentElement.dataset.loaderState = "loading";
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let cancelled = false;
    let holdTimer = 0;
    let exitTimer = 0;

    const fontsReady = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 480)),
    ]);

    // Hold long enough for the slow Chiaroscuro golden light sweep + 1 full gooey dot cycle
    const minHold = new Promise<void>((resolve) => {
      holdTimer = window.setTimeout(resolve, 1380);
    });

    Promise.all([fontsReady, minHold]).then(() => {
      if (cancelled) return;
      document.documentElement.dataset.loaderState = "revealing";
      window.dispatchEvent(new CustomEvent("portfolio:loader-reveal"));
      setPhase("dissolving");

      exitTimer = window.setTimeout(() => {
        if (cancelled) return;
        document.body.style.overflow = previousOverflow;
        document.documentElement.dataset.loaderState = "done";
        setPhase("done");
      }, 860);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(holdTimer);
      window.clearTimeout(exitTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={`site-loader${phase === "dissolving" ? " is-dissolving" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Illuminating portfolio"
    >
      <span className="site-loader-frame" aria-hidden="true" />
      <span className="site-loader-light-bloom" aria-hidden="true" />

      <div className="site-loader-lockup">
        <span className="site-loader-word">
          <ExpeditionHeading text="Illuminating" />
        </span>

        <span className="site-loader-dots" aria-hidden="true">
          <span className="site-loader-goo-stage">
            <span className="loader" />
          </span>
        </span>
      </div>
    </div>
  );
}
