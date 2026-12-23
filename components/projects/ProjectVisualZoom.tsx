"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Lightbox from "@/components/ui/Lightbox";

export default function ProjectVisualZoom({
  src,
  alt,
  title,
  eyebrow,
}: {
  src: string;
  alt: string;
  title: string;
  eyebrow: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      <figure className="case-visual-stage">
        <button
          type="button"
          className="case-visual-trigger"
          onClick={() => setOpenIndex(0)}
          aria-label={`Zoom ${title} visual`}
        >
          <Image src={src} alt={alt} fill sizes="(max-width: 900px) 94vw, 84vw" priority />
          <span className="case-visual-zoom-pill" aria-hidden="true">
            Zoom Visual <ArrowUpRight size={13} />
          </span>
        </button>
      </figure>

      <Lightbox
        items={[{ src, alt, title }]}
        activeIndex={openIndex}
        onClose={() => setOpenIndex(null)}
        onChangeIndex={setOpenIndex}
        eyebrow={eyebrow}
      />
    </>
  );
}
