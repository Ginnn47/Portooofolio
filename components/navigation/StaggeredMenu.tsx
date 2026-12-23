"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import PageTransitionLink from "@/components/navigation/PageTransitionLink";
import { ExpeditionFiligree, ExpeditionFrame, ExpeditionHeading } from "@/components/ui/ExpeditionChrome";

type MenuItem = {
  index: string;
  label: string;
  href: string;
  note: string;
};

export default function StaggeredMenu() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const open = openForPath === pathname;
  const setOpen = (next: boolean | ((current: boolean) => boolean)) => {
    setOpenForPath((currentPath) => {
      const currentlyOpen = currentPath === pathname;
      const shouldOpen = typeof next === "function" ? next(currentlyOpen) : next;
      return shouldOpen ? pathname : null;
    });
  };

  const toggleRef = useRef<HTMLButtonElement>(null);

  // Build route-aware directory so no href is duplicated on the active page.
  const menuItems = useMemo<MenuItem[]>(() => {
    const isHome = pathname === "/";
    const isProfile = pathname === "/profile";
    const isCaseStudy = pathname.startsWith("/projects/");

    const items: MenuItem[] = [];
    if (!isHome) {
      items.push({ index: "01", label: "Whoiam", href: "/", note: "Overview & Hero" });
    }
    if (!isCaseStudy) {
      items.push({
        index: String(items.length + 1).padStart(2, "0"),
        label: "Projects",
        href: isHome ? "#projects" : "/#projects",
        note: "07 Case Studies",
      });
    }
    if (!isProfile) {
      items.push({
        index: String(items.length + 1).padStart(2, "0"),
        label: "Moreaboutme",
        href: "/profile",
        note: "Dossier & Archives",
      });
    }
    if (isHome || isProfile) {
      items.push({
        index: String(items.length + 1).padStart(2, "0"),
        label: "Contact",
        href: "#contact",
        note: "Correspondence",
      });
    }
    return items;
  }, [pathname]);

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

  const handleHashClick = (hash: string) => {
    setOpen(false);
    const element = document.getElementById(hash.slice(1));
    if (element) {
      window.setTimeout(() => {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 260);
    }
  };

  return (
    <div className="staggered-nav-root">
      <header className="site-nav" aria-label="Main navigation">
        <div className="site-nav-left">
          <button
            ref={toggleRef}
            type="button"
            className={`stagger-menu-toggle stagger-menu-toggle--icon${open ? " is-open" : ""}`}
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls="staggered-menu-panel"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            title={open ? "Close navigation" : "Open navigation"}
          >
            <svg className="stagger-menu-emblem" viewBox="0 0 24 24" aria-hidden="true">
              {open ? (
                <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M6 6 L18 18" />
                  <path d="M18 6 L6 18" />
                  <polygon points="12,9.5 14.5,12 12,14.5 9.5,12" fill="#D8BA80" stroke="none" />
                </g>
              ) : (
                <g fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round">
                  <path d="M4 7 H20" />
                  <path d="M4 12 H10" />
                  <polygon points="12,9.8 14.2,12 12,14.2 9.8,12" fill="#D8BA80" stroke="none" />
                  <path d="M14 12 H20" />
                  <path d="M4 17 H16" />
                </g>
              )}
            </svg>
          </button>

          <span className="site-brand">
            <span className="site-brand-dot" aria-hidden="true" />
            <span className="site-brand-name">MOHAMMAD AFRIZAL</span>
            <span className="site-brand-sub">SURABAYA · ID</span>
          </span>
        </div>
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
            <p className="stagger-panel-kicker">
              <ExpeditionHeading text="Navigation" />
            </p>
            <ExpeditionFiligree className="e33-divider stagger-panel-divider" />

            <nav className="stagger-list" aria-label="Menu sections">
              {menuItems.map((item, idx) => {
                const isHash = item.href.startsWith("#");
                const content = (
                  <>
                    <span className="stagger-link-gem" aria-hidden="true">◇</span>
                    <span className="stagger-link-index">{item.index}</span>
                    <span className="stagger-link-text">
                      <ExpeditionHeading text={item.label} />
                    </span>
                    <span className="stagger-link-note">{item.note}</span>
                  </>
                );

                return (
                  <div
                    className="stagger-item-wrap"
                    key={item.href}
                    style={{ transitionDelay: open ? `${140 + idx * 55}ms` : "0ms" }}
                  >
                    {isHash ? (
                      <a
                        href={item.href}
                        className="stagger-link"
                        onClick={(event) => {
                          event.preventDefault();
                          handleHashClick(item.href);
                        }}
                      >
                        {content}
                      </a>
                    ) : (
                      <PageTransitionLink
                        href={item.href}
                        className="stagger-link"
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
            <p className="stagger-footer-note">EDITION 2026 · SURABAYA, ID</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
