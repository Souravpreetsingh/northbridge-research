import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroBackdrop } from "@/components/brand/Backdrop";
import { SITE } from "@/lib/design/site";

export function AboutHero() {
  return (
    <section className="fbx-hero relative w-full overflow-hidden bg-haze pt-space-2xl pb-space-3xl md:pt-space-3xl md:pb-space-4xl px-margin-mobile md:px-margin border-b border-outline-variant/60">
      <HeroBackdrop pattern="grid" block="right" diagonals="top-left" />
      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-2xl items-center">
        <div className="lg:col-span-7 flex flex-col items-start gap-space-lg">
          <div
            data-hero-item
            style={{ "--fbx-hero-delay": "80ms" } as CSSProperties}
            className="inline-flex items-center gap-space-xs px-space-md py-1 rounded-full bg-surface-container-high/80 border border-outline-variant/30 backdrop-blur-md"
          >
            <span className="w-2 h-2 rounded-full bg-signal-green animate-pulse" />
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
              About Northbridge Research
            </span>
          </div>
          <h1
            data-hero-item
            style={{ "--fbx-hero-delay": "140ms" } as CSSProperties}
            className="font-headline-xl text-headline-xl-mobile md:text-headline-xl tracking-tight text-primary uppercase"
          >
            Built around one
            <br />
            <span className="text-secondary">accountable chain.</span>
          </h1>
          <p
            data-hero-item
            style={{ "--fbx-hero-delay": "200ms" } as CSSProperties}
            className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed"
          >
            {SITE.about}
          </p>
          <div
            data-hero-item
            style={{ "--fbx-hero-delay": "280ms" } as CSSProperties}
            className="flex flex-wrap items-center gap-space-md pt-space-xs"
          >
            <Link
              href="/services"
              className="fbx-btn inline-flex items-center justify-center px-space-xl py-3.5 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg font-medium hover:opacity-90 shadow-[0_4px_24px_rgba(13,95,64,0.15)]"
            >
              Explore Our Services
            </Link>
            <Link
              href="/contact"
              className="fbx-btn inline-flex items-center justify-center px-space-xl py-3.5 rounded-lg bg-transparent border border-outline-variant/60 text-primary font-label-lg text-label-lg font-medium hover:bg-surface-container"
            >
              Contact Us
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 relative w-full">
          <div
            data-hero-item
            style={{ "--fbx-hero-delay": "120ms" } as CSSProperties}
            className="relative w-full aspect-square max-w-md mx-auto bg-gradient-to-b from-surface-container to-surface-container-lowest p-space-lg rounded-xl border border-outline-variant/30 shadow-[0_16px_40px_rgba(32,39,34,0.16)] flex flex-col justify-between overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(#167A52_1px,transparent_1px)] [background-size:16px_16px] opacity-15" />
            <div className="relative z-10 flex items-center justify-between pb-space-md border-b border-outline-variant/20">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" />
                <span className="w-2.5 h-2.5 rounded-full bg-outline-variant/60" />
                <span className="w-2.5 h-2.5 rounded-full bg-signal-green" />
              </div>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-mono">
                SYS // CORE.MATRIX
              </span>
            </div>
            <div className="relative z-10 my-auto py-space-md flex flex-col items-center justify-center">
              <svg
                className="w-full h-44 text-deep-sage/40"
                fill="none"
                viewBox="0 0 320 180"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="160" cy="90" r="70" stroke="currentColor" strokeDasharray="3 3" strokeWidth="1" />
                <circle cx="160" cy="90" r="40" stroke="currentColor" strokeWidth="1" />
                <line stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" x1="60" x2="260" y1="90" y2="90" />
                <line stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" x1="160" x2="160" y1="20" y2="160" />
                <path d="M 60 120 Q 110 50 160 85 T 260 40" fill="none" stroke="#167A52" strokeWidth="2" />
                <circle
                  className="animate-ping"
                  cx="160"
                  cy="85"
                  fill="#167A52"
                  r="4"
                  style={{ animationDuration: "3s" }}
                />
                <circle cx="160" cy="85" fill="#167A52" r="3" />
                <circle cx="260" cy="40" fill="#167A52" r="3" />
                <circle cx="60" cy="120" fill="#B9DCC9" r="3" />
              </svg>
              <div className="grid grid-cols-2 gap-space-sm w-full mt-space-sm">
                <div className="flex items-center justify-between p-space-sm rounded bg-surface-container-high/60 border border-outline-variant/30">
                  <span className="font-label-sm text-label-sm text-on-surface">Research</span>
                  <span className="font-label-sm text-label-sm text-signal-green font-mono">99.4%</span>
                </div>
                <div className="flex items-center justify-between p-space-sm rounded bg-surface-container-high/60 border border-outline-variant/30">
                  <span className="font-label-sm text-label-sm text-on-surface">Analysis</span>
                  <span className="font-label-sm text-label-sm text-signal-green font-mono">Active</span>
                </div>
                <div className="flex items-center justify-between p-space-sm rounded bg-surface-container-high/60 border border-outline-variant/30">
                  <span className="font-label-sm text-label-sm text-on-surface">Strategy</span>
                  <span className="font-label-sm text-label-sm text-secondary font-mono">Mapped</span>
                </div>
                <div className="flex items-center justify-between p-space-sm rounded bg-surface-container-high/60 border border-outline-variant/30">
                  <span className="font-label-sm text-label-sm text-on-surface">Execution</span>
                  <span className="font-label-sm text-label-sm text-primary font-mono">Sync</span>
                </div>
              </div>
            </div>
            <div className="relative z-10 pt-space-sm flex items-center justify-between border-t border-outline-variant/20 text-on-surface-variant font-label-sm text-label-sm">
              <span>METHODOLOGY INTEGRATED</span>
              <span className="text-secondary font-medium">100% DISCIPLINED</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
