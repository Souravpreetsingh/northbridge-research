import { Fragment, type CSSProperties } from "react";
import { cn } from "@/lib/utils/cn";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
  /**
   * Home/services/foreign exports render eyebrows at font-bold; the about
   * export renders them at the label default weight.
   */
  eyebrowBold?: boolean;
  /**
   * Heading entrance style:
   * - `words` lifts the title in word-by-word and pulses the green rule.
   * - `wipe` sweeps a left-to-right mask across the title (a different feel).
   * - `fade` gently fades the title in when the section becomes visible
   *   (applies only inside a `.fbx-reveal` wrapper, safe outside it).
   */
  animation?: "words" | "wipe" | "fade";
}

const DEFAULT_WRAPPER = "flex flex-col gap-space-xs max-w-3xl";
const DEFAULT_TITLE =
  "font-headline-lg text-headline-lg-mobile md:text-headline-lg uppercase text-primary tracking-tight";
const DEFAULT_DESCRIPTION = "font-body-md text-body-md text-on-surface-variant mt-space-xs";

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
  titleClassName,
  descriptionClassName,
  eyebrowBold = true,
  animation,
}: SectionHeadingProps) {
  const words = title.split(" ");
  const isWords = animation === "words";
  const isWipe = animation === "wipe";
  const isFade = animation === "fade";

  return (
    <div className={className ?? DEFAULT_WRAPPER}>
      <span
        aria-hidden="true"
        className={cn(
          "block h-[3px] w-12 bg-signal-green",
          isWords && "fbx-bar-breathe",
          isWipe && "fbx-bar-grow",
          isFade && "fbx-bar-fade",
        )}
      />
      <span
        className={cn(
          "font-label-sm text-label-sm tracking-widest text-signal-green uppercase",
          eyebrowBold && "font-bold",
          isWipe && "fbx-sweep-soft",
        )}
      >
        {eyebrow}
      </span>
      <h2 className={cn(DEFAULT_TITLE, titleClassName, isFade && "fbx-fade")}>
        {isWords ? (
          words.map((word, index) => (
            <Fragment key={`${word}-${index}`}>
              <span className="fbx-word" style={{ "--fbx-word-index": index } as CSSProperties}>
                {word}
              </span>
              {index < words.length - 1 ? " " : null}
            </Fragment>
          ))
        ) : isWipe ? (
          <span className="fbx-wipe">
            <span className="fbx-wipe-inner">{title}</span>
          </span>
        ) : (
          title
        )}
      </h2>
      {description ? <p className={cn(DEFAULT_DESCRIPTION, descriptionClassName)}>{description}</p> : null}
    </div>
  );
}
