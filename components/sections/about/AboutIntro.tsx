import { MaterialIcon } from "@/components/icons/MaterialIcon";
import { SectionHeading } from "@/components/sections/SectionHeading";

export function AboutIntro() {
  return (
    <section className="w-full bg-surface-container-lowest py-space-3xl px-margin-mobile md:px-margin border-t border-outline-variant/20">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          eyebrow="Who We Are"
          title="Support that combines research, expertise and execution."
          animation="words"
          className="flex flex-col gap-space-xs mb-space-2xl"
          titleClassName="max-w-3xl"
          eyebrowBold={false}
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-2xl items-start">
          <div className="lg:col-span-7 flex flex-col gap-space-lg text-on-surface-variant font-body-lg text-body-lg leading-relaxed">
            <p>
              We work with students, professionals, startups and businesses that need dependable expertise to research
              ideas, organize information, solve business challenges and turn requirements into professional
              deliverables.
            </p>
            <div className="p-space-lg rounded-xl bg-surface-container border-l-4 border-signal-green text-primary">
              <p className="font-headline-sm text-headline-sm font-semibold tracking-tight text-primary">
                &quot;Expertise should make complex work simpler&quot;
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">
                Every deliverable is crafted to provide immediate operational clarity and structural rigor.
              </p>
            </div>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-space-md">
            <div className="p-space-lg rounded-xl bg-surface-container border border-outline-variant/30 flex flex-col gap-space-md hover:border-signal-green/40 transition-colors">
              <MaterialIcon name="manage_search" className="text-signal-green text-3xl" />
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                Pillar 01
              </span>
              <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Research</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Evidence-based inquiry grounded in primary data &amp; verified sources.
              </p>
            </div>
            <div className="p-space-lg rounded-xl bg-surface-container border border-outline-variant/30 flex flex-col gap-space-md hover:border-signal-green/40 transition-colors">
              <MaterialIcon name="analytics" className="text-secondary text-3xl" />
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                Pillar 02
              </span>
              <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Analysis</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Converting dense datasets and variables into actionable patterns.
              </p>
            </div>
            <div className="p-space-lg rounded-xl bg-surface-container border border-outline-variant/30 flex flex-col gap-space-md hover:border-signal-green/40 transition-colors">
              <MaterialIcon name="insights" className="text-secondary text-3xl" />
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                Pillar 03
              </span>
              <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Strategy</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Structuring actionable frameworks aligned with commercial goals.
              </p>
            </div>
            <div className="p-space-lg rounded-xl bg-surface-container border border-outline-variant/30 flex flex-col gap-space-md hover:border-signal-green/40 transition-colors">
              <MaterialIcon name="task_alt" className="text-signal-green text-3xl" />
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                Pillar 04
              </span>
              <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Execution</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Delivering polished, audited, ready-to-deploy final outputs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const MISSION_STEPS: { number: string; title: string; description: string; numberClass: string }[] = [
  {
    number: "01",
    title: "Understand",
    description: "Understand the need down to the exact scope and foundational objectives.",
    numberClass: "text-signal-green",
  },
  {
    number: "02",
    title: "Research",
    description: "Research the problem thoroughly across empirical and domain sources.",
    numberClass: "text-secondary",
  },
  {
    number: "03",
    title: "Create",
    description: "Create the solution with clear structure, precision, and elegance.",
    numberClass: "text-secondary",
  },
  {
    number: "04",
    title: "Deliver",
    description: "Deliver with confidence, clarity, and readiness for stakeholders.",
    numberClass: "text-primary",
  },
];

export function AboutMission() {
  return (
    <section className="w-full bg-surface-container-lowest py-space-3xl px-margin-mobile md:px-margin border-t border-outline-variant/40">
      <div className="max-w-7xl mx-auto flex flex-col gap-space-2xl">
        <SectionHeading
          eyebrow="Our Mission"
          title="To make professional expertise more accessible, structured and reliable."
          description="Our mission is to help clients move from questions and requirements to clear, useful and professionally prepared outcomes through research, analysis, creativity and disciplined execution."
          animation="wipe"
          className="flex flex-col gap-space-xs max-w-3xl"
          descriptionClassName="font-body-lg text-body-lg text-on-surface-variant mt-space-sm"
          eyebrowBold={false}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md pt-space-lg border-t border-outline-variant/20">
          {MISSION_STEPS.map((step) => (
            <div
              key={step.number}
              className="p-space-lg rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col justify-between h-56"
            >
              <span className={`font-headline-md text-headline-md font-mono font-bold ${step.numberClass}`}>
                {step.number}
              </span>
              <div>
                <h3 className="font-headline-sm text-headline-sm text-primary font-bold mb-1">{step.title}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutVision() {
  return (
    <section className="w-full bg-surface py-space-3xl px-margin-mobile md:px-margin border-t border-outline-variant/20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-2xl items-center">
        <div className="lg:col-span-6 flex flex-col gap-space-md">
          <SectionHeading
            eyebrow="Our Vision"
            title="To become a trusted global partner for professional support and business solutions."
            description="We envision Northbridge Research as a reliable professional-services platform connecting expertise with the people and organizations that need it — across research, business, accounting, data and digital operations."
            animation="words"
            className="flex flex-col gap-space-md"
            descriptionClassName="font-body-lg text-body-lg text-on-surface-variant leading-relaxed"
            eyebrowBold={false}
          />
          <div className="grid grid-cols-2 gap-space-md pt-space-sm">
            <div className="flex flex-col gap-1 p-space-md rounded-lg bg-surface-container border border-outline-variant/30">
              <span className="font-headline-sm text-headline-sm text-primary font-bold">Global Reach</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Borderless collaborative execution tailored to regional compliance.
              </span>
            </div>
            <div className="flex flex-col gap-1 p-space-md rounded-lg bg-surface-container border border-outline-variant/30">
              <span className="font-headline-sm text-headline-sm text-primary font-bold">Zero Overhead</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Direct access to specialists without institutional bureaucracy.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
