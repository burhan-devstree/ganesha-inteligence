"use client";

/**
 * "Follow one number": the home page's scroll story. One real figure from the
 * sample day, Line 3's 42.0 MT on 25 Nov, is followed from the ERP entry to the
 * director's morning summary. The stage on one side stays pinned; the steps on
 * the other side scroll past it, and each step swaps the scene on the stage.
 * Figures come from content/sample.ts (docs/flows/flow_basic.md, section 3).
 */

import Link from "next/link";
import { useLenis } from "lenis/react";
import { AnimatePresence, LayoutGroup, animate, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { DAY, DISPATCH, LINES, PLANT } from "@/content/sample";
import { EASE_OUT, MQ } from "@/lib/motion";

const L3 = LINES.find((l) => l.id === 3)!;

type Step = { title: string; body: ReactNode; link?: { href: string; label: string }; confirm?: string; tracker: string };

const STEPS: Step[] = [
  {
    title: "A morning without one platform",
    body: "The morning figure lives in spreadsheets, phone calls and photos of logbooks. Three people, three answers to one question: how much did Line 3 make yesterday?",
    tracker: "Three different answers",
  },
  {
    title: "It starts where the data already is",
    body: "Dynamics 365 already holds production entries, stock, contracts and dispatches. Machines know whether they are running. People on the floor report what they see. Nobody types anything twice.",
    tracker: "Sitting in Dynamics 365",
  },
  {
    title: "Collected on its own",
    body: `Every 15 minutes the platform reads what is new in Dynamics 365. Machine signals arrive the moment they change. Line 3's two production entries for ${DAY.productionShort} come in with the rest.`,
    confirm: "15-minute interval: to be confirmed with you",
    tracker: "Received by the platform",
  },
  {
    title: "Checked before anyone sees it",
    body: "Each entry is checked: a known product, a sensible quantity, a valid date. A mistyped 380 MT is set aside with its reason for someone to review. It never reaches a dashboard.",
    tracker: "Checked and stored",
  },
  {
    title: "Turned into the figures you use",
    body: `${num(L3.g1)} + ${num(L3.g2)} makes ${num(L3.net)} MT. Against ${num(L3.input)} MT of material, that is a ${num(L3.yield)}% yield, the lowest of the five lines that day.`,
    tracker: `${num(L3.net)} MT, ${num(L3.yield)}% yield`,
  },
  {
    title: "On the dashboard by morning",
    body: `The same ${num(L3.net)} MT sits inside the plant's ${num(PLANT.net)} MT on the Executive dashboard, flagged as the lowest yield. Each role sees its own part. The plant head sees quantities, not prices.`,
    link: { href: "/dashboards", label: "Open the Executive dashboard" },
    tracker: "On the Executive dashboard",
  },
  {
    title: "When a machine stops, people move",
    body: "Machines do not only feed numbers. At 10:02 Line 5 stops. Its signal opens a breakdown, alerts four departments and starts a 15-minute clock for each. Every minute is on record.",
    link: { href: "/breakdowns", label: "Watch the breakdown" },
    tracker: "Line 5 stopped: breakdown open",
  },
  {
    title: "The morning summary arrives",
    body: "A short summary is emailed each morning with the same figures. The meeting starts from one version of the truth, not three.",
    link: { href: "/dashboards/reports", label: "See the reports" },
    confirm: "Morning email: to be confirmed with you",
    tracker: "In the morning summary",
  },
];

function num(v: number, d = 1) {
  return v.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
}

/* ---------------------------------------------------------------- helpers */

/** Counts up from 0 once mounted. The server renders the final value. */
function Count({ to, d = 1, dur = 1.1, delay = 0 }: { to: number; d?: number; dur?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const c = animate(0, to, { duration: dur, delay, ease: EASE_OUT, onUpdate: (v) => (el.textContent = num(v, d)) });
    return () => c.stop();
  }, [to, d, dur, delay, reduce]);
  return <span ref={ref}>{num(to, d)}</span>;
}

/** A clock for a scene: 0, 1, 2 ... up to max, one tick every ms. Jumps to max when motion is reduced. */
function useTick(max: number, ms = 520) {
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setT((v) => (v >= max ? v : v + 1)), ms);
    return () => window.clearInterval(id);
  }, [max, ms, reduce]);
  return reduce ? max : t;
}

const rise = (i = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, ease: EASE_OUT, delay: i * 0.08 },
});

