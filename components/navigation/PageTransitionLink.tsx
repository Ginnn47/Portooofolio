"use client";

import Link from "next/link";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { usePageTransition } from "@/components/navigation/PageTransition";

type PageTransitionLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children: ReactNode;
};

export default function PageTransitionLink({ href, onClick, children, ...props }: PageTransitionLinkProps) {
  const pathname = usePathname();
  const { navigate } = usePageTransition();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const normalize = (p: string) => p.replace(/\/+$/, "") || "/";
    const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
    const target = new URL(href, window.location.href);
    const rawTargetPath =
      basePath && target.pathname.startsWith(basePath)
        ? target.pathname.slice(basePath.length) || "/"
        : target.pathname;
    if (normalize(rawTargetPath) === normalize(pathname)) return;

    event.preventDefault();
    navigate(href);
  };

  // Disable Next.js 16 static-export segment prefetch (requests dot-joined paths while export writes nested folders).
  return (
    <Link href={href} prefetch={false} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
