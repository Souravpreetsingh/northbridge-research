"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { ReactNode } from "react";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Entrance style applied to the box. Defaults to a soft rise. */
  variant?: "up" | "scale";
  /** Seconds of delay before the reveal transition starts (0–1). */
  delay?: number;
  /** Cascade direct children one-by-one (60ms steps). */
  stagger?: boolean;
}

/**
 * Scroll-reveal wrapper.
 *
 * The IntersectionObserver stays active permanently.
 * - On entry: adds `is-visible` class (triggers animation)
 * - On exit:  removes `is-visible` class (allows re-animation)
 * This means every time the element scrolls into view it re-animates.
 */
export function Reveal({ children, className, variant = "up", delay = 0, stagger = false }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
          } else {
            el.classList.remove("is-visible");
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    if (el) observer.observe(el);

    // Clean up on unmount
    return () => observer.disconnect();
  }, []);

  const fbxVariant = variant === "scale" ? "fbx-reveal-scale" : "";
  const fxClass = className !== undefined ? `fbx-reveal ${className}` : "fbx-reveal";
  const finalClass = variant === "scale" ? `${fxClass} fbx-reveal-scale` : fxClass;

  return (
    <div ref={ref} className={finalClass} aria-hidden={true}>
      {children}
    </div>
  );
}
