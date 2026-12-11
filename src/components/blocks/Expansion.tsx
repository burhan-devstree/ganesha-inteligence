"use client";

import { useEffect, useRef, useState } from "react";
import { LOCATIONS } from "@/content/client";
import { pointsOf } from "@/content/requirement";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/motion";
import { Covers } from "@/components/ui/Covers";
import { Icon } from "@/components/ui/Icon";
import { SectionHead } from "@/components/ui/SectionHead";

/**
 * One chip is one production line. Scrolling adds the rest of the group to the
 * five lines of Phase 1, in the order the brief lists them.
 */

const STEPS: { title: string; points: string[] }[] = [
  { title: "Phase 1: five PET Chips lines at one plant", points: [] },
  { title: "More PET Chips locations", points: ["9:1"] },
  { title: "The washing lines", points: ["9:2"] },
  { title: "The rPET granule lines", points: ["9:3"] },
  { title: "Fibre and textile", points: ["9:4"] },
  { title: "Every plant, in three countries", points: ["9:5", "9:6", "9:7"] },
  { title: "One group view", points: ["9:8", "9:9", "9:10"] },
];

const LAST = STEPS.length - 1;

function Chips({ count, lit, from = 0, outline = false }: { count: number; lit: boolean; from?: number; outline?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={
            "h-3.5 w-7 rounded-full transition-[background-color,opacity,border-color] duration-500 " +
            (outline ? "border border-dashed " : "")
          }
          style={{
            transitionDelay: lit ? `${(from + i) * 28}ms` : "0ms",
            background: lit && !outline ? "var(--color-mint)" : "transparent",
            borderColor: outline ? (lit ? "var(--color-mint)" : "rgb(255 255 255 / 0.18)") : undefined,
            boxShadow: lit || outline ? undefined : "inset 0 0 0 1px rgb(255 255 255 / 0.16)",
          }}
        />
      ))}
    </div>
  );
}

function Row({
  on,
  label,
  note,
  children,
}: {
  on: boolean;
  label: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={
        "grid items-center gap-x-5 gap-y-2 border-b border-[var(--rule)] py-3.5 transition-opacity duration-500 sm:grid-cols-[11rem_minmax(0,1fr)] " +
        (on ? "opacity-100" : "opacity-45")
      }
    >
      <div>
        <p className="t-h4 text-[var(--fg)]">{label}</p>
        <p className="t-micro text-[var(--fg-3)]">{note}</p>
      </div>
      {children}
    </div>
  );
}

