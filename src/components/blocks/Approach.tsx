"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import { Covers } from "@/components/ui/Covers";
import { Icon } from "@/components/ui/Icon";
import { SectionHead } from "@/components/ui/SectionHead";

/** Brief clause 11, in its own words. The note under each stage is ours. */
const STAGES: { id: string; title: string; body: string; note?: { text: string; href: string } }[] = [
  {
    id: "11:1",
    title: "Discovery and requirement validation",
    body: "Detailed discussions with management, IT, production, sales, inventory and maintenance stakeholders to validate functional requirements, data sources and business rules.",
    note: { text: "See what discovery needs from you", href: "/plan#discovery" },
  },
  {
    id: "11:2",
    title: "Technical assessment",
    body: "Assessment of Microsoft Dynamics 365, existing reporting systems, HMI and PLC infrastructure, data accessibility and integration feasibility.",
    note: { text: "See the data sources", href: "/how-it-works" },
  },
  {
    id: "11:3",
    title: "Dashboard design and prototyping",
    body: "Interactive dashboard concepts, user interfaces and maintenance workflows, prepared for stakeholder review and approval.",
    note: { text: "This page is a first pass at it", href: "/dashboards" },
  },
  {
    id: "11:4",
    title: "Platform development and integration",
    body: "Development of the agreed dashboard modules, data integration layer, user management and operational workflows.",
  },
  {
    id: "11:5",
    title: "Testing and business validation",
    body: "Validation of dashboard accuracy, KPI calculations, ERP integration, machinery connectivity and operational workflows against agreed acceptance criteria.",
  },
  {
    id: "11:6",
    title: "Pilot deployment",
    body: "Deployment at the selected PET Chips manufacturing location, followed by user training and operational validation.",
  },
  {
    id: "11:7",
    title: "Future expansion",
    body: "Gradual extension to additional manufacturing lines, business divisions and geographical locations, based on the outcomes of the pilot.",
    note: { text: "See the expansion path", href: "/growth" },
  },
];

function Stage({ s, n, wide }: { s: (typeof STAGES)[number]; n: number; wide: boolean }) {
  return (
    <Covers
      ids={[s.id]}
      as="li"
      dim={false}
      className={
        "relative flex shrink-0 flex-col border-l border-line " +
        (wide ? "w-[min(430px,34vw)] px-8 pt-10 pb-2" : "px-5 py-6")
      }
    >
      <span
        aria-hidden
        className={"absolute left-[-7px] size-[13px] rounded-full border-2 border-[var(--color-pet)] bg-paper " + (wide ? "top-[-7px]" : "top-7")}
      />
      <p className="text-[clamp(2.6rem,4vw,3.6rem)] leading-none font-semibold tracking-[-0.02em] text-[var(--color-pet)] t-num">
        {n}
      </p>
      <h3 className="mt-4 t-h3 text-ink">{s.title}</h3>
      <p className="mt-3 max-w-[40ch] text-ink-2">{s.body}</p>
      {s.note ? (
        <a
          href={s.note.href}
          className="group/n mt-4 inline-flex min-h-11 items-center gap-2 self-start font-semibold text-[var(--accent)] underline decoration-[color-mix(in_oklab,var(--accent)_35%,transparent)] underline-offset-4 hover:decoration-[var(--accent)]"
        >
          {s.note.text}
          <Icon
            name="arrowRight"
            size={16}
            className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/n:translate-x-1"
          />
        </a>
      ) : null}
    </Covers>
  );
}

export function Approach() {
  const scene = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`${MQ.desktop} and ${MQ.motion}`);
    const update = () => setAnimated(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useGSAP(
    () => {
      if (!animated || !scene.current || !track.current) return;
      const el = track.current;
      // Stops sit on card edges, so no card rests half off-screen. The track ends at the first
      // card from which every remaining card fits in view.
      const stops = () => {
        const cards = [...el.children] as HTMLElement[];
        const view = el.parentElement!.clientWidth;
        const lefts = cards.map((c) => c.offsetLeft);
        const end = lefts.find((l) => el.scrollWidth - l <= view) ?? lefts[lefts.length - 1];
        return lefts.filter((l) => l <= end);
      };
      const distance = () => stops().at(-1) ?? 0;
      const st = {
        trigger: scene.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
        invalidateOnRefresh: true,
        snap: {
          snapTo: (v: number) => {
            const d = distance();
            if (!d) return v;
            const pts = stops().map((l) => l / d);
            return pts.reduce((a, c) => (Math.abs(c - v) < Math.abs(a - v) ? c : a), pts[0]);
          },
          duration: { min: 0.2, max: 0.6 },
          delay: 0.08,
          ease: "power2.out",
        },
      };
      gsap.to(el, { x: () => -distance(), ease: "none", scrollTrigger: st });
      // the chip that travels the rail: one batch moving through seven stations
      gsap.fromTo(
        "[data-rail-fill]",
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: st },
      );
    },
    { scope: scene, dependencies: [animated], revertOnUpdate: true },
  );

  const head = (
    <SectionHead title="Seven stages, from discovery to pilot and beyond" clauses={["11"]} wide>
      The order is the one in your brief. Nothing is built before the requirement and the data sources
      are validated with your teams.
    </SectionHead>
  );

  if (!animated) {
    return (
      <section id="approach" data-field="paper" className="section-pad">
        <div className="wrap">
          {head}
          <ol className="mt-10 ml-2">
            {STAGES.map((s, i) => (
              <Stage key={s.id} s={s} n={i + 1} wide={false} />
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section id="approach" data-field="paper">
      <div ref={scene} className="relative h-[340vh]">
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-clip pt-[var(--nav-h)]">
          <div className="wrap">{head}</div>
          <div className="mt-[clamp(28px,5vh,64px)] overflow-visible pl-[max(var(--gutter),calc((100vw-1320px)/2))]">
            <div className="relative">
              <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
              <span
                data-rail-fill
                aria-hidden
                className="absolute top-[-1px] left-0 h-[3px] w-screen origin-left rounded-full bg-[var(--color-pet)]"
              />
              <ol ref={track} className="flex w-max pr-[max(var(--gutter),calc((100vw-1320px)/2))] will-change-transform">
                {STAGES.map((s, i) => (
                  <Stage key={s.id} s={s} n={i + 1} wide />
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
