"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MQ, roomyMasks, SplitText, useGSAP } from "@/lib/motion";

/**
 * A section's heading, its one or two sentences, and the clauses of the brief
 * the section answers. The heading's lines rise out of a mask once, when the
 * heading first enters the viewport.
 */
export function SectionHead({
  title,
  children,
  className = "",
  as: Tag = "h2",
  size = "h2",
  wide = false,
}: {
  title: string;
  children?: ReactNode;
  /** kept for older call sites; brief clause numbers are no longer shown on pages */
  clauses?: string[];
  className?: string;
  as?: "h1" | "h2" | "h3";
  size?: "display" | "h2";
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const heading = ref.current?.querySelector<HTMLElement>("[data-split]");
        if (!heading) return;
        const split = SplitText.create(heading, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            roomyMasks(self);
            return gsap.from(self.lines, {
              yPercent: 108,
              duration: 0.95,
              ease: "expo.out",
              stagger: 0.07,
              scrollTrigger: { trigger: heading, start: "top 88%", once: true },
            });
          },
        });
        gsap.from(ref.current!.querySelectorAll("[data-follow]"), {
          opacity: 0,
          y: 14,
          duration: 0.8,
          ease: "expo.out",
          delay: 0.18,
          stagger: 0.06,
          scrollTrigger: { trigger: heading, start: "top 88%", once: true },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      <Tag
        data-split
        className={`${size === "display" ? "t-display" : "t-h2"} ${wide ? "max-w-[22ch]" : "max-w-[18ch]"} text-[var(--fg)]`}
      >
        {title}
      </Tag>
      {children ? (
        <div data-follow className="t-lede mt-5 max-w-[62ch] text-[var(--fg-2)]">
          {children}
        </div>
      ) : null}
    </div>
  );
}