export function Expansion() {
  const scene = useRef<HTMLDivElement>(null);
  const [animated, setAnimated] = useState(false);
  const [step, setStep] = useState(LAST);
  const pts = Object.fromEntries(pointsOf("9").map((p) => [p.id, p.text.replace(/\.$/, "")]));

  useEffect(() => {
    const mq = window.matchMedia(`${MQ.desktop} and ${MQ.motion} and (min-height: 760px)`);
    const update = () => {
      setAnimated(mq.matches);
      if (!mq.matches) setStep(LAST);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useGSAP(
    () => {
      if (!animated || !scene.current) return;
      const st = ScrollTrigger.create({
        trigger: scene.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const next = Math.min(LAST, Math.floor(self.progress * (LAST + 0.999)));
          setStep((prev) => (prev === next ? prev : next));
        },
      });
      setStep(Math.min(LAST, Math.floor(st.progress * (LAST + 0.999))));
      gsap.fromTo(
        "[data-exp-progress]",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: scene.current, start: "top top", end: "bottom bottom", scrub: 0.4 } },
      );
      return () => st.kill();
    },
    { scope: scene, dependencies: [animated], revertOnUpdate: true },
  );

  const at = (n: number) => step >= n;

  const board = (
    <div className="rounded-[20px] border border-[var(--rule)] bg-[var(--surface)] p-5 sm:p-7">
      {/* the group layer arrives last and sits on top */}
      <div
        className={
          "mb-4 overflow-hidden rounded-[12px] border transition-colors duration-700 " +
          (at(6)
            ? "border-mint bg-mint text-ink"
            : "border-dashed border-[rgb(255_255_255/0.2)] bg-transparent text-[var(--fg-3)]")
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
          <p className="flex items-center gap-2 font-semibold">
            <Icon name="globe" size={18} />
            Group dashboard
          </p>
          <div className="flex items-end gap-4 t-micro">
            {[
              { l: "India", h: 22 },
              { l: "Nepal", h: 13 },
              { l: "Nigeria", h: 8 },
            ].map((b) => (
              <span key={b.l} className="flex items-end gap-1.5">
                <span
                  className={
                    "w-2.5 origin-bottom rounded-t-[3px] bg-current transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] " +
                    (at(6) ? "scale-y-100" : "scale-y-[0.2]")
                  }
                  style={{ height: b.h }}
                />
                {b.l}
              </span>
            ))}
            <span>production and cost, compared</span>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--rule)]">
        <Row on label="PET Chips lines" note={at(1) ? "Phase 1 plant and further locations" : "Phase 1 plant"}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Chips count={5} lit />
            <Chips count={8} lit={at(1)} />
          </div>
        </Row>
        <Row on={at(2)} label="Washing lines" note="More than ten">
          <Chips count={11} lit={at(2)} />
        </Row>
        <Row on={at(3)} label="rPET granule lines" note="About six to seven">
          <Chips count={7} lit={at(3)} />
        </Row>
        <Row on={at(4)} label="Fibre and textile" note="Manufacturing operations">
          <Chips count={12} lit={at(4)} />
        </Row>
      </div>

      <div
        className={
          "mt-5 grid gap-3 transition-opacity duration-500 sm:grid-cols-3 " + (at(5) ? "opacity-100" : "opacity-45")
        }
      >
        {(
          [
            { country: "India", places: [...LOCATIONS.india, "More facilities"], upcoming: false },
            { country: "Nepal", places: [...LOCATIONS.nepal], upcoming: false },
            { country: "Nigeria", places: [...LOCATIONS.nigeria], upcoming: true },
          ] as const
        ).map((c) => (
          <div
            key={c.country}
            className={
              "rounded-[12px] border p-3.5 transition-colors duration-500 " +
              (c.upcoming ? "border-dashed " : "") +
              (at(5) ? "border-[rgb(255_255_255/0.28)]" : "border-[var(--rule)]")
            }
          >
            <p className="t-h4 text-[var(--fg)]">{c.country}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {c.places.map((p) => (
                <li key={p} className="rounded-full bg-[rgb(255_255_255/0.08)] px-2.5 py-0.5 t-micro text-[var(--fg-2)]">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-4 t-micro text-[var(--fg-3)]">
        Plant names as published on ganeshaecosphere.com. Line counts as given in the brief. Chips
        are not assigned to plants.
      </p>
    </div>
  );

  const steps = (
    <ol className="relative">
      {animated ? (
        <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-[var(--rule)]">
          <span data-exp-progress className="absolute inset-0 origin-top bg-mint" />
        </span>
      ) : null}
      {STEPS.map((s, i) => {
        const on = animated ? step === i : true;
        const done = animated ? step > i : true;
        const body = (
          <div
            className={
              "relative py-2 pl-8 transition-opacity duration-300 " + (on || done ? "opacity-100" : "opacity-45")
            }
          >
            <span
              aria-hidden
              className={
                "absolute top-[13px] left-0 size-[15px] rounded-full border-2 transition-colors duration-300 " +
                (on || done ? "border-mint bg-mint" : "border-[var(--fg-3)] bg-[var(--bg)]")
              }
            />
            <p className={"t-h4 " + (on ? "text-[var(--fg)]" : "text-[var(--fg-2)]")}>{s.title}</p>
            {s.points.length ? (
              <div
                className={
                  "grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] " +
                  (on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")
                }
              >
                <ul className="min-h-0 space-y-0.5 overflow-hidden">
                  {s.points.map((id) => (
                    <li key={id} className="pt-0.5 t-small text-[var(--fg-2)]">
                      {pts[id]}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        );
        return s.points.length ? (
          <Covers key={s.title} ids={s.points} as="li" dim={false}>
            {body}
          </Covers>
        ) : (
          <li key={s.title}>{body}</li>
        );
      })}
    </ol>
  );

  const head = (
    <SectionHead title="From five lines to every plant in the group" clauses={["9"]}>
      The architecture is built so that Phase 1 is the first plant, not a one-off. Each step adds
      configuration, not a new system.
    </SectionHead>
  );

  if (!animated) {
    return (
      <section id="expansion" data-field="bottle" className="section-pad">
        <div className="wrap">
          {head}
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">{steps}</div>
            <div className="lg:col-span-7">{board}</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="expansion" data-field="bottle">
      <div ref={scene} className="relative h-[420vh]">
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-clip pt-[var(--nav-h)]">
          <div className="wrap grid items-center gap-x-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              {head}
              <div className="mt-6">{steps}</div>
            </div>
            <div className="lg:col-span-7">{board}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
