"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import PageTransitionLink from "@/components/navigation/PageTransitionLink";
import { ExpeditionFiligree, ExpeditionFrame, ExpeditionHeading } from "@/components/ui/ExpeditionChrome";

type MenuItem = {
  id: string;
  label: string;
  href: string;
  note: string;
};

const HOME_SECTION_IDS = ["top", "projects", "personal-dossier", "skill-tree", "contact"] as const;

export default function StaggeredMenu() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string>("top");
  const open = openForPath === pathname;
  const setOpen = (next: boolean | ((current: boolean) => boolean)) => {
    setOpenForPath((currentPath) => {
      const currentlyOpen = currentPath === pathname;
      const shouldOpen = typeof next === "function" ? next(currentlyOpen) : next;
      return shouldOpen ? pathname : null;
    });
  };

  const toggleRef = useRef<HTMLButtonElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const isHome = cleanPath === "/";
  const isProfile = cleanPath === "/profile";

  const navItems = useMemo<MenuItem[]>(() => {
    if (isProfile) {
      return [
        { id: "top", label: "Overview", href: "/", note: "Home" },
        { id: "projects", label: "Projects", href: "/#projects", note: "Selected work" },
        { id: "personal-dossier", label: "Profile", href: "#personal-dossier", note: "Background" },
        { id: "skill-tree", label: "Skills", href: "#skill-tree", note: "Tools & strengths" },
        { id: "contact", label: "Contact", href: "#contact", note: "Get in touch" },
      ];
    }
    return [
      { id: "top", label: "Overview", href: isHome ? "#top" : "/", note: "Home" },
      { id: "projects", label: "Projects", href: isHome ? "#projects" : "/#projects", note: "Selected work" },
      { id: "personal-dossier", label: "Profile", href: isHome ? "#personal-dossier" : "/#personal-dossier", note: "Background" },
      { id: "skill-tree", label: "Skills", href: isHome ? "#skill-tree" : "/#skill-tree", note: "Tools & strengths" },
      { id: "contact", label: "Contact", href: isHome ? "#contact" : "/#contact", note: "Get in touch" },
    ];
  }, [isHome, isProfile]);

  // Lightweight GPU scroll progress line + scroll-spy active section highlight
  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (isHome || isProfile) {
        const probeY = window.scrollY + window.innerHeight * 0.32;
        let current = isProfile ? "personal-dossier" : "top";
        for (const id of HOME_SECTION_IDS) {
          const el = document.getElementById(id);
          if (!el) continue;
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (probeY >= top - 40) current = id;
        }
        setActiveId((prev) => (prev === current ? prev : current));
      } else if (pathname.startsWith("/projects/")) {
        setActiveId("projects");
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome, isProfile, pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenForPath(null);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const scrollToHash = useCallback((hash: string, fromDrawer: boolean) => {
    if (fromDrawer) setOpenForPath(null);
    const id = hash.slice(1);
    const element = document.getElementById(id);
    if (!element) return;

    const run = () => {
      const touchOrReduced =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(pointer: coarse)").matches;
      if (touchOrReduced) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.dispatchEvent(new CustomEvent("portfolio:scroll-to", { detail: hash }));
      }
      if (hash === "#personal-dossier") {
        window.dispatchEvent(new CustomEvent("portfolio:open-dossier"));
      }
    };

    if (fromDrawer) {
      window.setTimeout(run, 220);
    } else {
      run();
    }
  }, []);

  return (
    <div className="staggered-nav-root">
      <header className="site-nav" aria-label="Main navigation">
        <div className="site-nav-left">
          <button
            ref={toggleRef}
            type="button"
            className={`stagger-menu-toggle${open ? " is-open" : ""}`}
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls="staggered-menu-panel"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          >
            <span className="stagger-menu-lines" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>

          {isHome ? (
            <a
              href="#top"
              className="site-brand"
              onClick={(event) => {
                event.preventDefault();
                scrollToHash("#top", false);
              }}
            >
              <span className="site-brand-name">Afrizal Haykal</span>
            </a>
          ) : (
            <PageTransitionLink href="/" className="site-brand">
              <span className="site-brand-name">Afrizal Haykal</span>
            </PageTransitionLink>
          )}
        </div>

        <nav className="site-nav-links" aria-label="Primary sections">
          {navItems.map((item) => {
            const isHash = item.href.startsWith("#");
            const isActive = activeId === item.id;
            return isHash ? (
              <a
                key={item.id}
                href={item.href}
                className={`site-nav-link${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "location" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToHash(item.href, false);
                }}
              >
                {item.label}
              </a>
            ) : (
              <PageTransitionLink
                key={item.id}
                href={item.href}
                className={`site-nav-link${isActive ? " is-active" : ""}`}
              >
                {item.label}
              </PageTransitionLink>
            );
          })}
        </nav>

        <span ref={progressRef} className="site-nav-progress" aria-hidden="true" />
      </header>

      <div
        className={`stagger-backdrop${open ? " is-open" : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div
        className={`stagger-prelayer stagger-prelayer--accent${open ? " is-open" : ""}`}
        aria-hidden="true"
      />
      <div
        className={`stagger-prelayer stagger-prelayer--ink${open ? " is-open" : ""}`}
        aria-hidden="true"
      />

      <aside
        id="staggered-menu-panel"
        className={`stagger-panel${open ? " is-open" : ""}`}
        aria-label="Site directory"
        aria-hidden={!open}
        inert={!open || undefined}
      >
        <ExpeditionFrame className="e33-frame-svg stagger-panel-frame" compact />
        <div className="stagger-panel-inner">
          <div className="stagger-panel-top">
            <p className="stagger-panel-kicker">Menu</p>
            <ExpeditionFiligree className="e33-divider stagger-panel-divider" />

            <nav className="stagger-list" aria-label="Menu sections">
              {navItems.map((item, idx) => {
                const isHash = item.href.startsWith("#");
                const isActive = activeId === item.id;
                const content = (
                  <>
                    <span className="stagger-link-text">
                      <ExpeditionHeading text={item.label} />
                    </span>
                    <span className="stagger-link-note">{item.note}</span>
                  </>
                );

                return (
                  <div
                    className="stagger-item-wrap"
                    key={item.id}
                    style={{ transitionDelay: open ? `${110 + idx * 45}ms` : "0ms" }}
                  >
                    {isHash ? (
                      <a
                        href={item.href}
                        className={`stagger-link${isActive ? " is-active" : ""}`}
                        onClick={(event) => {
                          event.preventDefault();
                          scrollToHash(item.href, true);
                        }}
                      >
                        {content}
                      </a>
                    ) : (
                      <PageTransitionLink
                        href={item.href}
                        className={`stagger-link${isActive ? " is-active" : ""}`}
                        onClick={() => setOpen(false)}
                      >
                        {content}
                      </PageTransitionLink>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="stagger-footer">
            <p className="stagger-footer-note">Surabaya, Indonesia — 2026</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
