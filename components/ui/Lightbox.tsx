"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ExpeditionFiligree, ExpeditionFrame, ExpeditionHeading } from "@/components/ui/ExpeditionChrome";

export type LightboxItem = {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  description?: string[];
  meta?: Array<{ label: string; value?: string }>;
};

type LightboxProps = {
  items: LightboxItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  eyebrow?: string;
};

export default function Lightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
  eyebrow = "GALLERY VIEW",
}: LightboxProps) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    return () => {
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      } else if (event.key === "ArrowRight") {
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (event.key === "ArrowLeft") {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex]);

  if (!isOpen || !current || activeIndex === null || typeof document === "undefined") {
    return null;
  }

  const counter = `${String(activeIndex + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
  const hasDetails = Boolean(current.description?.length || current.meta?.some((item) => item.value));

  return createPortal(
    <div
      className="gallery-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={current.title ?? current.alt}
      onClick={onClose}
    >
      <div className="gallery-lightbox-shell" onClick={(event) => event.stopPropagation()}>
        <ExpeditionFrame className="e33-frame-svg gallery-lightbox-crosshair" />
        <header className="gallery-lightbox-bar">
          <div className="gallery-lightbox-heading">
            <span className="gallery-lightbox-eyebrow">{eyebrow}</span>
            <span className="gallery-lightbox-counter">{counter}</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="gallery-lightbox-close"
            onClick={onClose}
            aria-label="Close gallery view"
          >
            <span>ESC · Close</span>
            <X size={14} aria-hidden="true" />
          </button>
        </header>

        <div className={`gallery-lightbox-body${hasDetails ? " gallery-lightbox-body--split" : ""}`}>
          <div className="gallery-lightbox-stage">
            {current.title && !hasDetails && (
              <h3 className="gallery-lightbox-stage-title">
                <ExpeditionHeading text={current.title} />
              </h3>
            )}
            <div className="gallery-lightbox-frame">
              <Image
                src={current.src}
                alt={current.alt}
                fill
                sizes="(max-width: 900px) 92vw, 68vw"
                className="gallery-lightbox-image"
                priority
              />
            </div>

            {items.length > 1 && (
              <div className="gallery-lightbox-controls">
                <button
                  type="button"
                  className="gallery-lightbox-nav"
                  onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                  aria-label="Previous item"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <div className="gallery-lightbox-dots" aria-label="Select item">
                  {items.map((item, index) => (
                    <button
                      key={`${item.src}-${index}`}
                      type="button"
                      className={`gallery-lightbox-dot${index === activeIndex ? " is-active" : ""}`}
                      onClick={() => onChangeIndex(index)}
                      aria-label={`View item ${index + 1}`}
                      aria-current={index === activeIndex ? "true" : undefined}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="gallery-lightbox-nav"
                  onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                  aria-label="Next item"
                >
                  <span>Next</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {hasDetails && (
            <aside className="gallery-lightbox-aside">
              {current.subtitle && <p className="gallery-lightbox-kicker">{current.subtitle}</p>}
              {current.title && (
                <h3 className="gallery-lightbox-title">
                  <ExpeditionHeading text={current.title} />
                </h3>
              )}
              <ExpeditionFiligree className="e33-divider gallery-lightbox-filigree" />
              {current.description?.map((paragraph) => (
                <p className="gallery-lightbox-copy" key={paragraph}>
                  {paragraph}
                </p>
              ))}
              {current.meta && current.meta.some((entry) => entry.value) && (
                <dl className="gallery-lightbox-meta">
                  {current.meta.map(
                    ({ label, value }) =>
                      value && (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ),
                  )}
                </dl>
              )}
            </aside>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
