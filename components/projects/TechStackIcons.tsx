"use client";

import Image from "next/image";
import { withBasePath } from "@/lib/utils";

const ICONS8_TECH_MAP: Array<{ match: string[]; src: string; wide?: boolean }> = [
  { match: ["react"], src: "/images/tech/react.png" },
  { match: ["typescript"], src: "/images/tech/typescript.png" },
  { match: ["javascript"], src: "/images/tech/javascript.png" },
  { match: ["python"], src: "/images/tech/python.png" },
  { match: ["django"], src: "/images/tech/django.png", wide: true },
  { match: ["mariadb"], src: "/images/tech/mariadb.png" },
  { match: ["next"], src: "/images/tech/nextjs.png" },
  { match: ["mysql"], src: "/images/tech/mysql.png", wide: true },
  { match: ["flutter"], src: "/images/tech/flutter.png" },
  { match: ["firebase"], src: "/images/tech/firebase.png" },
  { match: ["laravel"], src: "/images/tech/laravel.png" },
  { match: ["php"], src: "/images/tech/php.png", wide: true },
  { match: ["vue"], src: "/images/tech/vue.png" },
  { match: ["nuxt"], src: "/images/tech/nuxt.png" },
];

function resolveTechIcon(name: string) {
  const key = name.trim().toLowerCase();
  return ICONS8_TECH_MAP.find((entry) => entry.match.some((token) => key.includes(token))) ?? null;
}

function FallbackStrokeGlyph({ name }: { name: string }) {
  const key = name.trim().toLowerCase();

  // Phaser is not hosted in Icons8's outline set; match the same #D8BA80 monoline stroke weight.
  if (key.includes("phaser")) {
    return (
      <svg viewBox="0 0 32 32" className="ps-tech-icon ps-tech-icon--svg" aria-hidden="true">
        <g fill="none" stroke="#D8BA80" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.6 18.8c-1.8-3.4-.3-8.6 4.1-11.4 3.5-2.2 7.2-1.4 8.7 1.3 1.5 2.7.5 6.6-2.9 8.8-2.2 1.4-4.7 2-7.1 2.2" />
          <circle cx="20.4" cy="11.2" r="1.65" fill="#D8BA80" stroke="none" />
          <path d="M11.6 15.8 6.8 20.6" />
          <path d="M13.2 19.2 6.2 26.2" />
          <path d="M16.8 20.2 11.4 25.6" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" className="ps-tech-icon ps-tech-icon--svg" aria-hidden="true">
      <g fill="none" stroke="#D8BA80" strokeWidth="2" strokeLinejoin="round">
        <path d="M16 4 28 16 16 28 4 16Z" />
        <path d="M16 10 22 16 16 22 10 16Z" />
      </g>
    </svg>
  );
}

export function TechStackBadges({ items }: { items: string[] }) {
  return (
    <ul className="ps-tech-list" aria-label="Technologies used">
      {items.map((tech) => {
        const icon = resolveTechIcon(tech);

        return (
          <li key={tech} className="ps-tech-item">
            <span className={`ps-tech-icon-wrap${icon?.wide ? " ps-tech-icon-wrap--wide" : ""}`} aria-hidden="true">
              {icon ? (
                <Image
                  src={withBasePath(icon.src)}
                  alt=""
                  width={100}
                  height={100}
                  unoptimized
                  className="ps-tech-icon"
                />
              ) : (
                <FallbackStrokeGlyph name={tech} />
              )}
            </span>
            <span className="ps-tech-name">{tech}</span>
          </li>
        );
      })}
    </ul>
  );
}
