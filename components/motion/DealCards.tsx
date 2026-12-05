"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface DealCardsProps {
  children: ReactNode;
  className?: string;
}

/**
 * Grid whose direct children start stacked at the grid's centre like a deck
 * of cards, then fan out into their slots once the grid scrolls into view.
 *
 * Offsets are derived from layout metrics (`offsetLeft`/`offsetTop`), which
 * ignore transforms — so the deal transforms never feed back into the
 * measurements, even after a resize.
 */
export function DealCards({ children, className }: DealCardsProps) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    if (cards.length === 0) return;

    const place = () => {
      const centerX = el.offsetWidth / 2;
      const centerY = el.offsetHeight / 2;
      cards.forEach((card, index) => {
        const cardX = card.offsetLeft + card.offsetWidth / 2;
        const cardY = card.offsetTop + card.offsetHeight / 2;
        card.style.setProperty("--deal-x", `${centerX - cardX}px`);
        card.style.setProperty("--deal-y", `${centerY - cardY}px`);
        card.style.setProperty("--deal-r", `${((index * 7) % 11) - 5}deg`);
        card.style.setProperty("--deal-delay", `${index * 90}ms`);
      });
    };

    el.classList.add("fbx-deal-cards");
    place();

    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-dealt");
      return () => {
        el.classList.remove("fbx-deal-cards", "is-dealt");
      };
    }

    // Web fonts can change card heights after mount; re-centre the deck until
    // it has been dealt (offset metrics ignore transforms, so this is safe).
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!el.classList.contains("is-dealt")) place();
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          el.classList.add("is-dealt");
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);

    const onResize = () => {
      if (el.classList.contains("is-dealt")) return;
      place();
    };
    window.addEventListener("resize", onResize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      el.classList.remove("fbx-deal-cards", "is-dealt");
    };
  }, []);

  return (
    <div ref={ref} className={cn("fbx-deal-cards", className)}>
      {children}
    </div>
  );
}
