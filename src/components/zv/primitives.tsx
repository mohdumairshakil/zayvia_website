import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/config/assets";

/** Four-point star from the ZAYVIA logo, with hairlines either side. */
export function StarDivider({ className, width = "w-40" }: { className?: string; width?: string }) {
  return (
    <span className={cn("flex items-center gap-3", width, className)} aria-hidden>
      <span className="divider-line h-px flex-1 bg-current" />
      <Star className="size-3 shrink-0" />
      <span className="divider-line h-px flex-1 bg-current" />
    </span>
  );
}

export function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 0c.6 7 1.9 10.4 12 12-10.1 1.6-11.4 5-12 12-.6-7-1.9-10.4-12-12C10.1 10.4 11.4 7 12 0Z" />
    </svg>
  );
}

/** Reveals children when they scroll into view. Content stays visible without JS. */
export function Reveal({
  as: Tag = "div",
  className,
  delay = 0,
  variant = "rise",
  children,
}: {
  as?: ElementType;
  className?: string;
  delay?: number;
  variant?: "rise" | "mask";
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        if (e?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref}
      className={cn(variant === "mask" ? "reveal-mask" : "reveal", visible && "is-visible", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

export function TextLink({ hash, children, tone = "dark" }: { hash: string; children: ReactNode; tone?: "dark" | "light" }) {
  return (
    <Link
      to="/"
      hash={hash}
      className={cn("link-zv type-button inline-flex items-center gap-2", tone === "light" ? "text-on-dark" : "text-primary")}
    >
      {children} <span aria-hidden>→</span>
    </Link>
  );
}

export function Img({ asset, className, eager }: { asset: ImageAsset; className?: string; eager?: boolean }) {
  if (!asset.src) return <div className={cn("h-full w-full bg-stone", className)} role="img" aria-label={asset.alt} />;
  return (
    <img
      src={asset.src}
      alt={asset.alt}
      width={asset.width}
      height={asset.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
