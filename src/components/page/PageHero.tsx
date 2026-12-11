"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { gsap, MQ, roomyMasks, SplitText, useGSAP } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";

/**
 * The top of every page: where you are, the page's one-line promise, and the
 * three facts each flow starts with (who, when, why).
 */
export function PageHero({
  title,
  line,
  who,
  when,
  why,
  crumb,
  children,
  field = "paper",
}: {
  title: string;
  line: ReactNode;
  who?: ReactNode;
  when?: ReactNode;
  why?: ReactNode;
  /** a parent page, for nested pages */
  crumb?: { href: string; label: string };
  /** optional extra under the facts, such as buttons */
  children?: ReactNode;
  field?: "paper" | "paper-2" | "bottle" | "floor";
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const h = ref.current?.querySelector<HTMLElement>("h1");
        if (!h) return;
        const split = SplitText.create(h, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) => {
            roomyMasks(self);
            return gsap.from(self.lines, { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.08 });
          },
        });
        gsap.from(ref.current!.querySelectorAll("[data-rise]"), {
          opacity: 0,
          y: 18,
          duration: 0.9,
          ease: "expo.out",
          delay: 0.2,
          stagger: 0.07,
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const facts = [
    { label: "Who uses it", value: who },
    { label: "Starts when", value: when },
    { label: "Why it matters", value: why },
  ].filter((f) => f.value);

  return (
    <section
      ref={ref}
      data-field={field}
      className="pt-[calc(var(--hero-top,var(--nav-h))+var(--hero-pad,clamp(56px,8vw,128px)))] pb-[var(--hero-pad,clamp(56px,7vw,112px))]"
    >
      <div className="wrap">
        {crumb ? (
          <Link
            data-rise
            href={crumb.href}
            className="mb-6 inline-flex min-h-11 items-center gap-1.5 t-small font-medium text-[var(--fg-2)] no-underline hover:text-[var(--fg)]"
          >
            <Icon name="chevronRight" size={15} className="rotate-180" />
            {crumb.label}
          </Link>
        ) : null}
        <h1 className="t-display max-w-[17ch] text-[var(--fg)]">{title}</h1>
        <p data-rise className="mt-6 max-w-[48ch] text-[clamp(1.2rem,0.8vw+1rem,1.5rem)] leading-[1.45] text-[var(--fg-2)]">
          {line}
        </p>

        {facts.length ? (
          <dl
            data-rise
            className="mt-[clamp(32px,4vw,64px)] grid gap-x-10 gap-y-8 border-t border-[var(--rule)] pt-8 md:grid-cols-3"
          >
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="t-small text-[var(--fg-3)]">{f.label}</dt>
                <dd className="mt-2 text-[1.12rem] leading-snug text-[var(--fg)]">{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {children ? (
          <div data-rise className="mt-10">
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}
