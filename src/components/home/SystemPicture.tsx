"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EASE_OUT, MQ } from "@/lib/motion";
import { Icon, type IconName } from "@/components/ui/Icon";

/* ------------------------------------------------------------ the picture's data */

type SourceId = "erp" | "machines" | "people";
type ScreenId = "exec" | "prod" | "inv" | "con" | "sales" | "dis" | "rep" | "bd" | "ctrl";

const SOURCES: { id: SourceId; icon: IconName; name: string; brings: string; feeds: ScreenId[] }[] = [
  {
    id: "erp",
    icon: "database",
    name: "Microsoft Dynamics 365",
    brings: "production entries, sales orders, contracts, stock, dispatches, invoices and prices",
    feeds: ["exec", "prod", "inv", "con", "sales", "dis", "rep"],
  },
  {
    id: "machines",
    icon: "cpu",
    name: "Machines on the line",
    brings: "running, stopped and fault signals, read only",
    feeds: ["exec", "prod", "bd", "ctrl"],
  },
  {
    id: "people",
    icon: "users",
    name: "People on the floor",
    brings: "breakdown reports, arrival photos, repair notes and approvals, from their phones",
    feeds: ["bd", "ctrl"],
  },
];

const SCREENS: { id: ScreenId; icon: IconName; name: string; href: string }[] = [
  { id: "exec", icon: "chart", name: "Executive daily MIS", href: "/dashboards" },
  { id: "prod", icon: "factory", name: "Production and yield", href: "/dashboards/production" },
  { id: "inv", icon: "box", name: "Inventory", href: "/dashboards/inventory" },
  { id: "con", icon: "file", name: "Contracts and free stock", href: "/dashboards/contracts" },
  { id: "sales", icon: "trend", name: "Sales", href: "/dashboards/sales" },
  { id: "dis", icon: "truck", name: "Dispatch", href: "/dashboards/dispatch" },
  { id: "rep", icon: "download", name: "Reports and export", href: "/dashboards/reports" },
  { id: "bd", icon: "wrench", name: "Breakdown workflow", href: "/breakdowns" },
  { id: "ctrl", icon: "alert", name: "Maintenance control room", href: "/breakdowns/control-room" },
];

const STAGES: { name: string; note: string; only?: SourceId[] }[] = [
  { name: "Collect", note: "Copies new and changed data in, every 15 minutes or live" },
  { name: "Check", note: "Sets aside any record that fails a check" },
  { name: "Organise", note: "One common format for every plant" },
  { name: "Calculate", note: "Yield, free stock, downtime, the daily summary" },
  { name: "Protect", note: "Each role sees only what it may" },
  { name: "Show", note: "Dashboards, reports and the morning email" },
  { name: "Act", note: "Alerts, clocks and approvals for breakdowns", only: ["machines", "people"] },
];

type Focus = { kind: "source"; id: SourceId } | { kind: "screen"; id: ScreenId } | null;

function sourcesFor(f: Focus): SourceId[] {
  if (!f) return SOURCES.map((s) => s.id);
  if (f.kind === "source") return [f.id];
  return SOURCES.filter((s) => s.feeds.includes(f.id)).map((s) => s.id);
}
function screensFor(f: Focus): ScreenId[] {
  if (!f) return SCREENS.map((s) => s.id);
  if (f.kind === "screen") return [f.id];
  return SOURCES.find((s) => s.id === f.id)!.feeds;
}

/* ------------------------------------------------------------ geometry */

type Wire = { key: string; d: string; from: string; to: string };

function useWires(root: React.RefObject<HTMLDivElement | null>) {
  const [wires, setWires] = useState<Wire[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const core = el.querySelector<HTMLElement>("[data-core]");
      if (!core || window.innerWidth < 1024) {
        setWires([]);
        return;
      }
      const c = core.getBoundingClientRect();
      const out: Wire[] = [];
      el.querySelectorAll<HTMLElement>("[data-src]").forEach((s) => {
        const r = s.getBoundingClientRect();
        const x1 = r.right - box.left;
        const y1 = r.top + r.height / 2 - box.top;
        const x2 = c.left - box.left;
        const y2 = c.top + c.height / 2 - box.top + (Number(s.dataset.idx) - 1) * 28;
        const mx = (x1 + x2) / 2;
        out.push({ key: `s-${s.dataset.src}`, from: s.dataset.src!, to: "core", d: `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}` });
      });
      el.querySelectorAll<HTMLElement>("[data-scr]").forEach((s, i, all) => {
        const r = s.getBoundingClientRect();
        const x1 = c.right - box.left;
        const y1 = c.top + c.height / 2 - box.top + (i - (all.length - 1) / 2) * 10;
        const x2 = r.left - box.left;
        const y2 = r.top + r.height / 2 - box.top;
        const mx = (x1 + x2) / 2;
        out.push({ key: `o-${s.dataset.scr}`, from: "core", to: s.dataset.scr!, d: `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}` });
      });
      setWires(out);
      setSize({ w: box.width, h: box.height });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [root]);

  return { wires, size };
}

