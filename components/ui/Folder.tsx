"use client";

import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import Lightbox, { type LightboxItem } from "@/components/ui/Lightbox";
import styles from "./Folder.module.css";

type FolderGroupContextValue = {
  openId: string | null;
  setOpenId: (id: string | null) => void;
};

const FolderGroupContext = createContext<FolderGroupContextValue | null>(null);

export function FolderGroup({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return <FolderGroupContext.Provider value={{ openId, setOpenId }}>{children}</FolderGroupContext.Provider>;
}

type PaperOffset = { x: number; y: number };
type FolderProps = {
  folderId?: string;
  color?: string;
  size?: number;
  items?: ReactNode[];
  className?: string;
  galleryLinks?: readonly string[];
  archiveLabel?: string;
  stories?: readonly { title: string; body: string }[];
};

function darkenColor(hex: string, percent: number) {
  let color = hex.startsWith("#") ? hex.slice(1) : hex;
  if (color.length === 3) color = color.split("").map((character) => character + character).join("");

  const value = Number.parseInt(color.slice(0, 6), 16);
  if (!Number.isFinite(value)) return hex;

  const red = Math.max(0, Math.min(255, Math.floor(((value >> 16) & 0xff) * (1 - percent))));
  const green = Math.max(0, Math.min(255, Math.floor(((value >> 8) & 0xff) * (1 - percent))));
  const blue = Math.max(0, Math.min(255, Math.floor((value & 0xff) * (1 - percent))));
  return `#${((1 << 24) + (red << 16) + (green << 8) + blue).toString(16).slice(1).toUpperCase()}`;
}

export function FolderShell({
  children, color, hideContents,
}: { children: ReactNode; color: string; hideContents?: boolean }) {
  const style = {
    "--folder-color": color,
    "--folder-back-color": darkenColor(color, 0.08),
    "--paper-1": "#E6E6E6",
    "--paper-2": "#F2F2F2",
    "--paper-3": "#FFFFFF",
  } as CSSProperties;

  return (
    <div className={styles.back} style={style} aria-hidden={hideContents}>
      {children}
      <div className={styles.front} aria-hidden="true" />
      <div className={`${styles.front} ${styles.right}`} aria-hidden="true" />
    </div>
  );
}

export default function Folder({
  folderId,
  color = "#4a0505",
  size = 1,
  items = [],
  className = "",
  galleryLinks,
  archiveLabel = "PHOTO ARCHIVE",
  stories = [],
}: FolderProps) {
  const group = useContext(FolderGroupContext);
  const resolvedId = folderId ?? archiveLabel;
  const papers = Array.from({ length: 3 }, (_, index) => items[index] ?? null);
  const paperStyles = [styles.paper1, styles.paper2, styles.paper3];
  const [localOpen, setLocalOpen] = useState(false);
  const open = group ? group.openId === resolvedId : localOpen;
  const [storyIndex, setStoryIndex] = useState(0);
  const folderButtonRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const storyCount = Math.min(galleryLinks?.length ?? items.length, 3);
  const stepStory = (delta: number) => {
    if (storyCount) setStoryIndex((current) => (current + delta + storyCount) % storyCount);
  };
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [paperOffsets, setPaperOffsets] = useState<PaperOffset[]>([
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ]);

  const lightboxItems = useMemo<LightboxItem[]>(
    () =>
      (galleryLinks ?? []).slice(0, 3).map((src, index) => ({
        src,
        alt: `${archiveLabel} — ${stories[index]?.title ?? `Photo ${String(index + 1).padStart(2, "0")}`}`,
        title: stories[index]?.title ?? `${archiveLabel} · Frame ${String(index + 1).padStart(2, "0")}`,
      })),
    [galleryLinks, archiveLabel, stories],
  );

  const setPaperOffset = (index: number, offset: PaperOffset) => {
    setPaperOffsets((current) => current.map((value, currentIndex) => (currentIndex === index ? offset : value)));
  };

  const setOpenState = (nextOpen: boolean) => {
    if (!nextOpen) {
      setPaperOffsets(papers.map(() => ({ x: 0, y: 0 })));
    } else {
      setStoryIndex(0);
    }
    if (group) {
      group.setOpenId(nextOpen ? resolvedId : null);
    } else {
      setLocalOpen(nextOpen);
    }
  };

  const handleToggle = () => {
    setOpenState(!open);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    handleToggle();
  };

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (lightboxIndex !== null) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepStory(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepStory(-1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpenState(false);
      folderButtonRef.current?.focus();
    }
  };

  const handlePaperMouseMove = (event: MouseEvent<HTMLDivElement>, index: number) => {
    if (!open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setPaperOffset(index, {
      x: (event.clientX - (bounds.left + bounds.width / 2)) * 0.15,
      y: (event.clientY - (bounds.top + bounds.height / 2)) * 0.15,
    });
  };

  return (
    <>
      <div className={`${styles.scale} ${className}`.trim()} style={{ transform: `scale(${size})` }}>
        <div
          ref={folderButtonRef}
          className={`${styles.folder} ${open ? styles.open : ""}`.trim()}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          role="button"
          aria-expanded={open}
          aria-label={`${open ? "Close" : "Open"} ${archiveLabel} folder`}
        >
          <FolderShell color={color} hideContents={Boolean(galleryLinks)}>
            {papers.map((item, index) => (
              <div
                key={index}
                className={`${styles.paper} ${paperStyles[index]}`}
                onMouseMove={(event) => handlePaperMouseMove(event, index)}
                onMouseLeave={() => setPaperOffset(index, { x: 0, y: 0 })}
                style={
                  open
                    ? ({
                        "--magnet-x": `${paperOffsets[index]?.x ?? 0}px`,
                        "--magnet-y": `${paperOffsets[index]?.y ?? 0}px`,
                      } as CSSProperties)
                    : undefined
                }
              >
                {item}
              </div>
            ))}
          </FolderShell>
        </div>
      </div>

      {galleryLinks && open && storyCount > 0 && (
        <section
          className={styles.galleryPanel}
          aria-label={`${archiveLabel} stories`}
          onKeyDown={handlePanelKeyDown}
          onTouchStart={(event) => {
            touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
          }}
          onTouchEnd={(event) => {
            if (!touchStart.current) return;
            const dx = event.changedTouches[0].clientX - touchStart.current.x;
            const dy = event.changedTouches[0].clientY - touchStart.current.y;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) stepStory(dx < 0 ? 1 : -1);
            touchStart.current = null;
          }}
          onTouchCancel={() => {
            touchStart.current = null;
          }}
        >
          <div className={styles.galleryHeader}>
            <button type="button" onClick={() => stepStory(-1)} aria-label={`Previous ${archiveLabel} story`}>&larr;</button>
            <span className={styles.galleryMeta} aria-live="polite">{storyIndex + 1} / {storyCount}</span>
            <button type="button" onClick={() => stepStory(1)} aria-label={`Next ${archiveLabel} story`}>&rarr;</button>
          </div>
          <div className={styles.gallery}>
            <button
              type="button"
              className={styles.galleryTrigger}
              onClick={() => setLightboxIndex(storyIndex)}
              aria-label={`Zoom ${stories[storyIndex]?.title ?? `photo ${storyIndex + 1}`}`}
            >
              {items[storyIndex]}
              <span className={styles.frameIndex}>Zoom &nearr;</span>
            </button>
          </div>
          <div className={styles.storyCopy} key={`${resolvedId}-${storyIndex}`} aria-live="polite">
            <h4>{stories[storyIndex]?.title ?? archiveLabel}</h4>
            <p>{stories[storyIndex]?.body}</p>
          </div>
          <div className={styles.indicators} role="group" aria-label={`${archiveLabel} story selector`}>
            {galleryLinks.slice(0, storyCount).map((src, index) => (
              <button
                key={src}
                type="button"
                aria-label={`Story ${index + 1}: ${stories[index]?.title ?? archiveLabel}`}
                aria-pressed={index === storyIndex}
                onClick={() => setStoryIndex(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </section>
      )}

      {galleryLinks && open && (
        <Lightbox
          items={lightboxItems}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
          eyebrow={archiveLabel}
        />
      )}
    </>
  );
}
