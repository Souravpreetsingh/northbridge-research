import { LinePattern } from "@/components/brand/Backdrop";
import { MaterialIcon } from "@/components/icons/MaterialIcon";
import type { IconName } from "@/lib/design/icons";

const VALUE_ITEMS: { icon: IconName; title: string; description: string }[] = [
  { icon: "menu_book", title: "Research-Driven", description: "Academic rigour & evidence" },
  { icon: "psychology", title: "Professional Expertise", description: "Specialized domain experts" },
  { icon: "lock", title: "Confidential & Reliable", description: "Strict NDA & data protection" },
  { icon: "flowsheet", title: "Structured Delivery", description: "Milestone-based execution" },
  { icon: "public", title: "Global Support", description: "Cross-timezone assistance" },
];

/** One value card. Fixed width so the marquee track measures predictably. */
function ValueCard({ item }: { item: (typeof VALUE_ITEMS)[number] }) {
  return (
    <div className="flex w-[264px] shrink-0 items-center gap-space-sm rounded-lg border border-outline-variant/50 bg-surface-bright p-space-sm transition-shadow hover:shadow-md">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-bright text-signal-green">
        <MaterialIcon name={item.icon} className="text-[22px]" />
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-label-md text-label-md font-bold text-primary">{item.title}</span>
        <span className="truncate font-body-sm text-[12px] text-on-surface-variant">{item.description}</span>
      </div>
    </div>
  );
}

export function ValueStrip() {
  return (
    <section className="fbx-marquee relative w-full overflow-hidden border-y border-outline-variant/40 bg-surface-container-highest py-space-xl">
      <LinePattern pattern="diagonal" className="opacity-40" />

      {/* Soft edges so cards dissolve instead of clipping mid-shape. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-16 bg-gradient-to-r from-surface-container-highest to-transparent md:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 bg-gradient-to-l from-surface-container-highest to-transparent md:w-28"
      />

      <div className="relative z-10">
        <div className="fbx-marquee-track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1 ? true : undefined}
              className="flex shrink-0 gap-space-md pr-space-md"
            >
              {VALUE_ITEMS.map((item) => (
                <ValueCard key={`${copy}-${item.title}`} item={item} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