/* ------------------------------------------------------------ component */

const TOUR: Focus[] = [{ kind: "source", id: "erp" }, { kind: "source", id: "machines" }, { kind: "source", id: "people" }, null];

export function SystemPicture() {
  const root = useRef<HTMLDivElement>(null);
  const { wires, size } = useWires(root);
  const [focus, setFocus] = useState<Focus>(null);
  const [touched, setTouched] = useState(false);
  const [tourAt, setTourAt] = useState(0);
  const [inView, setInView] = useState(false);
  const motionOk = useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(MQ.motion);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(MQ.motion).matches,
    () => false,
  );

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // a gentle tour through the three sources until the visitor takes over
  const touring = !touched && inView && motionOk;
  useEffect(() => {
    if (!touring) return;
    const t = window.setTimeout(() => setTourAt((n) => (n + 1) % TOUR.length), 4200);
    return () => window.clearTimeout(t);
  }, [touring, tourAt]);
  const shown: Focus = touched ? focus : touring ? TOUR[tourAt] : null;

  const pick = (f: Focus) => {
    setTouched(true);
    const same = JSON.stringify(f) === JSON.stringify(focus);
    setFocus(same ? null : f);
  };

  const liveSources = sourcesFor(shown);
  const liveScreens = screensFor(shown);
  const wireOn = (w: Wire) =>
    w.to === "core" ? liveSources.includes(w.from as SourceId) : liveScreens.includes(w.to as ScreenId);
  const stageOn = (s: (typeof STAGES)[number]) => !s.only || s.only.some((x) => liveSources.includes(x));

  const explain = (() => {
    if (!shown)
      return {
        title: "Three sources in, one set of figures out",
        body: "Pick a source to follow its data, or a screen to see where its figures come from.",
      };
    if (shown.kind === "source") {
      const s = SOURCES.find((x) => x.id === shown.id)!;
      return {
        title: s.name,
        body: `Brings ${s.brings}. It feeds ${s.feeds.length} of the ${SCREENS.length} screens.`,
      };
    }
    const sc = SCREENS.find((x) => x.id === shown.id)!;
    const from = SOURCES.filter((s) => s.feeds.includes(sc.id)).map((s) => s.name);
    return { title: sc.name, body: `Built from ${from.join(" and ")}.`, href: sc.href };
  })();

  return (
    <div>
      <div ref={root} className="relative grid items-center gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-[clamp(48px,6vw,104px)]">
        {/* wires, with data moving along the live ones */}
        {wires.length ? (
          <svg aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block" width={size.w} height={size.h}>
            {wires.map((w) => {
              const on = wireOn(w);
              return (
                <g key={w.key}>
                  <path id={w.key} d={w.d} fill="none" stroke={on ? "var(--color-pet)" : "#c9d9d0"} strokeWidth={on ? 2 : 1.25} style={{ transition: "stroke 0.4s" }} />
                  {on && motionOk
                    ? [0, 1].map((k) => (
                        <circle key={k} r={4} fill="var(--color-pet)">
                          <animateMotion dur="2.2s" begin={`${k * 1.1}s`} repeatCount="indefinite">
                            <mpath href={`#${w.key}`} />
                          </animateMotion>
                        </circle>
                      ))
                    : null}
                </g>
              );
            })}
          </svg>
        ) : null}

        {/* sources */}
        <div className="relative space-y-3">
          <p className="t-small text-ink-3">Where data comes from</p>
          {SOURCES.map((s, i) => {
            const on = liveSources.includes(s.id);
            const picked = shown?.kind === "source" && shown.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                data-src={s.id}
                data-idx={i}
                onClick={() => pick({ kind: "source", id: s.id })}
                aria-pressed={picked}
                className={
                  "flex w-full items-center gap-3.5 rounded-[18px] border bg-card p-4 text-left transition-[opacity,border-color,box-shadow] duration-300 " +
                  (picked ? "border-[var(--color-pet)] shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-pet)_20%,transparent)] " : "border-line-2 hover:border-ink-3 ") +
                  (on ? "opacity-100" : "opacity-45")
                }
              >
                <span className={"grid size-11 shrink-0 place-items-center rounded-[12px] transition-colors " + (on ? "bg-[var(--color-pet)] text-white" : "bg-paper text-ink-3")}>
                  <Icon name={s.icon} size={20} />
                </span>
                <span className="font-semibold text-ink">{s.name}</span>
              </button>
            );
          })}
        </div>

        {/* the platform */}
        <div data-core className="relative rounded-[24px] bg-[var(--color-bottle)] p-[clamp(18px,2vw,28px)] text-[#f2f8ee] shadow-[0_30px_60px_-40px_rgb(8_26_23/0.8)]">
          <p className="flex items-center gap-2 t-small text-[#9dbfb2]">
            <Icon name="layers" size={15} /> The platform
          </p>
          <ol className="mt-3">
            {STAGES.map((s, i) => {
              const on = stageOn(s);
              return (
                <motion.li
                  key={s.name}
                  animate={{ opacity: on ? 1 : 0.32 }}
                  transition={{ duration: 0.3 }}
                  className="group relative flex items-baseline gap-3 border-b border-[rgb(255_255_255/0.1)] py-2.5 last:border-b-0"
                >
                  <AnimatePresence>
                    {on ? (
                      <motion.span
                        key={`${JSON.stringify(shown)}-${i}`}
                        aria-hidden
                        className="absolute inset-0 -mx-2 rounded-[10px] bg-[rgb(166_227_127/0.16)]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ duration: 0.9, delay: 0.15 + i * 0.16, ease: EASE_OUT }}
                      />
                    ) : null}
                  </AnimatePresence>
                  <span className="relative w-4 shrink-0 t-small text-[#9dbfb2] t-num">{i + 1}</span>
                  <span className="relative min-w-0">
                    <span className="block font-[family-name:var(--font-heading)] text-[1.1rem] font-semibold">{s.name}</span>
                    <span className="block t-small text-[#bfd9cf]">{s.note}</span>
                  </span>
                </motion.li>
              );
            })}
          </ol>
        </div>

        {/* screens */}
        <div className="relative">
          <p className="mb-3 t-small text-ink-3">What people see</p>
          <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
            {SCREENS.map((s) => {
              const on = liveScreens.includes(s.id);
              const picked = shown?.kind === "screen" && shown.id === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    data-scr={s.id}
                    onClick={() => pick({ kind: "screen", id: s.id })}
                    aria-pressed={picked}
                    className={
                      "flex min-h-11 w-full items-center gap-3 rounded-[12px] border bg-card px-3 text-left transition-[opacity,border-color] duration-300 " +
                      (picked ? "border-[var(--color-pet)] " : "border-line-2 hover:border-ink-3 ") +
                      (on ? "opacity-100" : "opacity-40")
                    }
                  >
                    <Icon name={s.icon} size={17} className={on ? "shrink-0 text-[var(--color-pet)]" : "shrink-0 text-ink-3"} />
                    <span className="font-medium text-ink">{s.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* what the current selection means */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-line-2 bg-card p-5" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={explain.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="min-w-0 flex-1"
          >
            <p className="t-h4 text-ink">{explain.title}</p>
            <p className="mt-1 max-w-[70ch] text-ink-2">{explain.body}</p>
          </motion.div>
        </AnimatePresence>
        <div className="flex flex-wrap items-center gap-2">
          {"href" in explain && explain.href ? (
            <Link href={explain.href} className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[var(--color-pet)] px-4 font-semibold text-white no-underline">
              Open this screen <Icon name="arrowRight" size={16} />
            </Link>
          ) : null}
          {touched ? (
            <button
              type="button"
              onClick={() => {
                setTouched(false);
                setFocus(null);
                setTourAt(0);
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-line px-4 font-semibold text-ink"
            >
              <Icon name="play" size={15} /> Play the tour
            </button>
          ) : (
            <span className="flex items-center gap-1.5 t-small text-ink-3">
              <Icon name="hand" size={15} /> Pick any box to follow it
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
