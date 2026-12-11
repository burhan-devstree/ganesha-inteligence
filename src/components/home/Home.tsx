"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PUBLISHED } from "@/content/client";
import { pointsOf } from "@/content/requirement";
import { LINES, PLANT } from "@/content/sample";
import { PAGES } from "@/content/site";
import { gsap, MQ, roomyMasks, SplitText, useGSAP } from "@/lib/motion";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ChipStack } from "./ChipStack";
import { PlantTwin } from "./PlantTwin";
import { LiveMap } from "./LiveMap";
import { SystemPicture } from "./SystemPicture";

/* ------------------------------------------------------------------ hero */

function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const h = ref.current!.querySelector<HTMLElement>("h1")!;
        const split = SplitText.create(h, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) => {
            roomyMasks(self);
            return gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.09 });
          },
        });
        gsap.from(ref.current!.querySelectorAll("[data-rise]"), {
          opacity: 0,
          y: 18,
          duration: 1,
          ease: "expo.out",
          delay: 0.35,
          stagger: 0.08,
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      data-field="bottle"
      className="relative overflow-hidden pt-[calc(var(--nav-h)+clamp(48px,7vw,112px))] pb-[clamp(56px,7vw,104px)]"
    >
      <div className="wrap grid items-end gap-x-16 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h1 className="t-display max-w-[13ch]">See the whole plant on one screen</h1>
          <p data-rise className="mt-7 max-w-[42ch] text-[clamp(1.15rem,0.8vw+1rem,1.4rem)] leading-[1.5] text-[var(--fg-2)]">
            A working preview of Ganesha Intelligence, the manufacturing intelligence platform for Ganesha Ecosphere. It
            reads Dynamics 365 and the machines, and turns them into daily answers for every team.
          </p>
          <div data-rise className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/how-it-works" icon="arrowRight">
              Take the tour
            </ButtonLink>
            <ButtonLink href="/breakdowns" variant="outline" icon="play" iconSide="start">
              Watch a breakdown
            </ButtonLink>
          </div>
          <p data-rise className="mt-10 max-w-[46ch] t-small text-[var(--fg-3)]">
            Phase 1 starts with the PET Chips division: one plant, five lines. Every figure on these
            pages is sample data.
          </p>
        </div>

        <div data-rise className="lg:col-span-6">
          <p className="t-small text-[var(--fg-3)]">Made yesterday, five lines</p>
          <p className="mt-1 text-[clamp(2.6rem,4vw,3.6rem)] leading-none font-semibold tracking-[-0.02em]">
            {PLANT.net} <span className="text-[1.1rem] font-medium tracking-normal text-[var(--fg-3)]">MT</span>
          </p>
          <div className="relative mt-6 h-[clamp(260px,34vw,420px)]">
            <ChipStack
              lines={LINES.map((l) => ({ name: l.name, value: l.net, capacity: l.capacity }))}
              onGeometry={() => {}}
              trigger={ref}
            />
          </div>
          <div className="mt-3 grid grid-cols-5 gap-[clamp(10px,3.5%,28px)] border-t border-[var(--rule)] pt-3" aria-hidden>
            {LINES.map((l) => (
              <p key={l.name} className="t-small">
                <span className="block font-medium text-[var(--fg)]">{l.name}</span>
                <span className="text-[var(--fg-3)] t-num">{l.net} MT</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ one picture */

function OnePicture() {
  return (
    <>
      <PlantTwin />
      <LiveMap />
      <section data-field="paper" className="section-pad" data-covers="1:1 1:2 2:1">
        <div className="wrap">
          <h2 className="t-h2 max-w-[20ch]">Now all of it at once</h2>
          <p className="mt-5 max-w-[58ch] t-lede text-[var(--fg-2)]">
            Data comes in from the ERP, the machines and the people on the floor. Each team sees the part
            that is theirs. Pick any box to trace it.
          </p>
          <div className="mt-[clamp(32px,4vw,56px)]">
            <SystemPicture />
          </div>

          <ul className="mt-[clamp(48px,6vw,96px)] grid gap-x-12 gap-y-10 md:grid-cols-3">
            {[
              { icon: "database" as IconName, t: "Dynamics 365 stays the ERP", b: "The platform only reads from it. Nothing is written back." },
              { icon: "eye" as IconName, t: "Machines are only read", b: "It listens to signals. It never changes how a machine is controlled." },
              { icon: "layers" as IconName, t: "Two products in one", b: "Dashboards that show information, and a breakdown system people act in, minute by minute." },
            ].map((x) => (
              <li key={x.t} className="border-t-2 border-[var(--color-pet)] pt-6">
                <Icon name={x.icon} size={24} className="text-[var(--color-pet)]" />
                <p className="mt-4 t-h3">{x.t}</p>
                <p className="mt-2 max-w-[36ch] text-[var(--fg-2)]">{x.b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------- objectives */

const OBJECTIVE_PAGE = [
  "/how-it-works",
  "/dashboards",
  "/dashboards/reports",
  "/dashboards/production",
  "/dashboards/contracts",
  "/dashboards/inventory",
  "/breakdowns/control-room",
  "/breakdowns",
  "/growth",
];

/** What each goal's page proves, in one figure. */
const PROOF: Record<string, { v: string; l: string }> = {
  "/how-it-works": { v: "15 min", l: "between Dynamics 365 updates, read only" },
  "/dashboards": { v: `${PLANT.net} MT`, l: `made yesterday, ${PLANT.util}% of capacity` },
  "/dashboards/reports": { v: "4 levels", l: "from a dashboard figure down to each entry" },
  "/dashboards/production": { v: `${LINES[2].yield}%`, l: "Line 3 yield, the lowest of the five" },
  "/dashboards/contracts": { v: "250 MT", l: "free to sell after every promise" },
  "/dashboards/inventory": { v: "6 days", l: "of chips left, under the 7-day warning" },
  "/breakdowns/control-room": { v: "15 min", l: "for each department to reach a stopped machine" },
  "/breakdowns": { v: "2 h 28 min", l: "of downtime, every minute on record" },
  "/growth": { v: "1 to many", l: "plants, by configuration, not a rebuild" },
};

function Objectives() {
  const objectives = pointsOf("2");
  const byHref = Object.fromEntries(PAGES.map((p) => [p.href, p]));
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const page = byHref[OBJECTIVE_PAGE[active]];
  const proof = PROOF[page.href];

  return (
    <section data-field="paper-2" className="section-pad">
      <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+48px)]">
            <h2 className="t-h2 max-w-[14ch]">Nine goals, and where to see each one</h2>
            <p className="mt-5 max-w-[38ch] t-lede text-[var(--fg-2)]">
              Every goal in your requirement has a page that shows it working. Point at one to preview it.
            </p>
            <div data-field="floor" className="mt-8 hidden overflow-hidden rounded-[24px] bg-[var(--bg)] p-6 text-[var(--fg)] lg:block" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={page.href + active}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-[12px] bg-[var(--color-mint)] text-[var(--color-ink)]">
                      <Icon name={page.icon} size={20} />
                    </span>
                    <span>
                      <span className="block t-micro text-[var(--fg-3)]">Goal {active + 1} is shown on</span>
                      <span className="block font-semibold">{page.title}</span>
                    </span>
                  </p>
                  <p className="mt-6 font-[family-name:var(--font-heading)] text-[clamp(2.2rem,3vw,3.2rem)] leading-none font-bold text-[var(--color-mint)]">{proof.v}</p>
                  <p className="mt-2 text-[var(--fg-2)]">{proof.l}</p>
                  <div className="mt-6 flex h-14 items-end gap-1.5" aria-hidden>
                    {Array.from({ length: 14 }, (_, k) => (
                      <motion.span
                        key={k}
                        className={"flex-1 rounded-t-[3px] " + (k === 13 ? "bg-[var(--color-mint)]" : "bg-white/15")}
                        initial={{ height: 0 }}
                        animate={{ height: `${30 + ((k * 37 + active * 23) % 70)}%` }}
                        transition={{ duration: 0.5, delay: k * 0.025, ease: [0.16, 1, 0.3, 1] }}
                      />
                    ))}
                  </div>
                  <p className="mt-5 text-[var(--fg-2)]">{page.line}</p>
                  <Link href={page.href} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-[12px] bg-[var(--color-mint)] px-4 font-semibold text-[var(--color-ink)] no-underline">
                    Open {page.short}
                    <Icon name="arrowRight" size={16} />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
        <ol className="border-t border-[var(--rule)] lg:col-span-7">
          {objectives.map((o, i) => {
            const pg = byHref[OBJECTIVE_PAGE[i]];
            const on = i === active;
            return (
              <li
                key={o.id}
                data-covers={o.id}
                data-i={i}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className="border-b border-[var(--rule)]"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <Link
                  href={pg.href}
                  className={
                    "group grid min-h-20 items-center gap-x-6 gap-y-1 py-5 no-underline transition-[padding,background-color] duration-300 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] " +
                    (on ? "lg:bg-[var(--color-pet-soft)] lg:px-4" : "")
                  }
                >
                  <span className={"hidden t-num sm:block " + (on ? "font-semibold text-[var(--color-pet)]" : "text-[var(--fg-3)]")}>{i + 1}</span>
                  <span className="text-[1.15rem] leading-snug text-[var(--fg)]">{o.text.replace(/\.$/, "")}</span>
                  <span className="flex items-center gap-2 t-small font-semibold text-[var(--accent)]">
                    {pg.short}
                    <Icon name="arrowRight" size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------- their goals */

function TheirGoals() {
  return (
    <section data-field="paper" className="section-pad">
      <div className="wrap">
        <h2 className="t-h2 max-w-[20ch]">Built around where Ganesha Ecosphere is going</h2>
        <p className="mt-5 max-w-[58ch] t-lede text-[var(--fg-2)]">
          What your own website says, and what the platform does about it.
        </p>
        <ul className="mt-[clamp(40px,5vw,72px)] grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {PUBLISHED.map((g) => (
            <li key={g.said} className="flex flex-col rounded-[24px] border border-[var(--rule)] bg-card p-[clamp(20px,2.2vw,30px)]">
              <p className="text-[1.15rem] leading-snug font-semibold text-ink">{g.said}</p>
              <p className="mt-2 t-micro text-ink-3">ganeshaecosphere.com, {g.source}</p>
              <p className="mt-5 flex-1 border-t border-line-2 pt-5 text-ink-2">{g.answer}</p>
              <Link
                href={g.link.href}
                className="group mt-5 inline-flex min-h-11 items-center gap-2 self-start font-semibold text-[var(--accent)] no-underline"
              >
                {g.link.label}
                <Icon name="arrowRight" size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------- start small */

function StartSmall() {
  return (
    <section data-field="bottle" className="section-pad">
      <div className="wrap">
        <h2 className="t-h2 max-w-[18ch]">Start with one plant, then grow</h2>
        <ol className="mt-[clamp(40px,5vw,72px)] grid gap-4 md:grid-cols-3">
          {[
            { id: "1:3", t: "Phase 1", b: "PET Chips, one plant, five production lines." },
            { id: "1:4", t: "Validate", b: "The business checks the figures and the workflow against its own reports." },
            { id: "1:4", t: "Extend", b: "Other divisions and locations follow, one at a time, in India, Nepal and Nigeria." },
          ].map((s, i) => (
            <li key={s.t} data-covers={s.id} className="rounded-[24px] bg-[var(--surface)] p-[clamp(20px,2.4vw,32px)]">
              <span className="grid size-11 place-items-center rounded-full bg-mint font-semibold text-ink t-num">{i + 1}</span>
              <p className="mt-6 t-h3">{s.t}</p>
              <p className="mt-2 max-w-[34ch] text-[var(--fg-2)]">{s.b}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href="/growth" variant="outline" icon="arrowRight">
            See how it grows
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  return (
    <>
      <Hero />
      <OnePicture />
      <Objectives />
      <TheirGoals />
      <StartSmall />
    </>
  );
}
