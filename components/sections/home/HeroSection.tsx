import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroBackdrop } from "@/components/brand/Backdrop";
import ChinchillaRind from "@/components/brand/ChinchillaRind";
import { CornerAccent } from "@/components/brand/Geometry";
import VectorWordmark from "@/components/brand/VectorWordmark";
import { MaterialIcon } from "@/components/icons/MaterialIcon";

export function HeroSection() {
  return (
    <section className="fbx-hero relative w-full overflow-hidden bg-haze text-primary pt-12 pb-24 md:pt-16 md:pb-20 lg:pt-20 lg:pb-32 px-margin-mobile md:px-margin border-b border-outline-variant/60">
      {/* Structured background: line pattern, diagonal rules & angled green block */}
      <HeroBackdrop pattern="grid" block="right" diagonals="top-left" />
      <CornerAccent corner="top-right" tone="on-light" size="lg" className="-top-8 -right-10" />

      <div className="relative z-10 grid grid-cols-1 items-start gap-y-space-md gap-x-space-2xl lg:grid-cols-12 lg:items-center lg:gap-space-2xl">
        {/* Left Column: Copy & Actions */}
        <div className="contents lg:col-span-7 lg:flex lg:flex-col lg:items-start lg:gap-space-lg lg:px-margin-mobile">
          <div className="order-1 col-span-1 flex flex-col items-start gap-space-lg px-margin-mobile lg:contents">
            <div
              data-hero-item
              style={{ "--fbx-hero-delay": "80ms" } as CSSProperties}
              className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container-high/80 backdrop-blur-md border border-outline-variant/30"
            >
              <span className="w-2 h-2 rounded-full bg-signal-green animate-pulse" />
              <span className="font-label-md text-label-md tracking-widest text-on-surface uppercase font-medium">
                Professional Services
              </span>
            </div>
            {/* Accessible heading for search engines and assistive tech; the
                animated wordmark below is the visual treatment. */}
            <h1 className="sr-only">Research. Analyse. Create. Deliver.</h1>
            <div
              data-hero-item
              aria-hidden="true"
              style={{ "--fbx-hero-delay": "140ms" } as CSSProperties}
              className="w-full max-w-[640px] h-[clamp(14rem,60vw,16rem)] md:max-w-[520px] md:h-[clamp(14rem,47vw,22rem)] lg:max-w-[640px] lg:h-[clamp(16rem,36vw,28rem)]"
            >
              <VectorWordmark
                accent="rgba(2, 32, 21, 0.55)"
                background="transparent"
                shade="#043324"
                style={{ minHeight: 0, minWidth: 0 }}
                text={"Research.\nAnalyse.\nCreate.\nDeliver."}
                textColor="#022015"
              />
            </div>
          </div>
          <div className="order-3 col-span-1 flex flex-col items-start gap-space-lg px-margin-mobile lg:contents">
            <div
              data-hero-item
              style={{ "--fbx-hero-delay": "280ms" } as CSSProperties}
              className="flex flex-wrap items-center gap-space-md pt-space-xs w-full sm:w-auto"
            >
              <Link
                href="/contact"
                className="fbx-btn inline-flex items-center justify-center px-space-xl py-space-md rounded-lg font-label-lg text-label-lg bg-primary text-on-primary font-semibold hover:bg-[#08452F] shadow-md"
              >
                Get a Free Consultation
              </Link>
              <a
                href="#services-matrix"
                className="fbx-btn inline-flex items-center justify-center px-space-xl py-space-md rounded-lg font-label-lg text-label-lg bg-transparent text-primary font-medium hover:bg-primary/10 border border-primary/40"
              >
                Explore Services
              </a>
            </div>
            <div
              data-hero-item
              style={{ "--fbx-hero-delay": "360ms" } as CSSProperties}
              className="flex items-center gap-space-sm pt-space-md text-on-surface-variant/80 border-t border-outline-variant/20 w-full max-w-lg"
            >
              <MaterialIcon name="verified" className="text-signal-green text-[18px]" />
              <span className="font-label-sm text-label-sm tracking-wide">
                Structured expertise. Reliable delivery. Global support.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Animated fur-helix research core */}
        <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:items-end">
          <div
            data-hero-item
            style={{ "--fbx-hero-delay": "120ms" } as CSSProperties}
            className="relative order-2 col-span-1 w-full max-w-[620px] justify-self-center aspect-[1200/800] md:max-w-[500px] lg:order-none lg:max-w-[620px] lg:justify-self-auto lg:scale-105 lg:origin-right"
          >
            <ChinchillaRind
              background="transparent"
              baseColor="#7D7D7D"
              color="#F2F2F2"
              coreLook={{ show: true, color: "#167A52", glow: 70 }}
              respectReducedMotion={false}
              size={1200}
              style={{ width: "100%", height: "100%" }}
            />
          </div>
          {/* Moved paragraph element to right side below the graphic */}
          <p
            data-hero-item
            style={{ "--fbx-hero-delay": "200ms" } as CSSProperties}
            className="order-4 col-span-1 font-body-lg text-body-lg text-on-surface-variant max-w-xl text-center lg:order-none lg:mt-6 lg:text-right"
          >
            Professional research, business, accounting, data and digital support for students, professionals, startups
            and businesses worldwide.
          </p>
        </div>
      </div>
    </section>
  );
}