function Pill({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "good" | "bad" | "mint" }) {
  const cls = {
    plain: "bg-white/10 text-[var(--fg)]",
    good: "bg-[var(--color-good)]/20 text-[#bff0c4]",
    bad: "bg-[var(--color-critical)]/25 text-[#ffd0d0]",
    mint: "bg-[var(--color-mint)] text-[var(--color-ink)]",
  }[tone];
  return <span className={"inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 t-micro font-semibold whitespace-nowrap " + cls}>{children}</span>;
}

/* ----------------------------------------------------------------- scenes */

function SceneBefore() {
  const notes: { t: string; v: string; icon: IconName; r: number; x: string; y: string }[] = [
    { t: "Line 3 sheet, final v2", v: "41.5 MT", icon: "file", r: -6, x: "4%", y: "6%" },
    { t: "Call with shift B", v: "“about 44”", icon: "bell", r: 4, x: "52%", y: "2%" },
    { t: "Logbook photo", v: "42?", icon: "camera", r: -3, x: "30%", y: "38%" },
    { t: "Stock sheet, FINAL", v: "not updated", icon: "file", r: 5, x: "51%", y: "50%" },
    { t: "Dispatch register", v: "on paper", icon: "truck", r: -5, x: "2%", y: "62%" },
  ];
  return (
    <div className="relative h-full">
      {notes.map((n, i) => (
        <motion.div
          key={n.t}
          initial={{ opacity: 0, y: -30, rotate: 0 }}
          animate={{ opacity: 1, y: 0, rotate: n.r }}
          transition={{ type: "spring", stiffness: 160, damping: 14, delay: i * 0.12 }}
          className="absolute w-[46%] rounded-[12px] bg-[#f6f1e4] p-2.5 text-[var(--color-ink)] shadow-[0_10px_24px_rgb(0_0_0/0.35)] sm:w-[38%] sm:p-3.5"
          style={{ left: n.x, top: n.y }}
        >
          <p className="flex items-center gap-1.5 t-micro text-[var(--color-ink-3)]">
            <Icon name={n.icon} size={14} className="shrink-0" />
            <span className="min-w-0">{n.t}</span>
          </p>
          <p className="mt-1 font-[family-name:var(--font-heading)] text-[clamp(1rem,1.6vw,1.5rem)] font-semibold">{n.v}</p>
        </motion.div>
      ))}
      <motion.p
        {...rise(7)}
        className="absolute right-0 bottom-0 max-w-[18ch] text-right font-[family-name:var(--font-heading)] text-[clamp(1.1rem,2vw,1.8rem)] font-semibold text-[var(--color-mint)]"
      >
        Which one is right?
      </motion.p>
    </div>
  );
}

const SOURCES: { icon: IconName; name: string; sends: string[] }[] = [
  { icon: "database", name: "Dynamics 365", sends: ["Production entries", "Stock and lots", "Contracts and orders", "Dispatches and invoices"] },
  { icon: "cpu", name: "Machines", sends: ["Running or stopped", "Fault signals"] },
  { icon: "users", name: "People on the floor", sends: ["Breakdown updates", "Photos and sign-offs"] },
];

function SceneSources() {
  return (
    <div className="grid h-full content-center gap-2.5 sm:grid-cols-3 sm:gap-4">
      {SOURCES.map((s, i) => (
        <motion.div key={s.name} {...rise(i * 2)} className="rounded-[16px] border border-white/15 bg-white/[0.06] p-3 sm:p-5">
          <span className="grid size-9 place-items-center rounded-[10px] bg-[var(--color-mint)] text-[var(--color-ink)] sm:size-11">
            <Icon name={s.icon} size={20} />
          </span>
          <p className="mt-2 font-[family-name:var(--font-heading)] font-semibold sm:mt-4 sm:text-[1.15rem]">{s.name}</p>
          <ul className="mt-1.5 hidden space-y-1.5 sm:block">
            {s.sends.map((x, j) => (
              <motion.li
                key={x}
                {...rise(i * 2 + j + 2)}
                className={
                  "rounded-[8px] px-2 py-1 t-micro " +
                  (i === 0 && j === 0 ? "bg-[var(--color-mint)]/20 text-[var(--color-mint)] ring-1 ring-[var(--color-mint)]" : "text-[var(--fg-2)]")
                }
              >
                {x}
              </motion.li>
            ))}
          </ul>
          <p className="mt-1 t-micro text-[var(--fg-2)] sm:hidden">{s.sends.join(", ")}</p>
        </motion.div>
      ))}
    </div>
  );
}

function SceneCollected() {
  const reduce = useReducedMotion();
  const t = useTick(4, 700);
  const arrived = [
    `Line 3, Grade 1, ${num(L3.g1)} MT`,
    `Line 3, Grade 2, ${num(L3.g2)} MT`,
    `Line 3, material used, ${num(L3.input)} MT`,
    "Lines 1, 2, 4 and 5: 12 more entries",
  ].slice(0, t);
  return (
    <div className="grid h-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)_minmax(0,1.3fr)] items-center gap-2 sm:gap-4">
      <div className="space-y-2 sm:space-y-4">
        {SOURCES.map((s, i) => (
          <motion.div key={s.name} {...rise(i)} className="flex items-center gap-2 rounded-[12px] border border-white/15 bg-white/[0.06] p-2 sm:p-3">
            <Icon name={s.icon} size={18} className="shrink-0 text-[var(--color-mint)]" />
            <span className="min-w-0 t-micro font-semibold sm:text-[0.95rem]">{s.name}</span>
          </motion.div>
        ))}
      </div>
      <div className="space-y-2 sm:space-y-4" aria-hidden>
        {[0, 1, 2].map((lane) => (
          <div key={lane} className="relative h-[38px] overflow-hidden sm:h-[50px]">
            <span className="absolute inset-x-0 top-1/2 h-px bg-white/20" />
            {[0, 1, 2].map((d) => (
              <motion.span
                key={d}
                className="absolute top-1/2 -mt-1 size-2 rounded-full bg-[var(--color-mint)] shadow-[0_0_10px_var(--color-mint)]"
                initial={{ left: "-4%" }}
                animate={reduce ? { left: `${30 + d * 25}%` } : { left: ["-4%", "102%"] }}
                transition={reduce ? { duration: 0 } : { duration: lane === 0 ? 1.4 : 2.2, repeat: Infinity, ease: "linear", delay: d * 0.6 + lane * 0.2 }}
              />
            ))}
          </div>
        ))}
      </div>
      <motion.div {...rise(2)} className="flex h-full max-h-[340px] flex-col rounded-[16px] bg-[var(--color-mint)] p-3 text-[var(--color-ink)] sm:p-5">
        <p className="flex items-center gap-2 font-[family-name:var(--font-heading)] font-semibold sm:text-[1.1rem]">
          <Icon name="layers" size={18} />
          The platform
        </p>
        <p className="t-micro text-[var(--color-ink-2)]">Received at {DAY.dataAsOf}</p>
        <ul className="mt-2 space-y-1.5 sm:mt-4">
          <AnimatePresence initial={false}>
            {arrived.map((a, i) => (
              <motion.li
                key={a}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                className={"rounded-[8px] px-2 py-1 t-micro " + (i < 2 ? "bg-white font-semibold" : "bg-white/60")}
              >
                {a}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </motion.div>
    </div>
  );
}

const ENTRIES = [
  { t: `Line 3, Grade 1, ${num(L3.g1)} MT`, bad: false },
  { t: `Line 3, Grade 2, ${num(L3.g2)} MT`, bad: false },
  { t: "Line 3, Grade 1, 380.0 MT", bad: true },
  { t: `Line 3, material used, ${num(L3.input)} MT`, bad: false },
];
const CHECKS = ["Known product", "Sensible quantity", "Valid date"];

function SceneChecked() {
  const t = useTick(ENTRIES.length + 2, 650);
  const gone = t >= 4; // the bad entry leaves the list once the next one is checked
  return (
    <LayoutGroup>
      <div className="flex h-full flex-col justify-center gap-3 sm:gap-5">
        <ul className="space-y-1.5 sm:space-y-2.5">
          {ENTRIES.map((e, i) => {
            if (e.bad && gone) return null;
            const shown = t > i;
            return (
              <motion.li
                layout
                key={e.t}
                initial={{ opacity: 0 }}
                animate={{ opacity: shown ? 1 : 0.25 }}
                className={
                  "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-[12px] border px-3 py-2 sm:py-3 " +
                  (shown && e.bad ? "border-[var(--color-critical)] bg-[var(--color-critical)]/15" : "border-white/15 bg-white/[0.06]")
                }
              >
                <span className="t-small font-semibold t-num">{e.t}</span>
                <span className="flex gap-1.5">
                  {CHECKS.map((c, k) => {
                    const fail = e.bad && k === 1;
                    const on = shown && !(e.bad && k > 1);
                    return (
                      <motion.span
                        key={c}
                        initial={false}
                        animate={{ opacity: on ? 1 : 0.2, scale: on ? 1 : 0.8 }}
                        transition={{ delay: shown ? k * 0.12 : 0 }}
                        title={c}
                        className={
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 t-micro " +
                          (fail ? "bg-[var(--color-critical)] text-white" : "bg-[var(--color-good)]/20 text-[#bff0c4]")
                        }
                      >
                        <Icon name={fail ? "x" : "check"} size={12} />
                        <span className="hidden md:inline">{c}</span>
                      </motion.span>
                    );
                  })}
                </span>
              </motion.li>
            );
          })}
        </ul>
        <motion.div layout className="rounded-[12px] border border-dashed border-white/30 p-3">
          <p className="flex items-center gap-2 t-micro font-semibold text-[var(--fg-2)]">
            <Icon name="alert" size={14} className="text-[var(--color-warn)]" />
            Set aside for review
          </p>
          <AnimatePresence>
            {gone ? (
              <motion.p
                layout
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-1.5 t-small"
              >
                <span className="font-semibold t-num">Line 3, Grade 1, 380.0 MT.</span>{" "}
                <span className="text-[var(--fg-2)]">More than Line 3 can make in a day ({L3.capacity} MT).</span>
              </motion.p>
            ) : (
              <p className="mt-1.5 t-small text-[var(--fg-3)]">Nothing yet</p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </LayoutGroup>
  );
}

function SceneCalculated() {
  const t = useTick(4, 750);
  const rows: { label: string; sum: ReactNode; to: number; unit: string; d?: number }[] = [
    { label: "Made", sum: <>{num(L3.g1)} + {num(L3.g2)}</>, to: L3.net, unit: "MT" },
    { label: "Yield", sum: <>{num(L3.net)} ÷ {num(L3.input)} used</>, to: L3.yield, unit: "%" },
    { label: "Capacity used", sum: <>{num(L3.net)} ÷ {L3.capacity} possible</>, to: L3.util, unit: "%", d: 0 },
  ];
  const lowest = Math.min(...LINES.map((l) => l.yield));
  return (
    <div className="grid h-full content-center gap-3 sm:gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-center">
      <ul className="space-y-2 sm:space-y-3">
        {rows.map((r, i) =>
          t > i ? (
            <motion.li key={r.label} {...rise()} className="flex items-baseline justify-between gap-3 border-b border-white/15 pb-2">
              <span className="min-w-0">
                <span className="block t-micro text-[var(--fg-2)]">{r.label}</span>
                <span className="t-small t-num">{r.sum} =</span>
              </span>
              <span className="font-[family-name:var(--font-heading)] text-[clamp(1.4rem,2.6vw,2.4rem)] font-bold text-[var(--color-mint)] t-num">
                <Count to={r.to} d={r.d ?? 1} />
                <span className="ml-1 text-[0.5em] text-[var(--fg-2)]">{r.unit}</span>
              </span>
            </motion.li>
          ) : null,
        )}
      </ul>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: t > 3 ? 1 : 0.15 }} className="hidden sm:block">
        <p className="t-micro text-[var(--fg-2)]">Yield, all five lines</p>
        <ul className="mt-2 space-y-1.5">
          {LINES.map((l) => {
            const low = l.yield === lowest;
            return (
              <li key={l.id} className="grid grid-cols-[3.6rem_1fr_3rem] items-center gap-2 t-micro">
                <span className={low ? "font-semibold" : "text-[var(--fg-2)]"}>{l.name}</span>
                <span className="h-2.5 rounded-r-[4px] bg-white/10">
                  <motion.span
                    className={"block h-full rounded-r-[4px] " + (low ? "bg-[var(--color-warn)]" : "bg-white/45")}
                    initial={{ width: 0 }}
                    animate={{ width: t > 3 ? `${((l.yield - 90) / 7.5) * 100}%` : 0 }}
                    transition={{ duration: 0.7, ease: EASE_OUT }}
                  />
                </span>
                <span className="text-right t-num">{num(l.yield)}%</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2.5 inline-flex items-center gap-1.5 t-micro font-semibold text-[var(--color-warn)]">
          <Icon name="alert" size={13} />
          Lowest yield that day
        </p>
      </motion.div>
    </div>
  );
}

function SceneDashboard() {
  const cards = [
    { l: "Made", v: PLANT.net, u: "MT" },
    { l: "Capacity used", v: PLANT.util, u: "%", d: 0 },
    { l: "Yield", v: PLANT.yield, u: "%" },
    { l: "Dispatched", v: DISPATCH.mt, u: "MT", d: 0 },
  ];
  const top = Math.max(...LINES.map((l) => l.capacity));
  return (
    <div className="flex h-full flex-col rounded-[14px] bg-[var(--color-paper)] p-2.5 text-[var(--color-ink)] sm:p-4">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-line)] pb-2">
        <p className="font-[family-name:var(--font-heading)] text-[0.85rem] font-semibold sm:text-base">Executive dashboard</p>
        <p className="t-micro text-[var(--color-ink-3)]">Data as of {DAY.dataAsOf}</p>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5 sm:mt-3 sm:grid-cols-4 sm:gap-2.5">
        {cards.map((c, i) => (
          <motion.div key={c.l} {...rise(i)} className="rounded-[10px] bg-white p-2 ring-1 ring-[var(--color-line-2)] sm:p-3">
            <p className="t-micro text-[var(--color-ink-3)]">{c.l}</p>
            <p className="font-[family-name:var(--font-heading)] text-[clamp(1rem,1.7vw,1.6rem)] font-bold t-num">
              <Count to={c.v} d={c.d ?? 1} delay={i * 0.08} />
              <span className="ml-0.5 text-[0.55em] font-medium text-[var(--color-ink-3)]">{c.u}</span>
            </p>
          </motion.div>
        ))}
      </div>
      <p className="mt-2.5 t-micro text-[var(--color-ink-3)] sm:mt-4">Made by line, MT</p>
      <div className="mt-1.5 grid min-h-0 flex-1 grid-cols-5 items-end gap-1.5 sm:gap-3">
        {LINES.map((l, i) => {
          const me = l.id === 3;
          return (
            <div key={l.id} className="relative flex h-full flex-col justify-end">
              {me ? (
                <motion.span
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1, duration: 0.5, ease: EASE_OUT }}
                  className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[var(--color-ink)] px-2 py-0.5 whitespace-nowrap t-micro font-semibold text-white"
                >
                  {num(l.net)} MT, {num(l.yield)}%
                </motion.span>
              ) : null}
              <motion.span
                className={"block rounded-t-[4px] " + (me ? "bg-[var(--color-warn)] ring-2 ring-[var(--color-ink)] ring-offset-2" : "bg-[var(--color-pet)]")}
                initial={{ height: 0 }}
                animate={{ height: `${(l.net / top) * 72}%` }}
                transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.3 + i * 0.06 }}
              />
              <span className={"mt-1 text-center t-micro " + (me ? "font-semibold" : "text-[var(--color-ink-3)]")}>{l.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const DEPTS = [
  { d: "Mechanical", at: 1, s: "Arrived, 9 min" },
  { d: "Electrical", at: 3, s: "On the way, 5 min left" },
  { d: "Production", at: 2, s: "Acknowledged" },
  { d: "Quality", at: 4, s: "Acknowledged" },
];

function SceneActed() {
  const t = useTick(5, 700);
  return (
    <div className="flex h-full items-center justify-center gap-6">
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.7, ease: EASE_OUT }}
        className="flex w-full max-w-[290px] flex-col rounded-[30px] border-[6px] border-[#2b3b37] bg-[var(--color-paper)] p-3 text-[var(--color-ink)] shadow-[0_20px_50px_rgb(0_0_0/0.5)]"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: [0.9, 1.04, 1], opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="rounded-[14px] bg-[var(--color-critical)] px-2.5 py-2 text-white"
        >
          <p className="flex items-center gap-1.5 t-micro font-semibold">
            <Icon name="bell" size={14} />
            Breakdown, 10:02
          </p>
          <p className="mt-0.5 text-[0.95rem] font-semibold">Line 5 extruder stopped</p>
        </motion.div>
        <p className="mt-2 hidden items-center justify-between t-micro text-[var(--color-ink-3)] sm:flex">
          <span>Response clock</span>
          <span className="flex items-center gap-1 font-semibold text-[var(--color-ink)]">
            <Icon name="clock" size={12} />
            15 min each
          </span>
        </p>
        <ul className="mt-2 space-y-1">
          {DEPTS.map((x) => {
            const on = t >= x.at;
            return (
              <li key={x.d} className="flex items-center justify-between gap-2 rounded-[10px] bg-white px-2.5 py-1 ring-1 ring-[var(--color-line-2)] sm:py-1.5">
                <span className="t-micro font-semibold">{x.d}</span>
                <motion.span
                  key={on ? "on" : "off"}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={"flex items-center gap-1 text-right t-micro " + (on ? "text-[var(--color-good-ink)]" : "text-[var(--color-warn-ink)]")}
                >
                  <Icon name={on ? "check" : "clock"} size={12} />
                  {on ? x.s : "Alerted"}
                </motion.span>
              </li>
            );
          })}
        </ul>
      </motion.div>
      <div className="hidden max-w-[16rem] space-y-3 lg:block xl:hidden 2xl:block">
        <motion.p {...rise(3)} className="t-small text-[var(--fg-2)]">
          The machine raised it. Nobody had to phone anyone.
        </motion.p>
      </div>
    </div>
  );
}

function SceneReported() {
  const t = useTick(5, 380);
  const lines = [
    <>Made <b>{num(PLANT.net)} MT</b>, {num(PLANT.util, 0)}% of capacity</>,
    <>Yield <b>{num(PLANT.yield)}%</b>. Lowest: Line 3, {num(L3.yield)}% on <b>{num(L3.net)} MT</b></>,
    <>Dispatched <b>{num(DISPATCH.mt, 0)} MT</b> in {DISPATCH.trucks} trucks</>,
    <>Free to sell: <b>250 MT</b></>,
  ];
  return (
    <div className="flex h-full items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className="w-full max-w-[480px] rounded-[16px] bg-white p-3.5 text-[var(--color-ink)] shadow-[0_20px_50px_rgb(0_0_0/0.45)] sm:p-5"
      >
        <div className="border-b border-[var(--color-line-2)] pb-2.5">
          <p className="t-micro text-[var(--color-ink-3)]">From: Manufacturing intelligence, 08:00</p>
          <p className="mt-0.5 font-[family-name:var(--font-heading)] font-semibold sm:text-[1.1rem]">Morning summary, {DAY.production}</p>
        </div>
        <ul className="mt-2.5 space-y-1.5 sm:space-y-2">
          {lines.map((l, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: t > i ? 1 : 0, x: t > i ? 0 : -10 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className={"rounded-[8px] px-2 py-1 t-small " + (i === 1 ? "bg-[var(--color-warn)]/20" : "")}
            >
              {l}
            </motion.li>
          ))}
        </ul>
        <motion.p animate={{ opacity: t > 4 ? 1 : 0 }} className="mt-3 t-micro text-[var(--color-ink-3)]">
          Open the dashboard for the detail behind any figure.
        </motion.p>
      </motion.div>
    </div>
  );
}

const SCENES = [SceneBefore, SceneSources, SceneCollected, SceneChecked, SceneCalculated, SceneDashboard, SceneActed, SceneReported];

/* ------------------------------------------------------------------ story */

/** Where on the screen a step becomes active: just under the stage on phones, mid-screen beside it on desktops. */
const bandAt = () => (window.matchMedia(MQ.desktop).matches ? 0.42 : 0.66);

export function FollowTheNumber() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const track = useRef<HTMLOListElement>(null);
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 65%", "end 65%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });

  useEffect(() => {
    const els = stepRefs.current.filter(Boolean) as HTMLLIElement[];
    const band = bandAt();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: `-${band * 100}% 0px -${99 - band * 100}% 0px` },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const jump = (i: number) => {
    const el = stepRefs.current[i];
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * bandAt() + 12;
    if (lenis) lenis.scrollTo(y, { duration: reduce ? 0 : 1.1 });
    else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };

  const Scene = SCENES[active];
  const step = STEPS[active];

  return (
    <div className="grid gap-x-[clamp(32px,4vw,64px)] lg:grid-cols-12">
      {/* the stage: pinned while the steps scroll past */}
      <div className="sticky top-[var(--nav-h)] z-10 -mx-[var(--gutter)] self-start bg-[var(--bg)] px-[var(--gutter)] pt-3 pb-3 lg:top-[calc(var(--nav-h)+28px)] lg:col-span-7 lg:mx-0 lg:bg-transparent lg:px-0 lg:pt-0">
        {/* step rail */}
        <div className="flex items-center gap-1.5 sm:gap-2" role="group" aria-label="Jump to a step">
          {STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => jump(i)}
              aria-label={`Step ${i + 1}: ${s.title}`}
              aria-current={i === active ? "step" : undefined}
              className={
                "grid size-7 shrink-0 place-items-center rounded-full t-micro font-semibold transition-colors sm:size-8 " +
                (i === active
                  ? "bg-[var(--color-pet)] text-white"
                  : i < active
                    ? "bg-[var(--color-pet-soft)] text-[var(--color-pet)]"
                    : "bg-[var(--surface,white)] text-[var(--fg-2)] ring-1 ring-[var(--rule)] hover:ring-[var(--color-pet)]")
              }
            >
              {i + 1}
            </button>
          ))}
          <span className="relative ml-1 hidden h-1 flex-1 overflow-hidden rounded-full bg-[var(--rule)] sm:block" aria-hidden>
            <motion.span className="absolute inset-0 origin-left rounded-full bg-[var(--color-pet)]" style={{ scaleX: progress }} />
          </span>
        </div>

        <div
          data-field="floor"
          className="relative mt-3 flex flex-col overflow-hidden rounded-[24px] bg-[var(--bg)] text-[var(--fg)] h-[min(50vh,420px)] sm:h-[min(52vh,440px)] lg:mt-4 lg:h-[min(calc(100vh-var(--nav-h)-170px),600px)] lg:rounded-[28px]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 sm:px-6 sm:py-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={active}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="min-w-0 t-small font-semibold"
              >
                {active + 1} of {STEPS.length}
                <span className="hidden sm:inline">: {step.title}</span>
              </motion.p>
            </AnimatePresence>
            <Pill>Sample data</Pill>
          </div>

          <div className="relative min-h-0 flex-1 p-3 sm:p-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                className="h-full"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.01 }}
                transition={{ duration: reduce ? 0 : 0.28, ease: EASE_OUT }}
              >
                <Scene />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* the number we follow */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 px-4 py-2.5 sm:px-6 sm:py-3">
            <span className="t-micro text-[var(--fg-3)]">Following Line 3, {DAY.productionShort}</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={step.tracker}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.25 }}
                className="min-w-0"
              >
                <Pill tone={active === 0 ? "bad" : active >= 3 ? "mint" : "plain"}>
                  <Icon name={active === 0 ? "alert" : active >= 3 ? "check" : "dot"} size={12} />
                  {step.tracker}
                </Pill>
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* the steps */}
      <ol ref={track} className="lg:col-span-5">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            ref={(el) => {
              stepRefs.current[i] = el;
            }}
            data-step={i}
            className="min-h-[80vh] lg:min-h-[95vh]"
          >
            <motion.div
              animate={{ opacity: i === active ? 1 : 0.3 }}
              transition={{ duration: 0.35 }}
              className="sticky top-[calc(var(--nav-h)+min(50vh,420px)+76px)] max-w-[34rem] pt-2 sm:top-[calc(var(--nav-h)+min(52vh,440px)+80px)] lg:top-[calc(42vh-40px)] lg:pt-0"
            >
              <span
                className={
                  "grid size-8 place-items-center rounded-full lg:size-10 font-[family-name:var(--font-heading)] font-bold transition-colors " +
                  (i === active ? "bg-[var(--color-pet)] text-white" : "bg-[var(--color-pet-soft)] text-[var(--color-pet)]")
                }
              >
                {i + 1}
              </span>
              <h3 className="mt-3 t-h3 lg:mt-4 lg:t-h2">{s.title}</h3>
              <p className="mt-2 text-[var(--fg-2)] lg:mt-4 lg:t-lede">{s.body}</p>
              {s.confirm ? (
                <p className="mt-3 inline-flex items-center gap-1.5 t-micro text-[var(--fg-3)]">
                  <Icon name="info" size={13} />
                  {s.confirm}
                </p>
              ) : null}
              {s.link ? (
                <p className="mt-5">
                  <Link href={s.link.href} className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-pet)] underline decoration-2 underline-offset-4">
                    {s.link.label}
                    <Icon name="arrowRight" size={16} />
                  </Link>
                </p>
              ) : null}
            </motion.div>
          </li>
        ))}
      </ol>
    </div>
  );
}
