"use client";

/**
 * "Your plant, step by step": the home page's full-screen scroll story, told on
 * one drawing of the plant in the site's greens. Three silos feed five lines;
 * each line feeds, dries, extrudes, pelletises and sorts; chips go to storage,
 * out through the loading docks and on to customers in four states. The
 * platform and Dynamics 365 sit on top. Each step lights one part and the
 * camera moves to it. Figures come from content/sample.ts.
 */

import Link from "next/link";
import { useLenis } from "lenis/react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { type ReactNode, memo, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { CONSUMED, DISPATCH, DISPATCHES, FG, FG_BY_GRADE, LINES, PLANT, RAW, RAW_WARN_DAYS } from "@/content/sample";
import { EASE_OUT } from "@/lib/motion";

/* --------------------------------------------------------------- palette */

const C = {
  face: "#15473a",
  top: "#21664f",
  side: "#0d3329",
  edge: "#2f8a6b",
  pipe: "#24584a",
  text: "#eaf6e4",
  sub: "#9dc4b4",
  mint: "#a6e37f",
  mintSoft: "#d8f5c2",
  green: "#0aac23",
  flake: "#e8f3dc",
  g2: "#5fd3b8",
  rp: "#f2a65a",
  warn: "#fbb315",
  stop: "#e04848",
  stopSoft: "#ff9a9a",
  panel: "#0b2a22",
};

/* -------------------------------------------------------------- geometry */

const W = 1800;
const H = 900;
const STAGES = ["Feeding", "Drying", "Extrusion", "Pelletising", "Grade sorting"];
const STAGE_NOTE = ["Flakes metered in", "Moisture taken out", "Melted and filtered", "Cut into chips", "Grade 1, Grade 2, reprocess"];
const SX = [350, 495, 640, 785, 930];
const BW = 116;
const BH = 66;
const D = 14;
const ROW = (i: number) => 220 + i * 122;
const BADGE_X = 252;
const FG_BOX = { x: 1120, y: 190, w: 250, h: 380 };
const DOCK = { x: 1120, y: 640, w: 250, h: 170 };
const PLAT = { x: 360, y: 24, w: 880, h: 62 };
const ERP = { x: 1320, y: 24, w: 260, h: 62 };
const DEST_X = 1560;

const STATES = (() => {
  const by = new Map<string, { name: string; region: string; mt: number; trucks: number; customers: Set<string> }>();
  for (const d of DISPATCHES) {
    const s = by.get(d.state) ?? { name: d.state, region: d.region, mt: 0, trucks: 0, customers: new Set<string>() };
    s.mt += d.mt;
    s.trucks += 1;
    s.customers.add(d.customer);
    by.set(d.state, s);
  }
  return [...by.values()].sort((a, b) => b.mt - a.mt).map((s, i) => ({ ...s, y: 250 + i * 150 }));
})();

const LOWEST = LINES.reduce((a, l) => (l.yield < a.yield ? l : a), LINES[0]);
const STOPPED = 5;

type Rect = [number, number, number, number];

/** A point on a cubic Bézier curve. */
function bez(p0: number[], p1: number[], p2: number[], p3: number[], t: number): [number, number] {
  const u = 1 - t;
  const f = (k: number) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
  return [f(0), f(1)];
}

/* ------------------------------------------------------------------ steps */

type Step = {
  title: string;
  body: string;
  facts: { v: string; l: string }[];
  link?: { href: string; label: string };
  focus: Rect;
  focusNarrow: Rect;
};

const STEPS: Step[] = [
  {
    title: "This is your plant",
    body: "Three silos feed five lines. Every line turns PET flakes into chips and sorts them by grade. Chips go to storage, then out through the docks to customers.",
    facts: [
      { v: "5", l: "lines" },
      { v: `${PLANT.capacity} MT`, l: "a day, at capacity" },
    ],
    focus: [0, 0, W, H],
    focusNarrow: [0, 100, 760, 820],
  },
  {
    title: "Raw material comes in",
    body: `Flakes, chips and additives wait in three silos. Yesterday the lines drew ${CONSUMED.total} MT from them. The platform knows how many days each silo lasts at today's rate.`,
    facts: RAW.map((r) => ({ v: `${r.stock.toLocaleString("en-IN")} MT`, l: `${r.name.toLowerCase()}, ${r.days} days` })),
    link: { href: "/dashboards/inventory", label: "See raw material cover" },
    focus: [0, 130, 720, 760],
    focusNarrow: [0, 140, 540, 760],
  },
  {
    title: "Inside every line",
    body: "Flakes are fed in, dried, melted and filtered in the extruder, cut into chips by the pelletiser, then sorted into Grade 1, Grade 2 and material to reprocess.",
    facts: [
      { v: `${PLANT.g1} MT`, l: "Grade 1" },
      { v: `${PLANT.g2} MT`, l: "Grade 2" },
      { v: `${PLANT.reprocess} MT`, l: "reprocess" },
    ],
    focus: [230, 120, 1000, 220],
    focusNarrow: [330, 110, 760, 300],
  },
  {
    title: "The machines speak first",
    body: "Extruders and pelletisers already know when they run and when they stop. The platform listens to those signals. It never changes how a machine is controlled.",
    facts: [
      { v: "10", l: "machines reporting" },
      { v: "Live", l: "running or stopped" },
    ],
    link: { href: "/how-it-works", label: "How machines connect" },
    focus: [300, 0, 1000, 840],
    focusNarrow: [600, 0, 520, 820],
  },
  {
    title: "Dynamics 365 adds the paperwork",
    body: "Production entries, stock, contracts, dispatches and invoices are read from Dynamics 365 every few minutes. Nothing is written back to it.",
    facts: [
      { v: "Read only", l: "nothing written back" },
      { v: "15 min", l: "between updates, to confirm" },
    ],
    link: { href: "/how-it-works", label: "How the ERP data comes in" },
    focus: [700, 0, 1100, 840],
    focusNarrow: [1080, 0, 620, 820],
  },
  {
    title: "Every line gets its numbers",
    body: "Signals and records become one set of figures: what each line made, how much of its capacity it used, and its yield, ready the next morning.",
    facts: [
      { v: `${PLANT.net} MT`, l: "made yesterday" },
      { v: `${PLANT.util}%`, l: "of capacity" },
      { v: `${PLANT.yield}%`, l: "yield" },
    ],
    link: { href: "/dashboards/production", label: "Open the production dashboard" },
    focus: [0, 120, 1400, 740],
    focusNarrow: [760, 140, 560, 720],
  },
  {
    title: "The weak spot shows itself",
    body: `${LOWEST.name} made ${LOWEST.net.toFixed(1)} MT from ${LOWEST.input.toFixed(1)} MT of material: a ${LOWEST.yield}% yield, the lowest of the five. It is flagged the next morning, not at month end.`,
    facts: [
      { v: `${LOWEST.yield}%`, l: `${LOWEST.name} yield` },
      { v: `${(LOWEST.input - LOWEST.net).toFixed(1)} MT`, l: "not made into chips" },
    ],
    link: { href: "/dashboards/production", label: "See yield by line" },
    focus: [230, 380, 1000, 230],
    focusNarrow: [600, 380, 560, 280],
  },
  {
    title: "A stop starts the clock",
    body: "At 10:02 the Line 5 extruder stops. The platform opens a breakdown, alerts four departments and starts a 15-minute clock for each. Every minute is on record.",
    facts: [
      { v: "10:02", l: "Line 5 extruder stopped" },
      { v: "4", l: "departments alerted" },
      { v: "15 min", l: "each to arrive" },
    ],
    link: { href: "/breakdowns", label: "Watch the breakdown" },
    focus: [230, 0, 1000, 900],
    focusNarrow: [236, 560, 720, 320],
  },
  {
    title: "Into storage",
    body: `Chips arrive in storage by grade. ${FG.total.toLocaleString("en-IN")} MT is there today: ${FG.committed} MT promised to customers, ${FG.hold} MT on hold for quality, ${FG.free} MT free to sell.`,
    facts: [
      { v: `${FG.total.toLocaleString("en-IN")} MT`, l: "in storage" },
      { v: `${FG.committed} MT`, l: "promised" },
      { v: `${FG.free} MT`, l: "free to sell" },
    ],
    link: { href: "/dashboards/inventory", label: "Open the inventory dashboard" },
    focus: [960, 120, 560, 720],
    focusNarrow: [1080, 150, 340, 700],
  },
  {
    title: "Out to customers",
    body: `${DISPATCH.mt} MT left in ${DISPATCH.trucks} trucks to four states. Each truck carries its sale, its contract and its invoice, and every invoice goes back to Dynamics 365 the same day.`,
    facts: [
      { v: `${DISPATCH.mt} MT`, l: `in ${DISPATCH.trucks} trucks` },
      { v: "4", l: "states" },
      { v: `${DISPATCH.trucks}`, l: "invoices raised" },
    ],
    link: { href: "/dashboards/dispatch", label: "Open the dispatch dashboard" },
    focus: [1000, 120, 800, 720],
    focusNarrow: [1290, 120, 510, 780],
  },
];

/* ---------------------------------------------------------------- pieces */

function Box({ x, y, w = BW, h = BH, d = D, face = C.face, top = C.top, side = C.side, stroke, children }: { x: number; y: number; w?: number; h?: number; d?: number; face?: string; top?: string; side?: string; stroke?: string; children?: ReactNode }) {
  return (
    <g>
      <polygon points={`${x},${y} ${x + d},${y - d} ${x + w + d},${y - d} ${x + w},${y}`} fill={top} />
      <polygon points={`${x + w},${y} ${x + w + d},${y - d} ${x + w + d},${y + h - d} ${x + w},${y + h}`} fill={side} />
      <rect x={x} y={y} width={w} height={h} rx={3} fill={face} stroke={stroke ?? C.edge} strokeOpacity={stroke ? 1 : 0.5} strokeWidth={stroke ? 2.5 : 1} />
      {children}
    </g>
  );
}

/** What each machine looks like, drawn inside its box. */
function Glyph({ s, cx, cy, running, broken }: { s: number; cx: number; cy: number; running: boolean; broken: boolean }) {
  const ink = broken ? C.stopSoft : C.mintSoft;
  const lamp = broken ? C.stop : running ? C.mint : "#4c7d6c";
  if (s === 0)
    return (
      <g opacity={0.9}>
        <polygon points={`${cx - 26},${cy - 20} ${cx + 26},${cy - 20} ${cx + 9},${cy + 6} ${cx - 9},${cy + 6}`} fill="none" stroke={ink} strokeWidth={2} />
        <rect x={cx - 5} y={cy + 6} width={10} height={12} fill={ink} opacity={0.7} />
      </g>
    );
  if (s === 1)
    return (
      <g opacity={0.9}>
        <rect x={cx - 34} y={cy - 15} width={68} height={30} rx={15} fill="none" stroke={ink} strokeWidth={2} />
        {[-14, 0, 14].map((dx) => (
          <path key={dx} d={`M${cx + dx} ${cy + 8} q 4 -5 0 -9 q -4 -5 0 -9`} fill="none" stroke={C.warn} strokeWidth={1.6} opacity={0.85} />
        ))}
      </g>
    );
  if (s === 2)
    return (
      <g>
        <rect x={cx - 40} y={cy - 9} width={80} height={18} rx={4} fill="none" stroke={ink} strokeWidth={2} />
        {Array.from({ length: 7 }, (_, k) => (
          <line key={k} x1={cx - 34 + k * 10} y1={cy + 7} x2={cx - 28 + k * 10} y2={cy - 7} stroke={ink} strokeWidth={1.6} opacity={0.75} />
        ))}
        <circle cx={cx + 46} cy={cy - 16} r={6} fill={lamp} />
        {running || broken ? <circle cx={cx + 46} cy={cy - 16} r={11} fill="none" stroke={broken ? C.stop : C.mint} strokeOpacity={0.45} strokeWidth={2} /> : null}
      </g>
    );
  if (s === 3)
    return (
      <g>
        <circle cx={cx} cy={cy} r={17} fill="none" stroke={ink} strokeWidth={2} />
        <g>
          {[0, 90, 180, 270].map((a) => (
            <line key={a} x1={cx} y1={cy} x2={cx + 13 * Math.cos((a * Math.PI) / 180)} y2={cy + 13 * Math.sin((a * Math.PI) / 180)} stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
          ))}
        </g>
        <circle cx={cx + 40} cy={cy - 20} r={5} fill={lamp} />
      </g>
    );
  return (
    <g>
      {(
        [
          ["G1", C.mint],
          ["G2", C.g2],
          ["RP", C.rp],
        ] as const
      ).map(([t, c], k) => (
        <g key={t}>
          <rect x={cx - 46 + k * 32} y={cy - 16} width={28} height={32} rx={4} fill={c} opacity={0.9} />
          <text x={cx - 32 + k * 32} y={cy + 5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#0b2a22">
            {t}
          </text>
        </g>
      ))}
    </g>
  );
}

type Hover = { kind: "line" | "silo" | "state" | "stage"; i: number; x: number; y: number };

/* --------------------------------------------------------------- drawing */

function Drawing({ step, live, onHover }: { step: number; live: boolean; onHover: (h: Hover | null) => void }) {
  const signals = step >= 3;
  const erp = step >= 4;
  const numbers = step >= 5;
  const weak = step === 6;
  const stop = step >= 7;
  const storage = step >= 8;
  const out = step === 9;
  const focusLines = step === 2;
  const silosOn = step === 1;

  return (
    <g>
      <defs>
        <pattern id="pt-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#14382f" strokeWidth="1" />
        </pattern>
        <linearGradient id="pt-plat" x1="0" x2="1">
          <stop offset="0" stopColor="#0f3a2f" />
          <stop offset="1" stopColor="#17513f" />
        </linearGradient>
      </defs>
      <rect x={-W} y={-H} width={W * 3} height={H * 3} fill="url(#pt-grid)" />

      {/* platform and ERP */}
      <motion.g animate={{ opacity: signals || erp ? 1 : 0.6 }}>
        <rect x={PLAT.x} y={PLAT.y} width={PLAT.w} height={PLAT.h} rx={16} fill="url(#pt-plat)" stroke={signals ? C.mint : C.edge} strokeWidth={2} />
        <text x={PLAT.x + PLAT.w / 2} y={PLAT.y + 39} textAnchor="middle" fill={C.text} fontSize={22} fontWeight={700}>
          Ganesha Intelligence platform
        </text>
      </motion.g>
      <motion.g animate={{ opacity: erp ? 1 : 0.4 }}>
        <rect x={ERP.x} y={ERP.y} width={ERP.w} height={ERP.h} rx={16} fill={C.panel} stroke={erp ? C.mint : C.edge} strokeWidth={2} />
        <text x={ERP.x + ERP.w / 2} y={ERP.y + 39} textAnchor="middle" fill={C.text} fontSize={21} fontWeight={700}>
          Dynamics 365
        </text>
        <line x1={ERP.x} y1={ERP.y + 31} x2={PLAT.x + PLAT.w} y2={PLAT.y + 31} stroke={C.mint} strokeWidth={2} strokeDasharray="6 6" />
        <path d={`M${ERP.x + 40} ${ERP.y + ERP.h} V ${FG_BOX.y + 60} H ${FG_BOX.x + FG_BOX.w + D}`} fill="none" stroke={C.mint} strokeOpacity={0.6} strokeWidth={2} strokeDasharray="6 6" />
        <path d={`M${ERP.x + 40} ${FG_BOX.y + 60} V ${DOCK.y + 40} H ${DOCK.x + DOCK.w + D}`} fill="none" stroke={C.mint} strokeOpacity={0.6} strokeWidth={2} strokeDasharray="6 6" />
      </motion.g>
      {step === 4
        ? ["Production entries", "Stock and lots", "Contracts", "Dispatches"].map((t, i) => (
            <motion.g
              key={t}
              initial={live ? { x: 0, opacity: 0 } : false}
              animate={{ x: PLAT.x + 30 + i * 212 - ERP.x, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.25 + i * 0.18, ease: EASE_OUT }}
            >
              <rect x={ERP.x} y={PLAT.y + PLAT.h + 10} width={170} height={28} rx={14} fill={C.mint} />
              <text x={ERP.x + 85} y={PLAT.y + PLAT.h + 29} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0b2a22">
                {t}
              </text>
            </motion.g>
          ))
        : null}

      {/* stage headings */}
      {STAGES.map((s, i) => (
        <g key={s}>
          <text x={SX[i] + BW / 2} y={160} textAnchor="middle" fill={focusLines ? C.text : C.sub} fontSize={18} fontWeight={600}>
            {s}
          </text>
          <AnimatePresence>
            {focusLines ? (
              <motion.text key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.3 + i * 0.15 }} x={SX[i] + BW / 2} y={ROW(0) + BH / 2 + 32} textAnchor="middle" fill={C.mint} fontSize={14} fontWeight={600}>
                {STAGE_NOTE[i]}
              </motion.text>
            ) : null}
          </AnimatePresence>
        </g>
      ))}
      <text x={110} y={160} textAnchor="middle" fill={C.sub} fontSize={18} fontWeight={600}>
        Raw material
      </text>

      {/* signal risers from extruders and pelletisers */}
      {[2, 3].map((c) => (
        <g key={c} opacity={signals ? 1 : 0}>
          <line x1={SX[c] + BW / 2} y1={PLAT.y + PLAT.h} x2={SX[c] + BW / 2} y2={ROW(4)} stroke={C.mint} strokeOpacity={0.4} strokeWidth={2} strokeDasharray="4 7" />
          {LINES.map((l, i) =>
            step >= 3 && step <= 5 ? <circle key={l.id} cx={SX[c] + BW / 2} cy={ROW(i) - BH / 2 - 18} r={4.5} fill={C.mint} /> : null,
          )}
        </g>
      ))}

      {/* silos and header pipe */}
      <path d={`M40 785 H 225 V ${ROW(0)}`} fill="none" stroke={C.pipe} strokeWidth={8} strokeLinejoin="round" />
      {RAW.map((r, i) => {
        const x = 30 + i * 62;
        const top = 190;
        const h = 560;
        const level = Math.min(1, r.days / 15);
        const warn = r.days < RAW_WARN_DAYS;
        const lit = silosOn || storage;
        return (
          <g key={r.name} onMouseEnter={() => onHover({ kind: "silo", i, x: x + 22, y: top + h * 0.45 })} onMouseLeave={() => onHover(null)}>
            <line x1={x + 22} y1={top + h} x2={x + 22} y2={785} stroke={C.pipe} strokeWidth={6} />
            <rect x={x} y={top} width={44} height={h} rx={22} fill="#0f3a2f" stroke={silosOn ? C.mint : C.edge} strokeOpacity={silosOn ? 1 : 0.5} strokeWidth={silosOn ? 2.5 : 1} />
            <motion.rect x={x + 4} width={36} rx={18} fill={lit && warn ? C.warn : "#7fcf9f"} initial={false} animate={{ y: top + h - h * level + 4, height: h * level - 8 }} transition={{ duration: 1, ease: EASE_OUT }} />
            <ellipse cx={x + 22} cy={top + 7} rx={22} ry={7} fill={C.top} />
            <text x={x + 22} y={815} textAnchor="middle" fill={C.sub} fontSize={14} fontWeight={600}>
              {r.name}
            </text>
            {silosOn || numbers ? (
              <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} x={x + 22} y={836} textAnchor="middle" fill={lit && warn ? C.warn : C.text} fontSize={14} fontWeight={700}>
                {r.days} days
              </motion.text>
            ) : null}
            {silosOn ? (
              <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.1 }} x={x + 22} y={858} textAnchor="middle" fill={C.mint} fontSize={13} fontWeight={700}>
                {r.stock.toLocaleString("en-IN")} MT
              </motion.text>
            ) : null}
          </g>
        );
      })}

      {/* lines */}
      {LINES.map((l, i) => {
        const cy = ROW(i);
        const y = cy - BH / 2;
        const isWeak = weak && l.id === LOWEST.id;
        const isStop = stop && l.id === STOPPED;
        return (
          <g key={l.id} onMouseEnter={() => onHover({ kind: "line", i, x: SX[4] + BW + 40, y: cy })} onMouseLeave={() => onHover(null)}>
            <line x1={225} y1={cy} x2={FG_BOX.x} y2={cy} stroke={C.pipe} strokeWidth={8} strokeLinecap="round" />
            <rect x={BADGE_X} y={cy - 24} width={70} height={48} rx={12} fill={isStop ? C.stop : C.green} />
            <text x={BADGE_X + 35} y={cy + 8} textAnchor="middle" fontSize={21} fontWeight={800} fill="#fff">
              L{l.id}
            </text>
            {SX.map((x, s) => {
              const broken = isStop && s === 2;
              return (
                <g
                  key={s}
                  onMouseEnter={() => onHover({ kind: "stage", i: s, x: x + BW / 2, y: y - 10 })}
                  onMouseLeave={() => onHover({ kind: "line", i, x: SX[4] + BW + 40, y: cy })}
                >
                  <Box x={x} y={y} face={broken ? "#5c1f22" : C.face} top={broken ? "#8a2c2f" : C.top} stroke={isWeak ? C.mint : broken ? C.stopSoft : undefined}>
                    <Glyph s={s} cx={x + BW / 2} cy={cy} running={signals} broken={broken} />
                  </Box>
                </g>
              );
            })}
            {numbers && !(isStop && step === 7) ? (
              <motion.text initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} x={SX[4] + BW + D} y={cy + BH / 2 + 24} textAnchor="end" fontSize={16} fontWeight={700} fill={isWeak ? C.mint : isStop ? C.stopSoft : C.text}>
                {isStop ? "Stopped since 10:02" : `${l.net.toFixed(1)} MT, ${l.util}% of capacity, yield ${l.yield}%`}
              </motion.text>
            ) : null}
          </g>
        );
      })}

      {/* weak line callout */}
      <AnimatePresence>
        {weak ? (
          <motion.g key="weak" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <rect x={BADGE_X - 12} y={ROW(LOWEST.id - 1) - 56} width={SX[4] + BW + D + 26 - BADGE_X} height={128} rx={16} fill="none" stroke={C.mint} strokeWidth={2.5} />
            <rect x={SX[4] + BW + D + 14 - 300} y={ROW(LOWEST.id - 1) - 76} width={300} height={36} rx={18} fill={C.mint} />
            <text x={SX[4] + BW + D + 14 - 150} y={ROW(LOWEST.id - 1) - 52} textAnchor="middle" fontSize={16} fontWeight={800} fill="#0b2a22">
              Lowest yield: {LOWEST.yield}%
            </text>
            <text x={BADGE_X} y={ROW(LOWEST.id - 1) - 66} fontSize={15} fontWeight={600} fill={C.text}>
              {LOWEST.input.toFixed(1)} MT in, {LOWEST.net.toFixed(1)} MT out
            </text>
          </motion.g>
        ) : null}
      </AnimatePresence>

      {/* breakdown */}
      <AnimatePresence>
        {step === 7 ? (
          <motion.g key="stop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <path d={`M${SX[2] + BW / 2} ${ROW(4) - BH / 2} V ${PLAT.y + PLAT.h}`} stroke={C.stop} strokeWidth={3} strokeDasharray="8 6" />
            <rect x={BADGE_X} y={ROW(4) + BH / 2 + 20} width={360} height={44} rx={12} fill={C.stop} />
            <text x={BADGE_X + 180} y={ROW(4) + BH / 2 + 48} textAnchor="middle" fontSize={17} fontWeight={800} fill="#fff">
              Line 5 extruder stopped, 10:02
            </text>
            {["Mechanical", "Electrical", "Production", "Quality"].map((d, k) => (
              <motion.g key={d} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + k * 0.2 }}>
                <rect x={BADGE_X + 376 + (k % 2) * 165} y={ROW(4) + BH / 2 + 18 + Math.floor(k / 2) * 38} width={155} height={32} rx={16} fill="#fff" />
                <text x={BADGE_X + 453 + (k % 2) * 165} y={ROW(4) + BH / 2 + 39 + Math.floor(k / 2) * 38} textAnchor="middle" fontSize={14} fontWeight={700} fill="#a82425">
                  {d} alerted
                </text>
              </motion.g>
            ))}
          </motion.g>
        ) : null}
      </AnimatePresence>

      {/* finished goods storage */}
      <g>
        <Box x={FG_BOX.x} y={FG_BOX.y} w={FG_BOX.w} h={FG_BOX.h} d={18} face={storage ? "#18523f" : C.face} top={storage ? "#26785c" : C.top} stroke={storage ? C.mint : undefined}>
          <text x={FG_BOX.x + FG_BOX.w / 2} y={FG_BOX.y + 36} textAnchor="middle" fontSize={21} fontWeight={800} fill={C.text}>
            Finished goods
          </text>
          <text x={FG_BOX.x + FG_BOX.w / 2} y={FG_BOX.y + 58} textAnchor="middle" fontSize={15} fill={C.sub}>
            {numbers ? `${FG.total.toLocaleString("en-IN")} MT in storage` : "storage"}
          </text>
          {/* racks: one cell = 40 MT; Grade 1 first, then Grade 2 */}
          {Array.from({ length: 25 }, (_, k) => {
            const g1 = FG_BY_GRADE[0].stock / 40;
            const col = k % 5;
            const row = Math.floor(k / 5);
            const isG2 = k >= g1;
            return <rect key={k} x={FG_BOX.x + 22 + col * 43} y={FG_BOX.y + 80 + row * 38} width={36} height={30} rx={4} fill={isG2 ? C.g2 : C.mint} opacity={storage ? 0.95 : 0.35} />;
          })}
          {storage ? (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <text x={FG_BOX.x + 22} y={FG_BOX.y + 284} fontSize={12} fill={C.sub}>
                Grade 1 {FG_BY_GRADE[0].stock}, Grade 2 {FG_BY_GRADE[1].stock} MT
              </text>
              {(() => {
                const bx = FG_BOX.x + 22;
                const bw = FG_BOX.w - 44;
                const parts: [number, string, string][] = [
                  [FG.committed, "#cfe9bd", "Promised"],
                  [FG.hold, C.warn, "Hold"],
                  [FG.free, C.mint, "Free"],
                ];
                const starts = parts.map((_, k) => parts.slice(0, k).reduce((a, p) => a + p[0], 0));
                return parts.map(([v, c, t], k) => {
                  const x = bx + (starts[k] / FG.total) * bw;
                  const w = (v / FG.total) * bw;
                  return (
                    <g key={t}>
                      <rect x={x} y={FG_BOX.y + 296} width={Math.max(2, w - 2)} height={18} rx={3} fill={c} />
                      <text x={x + w / 2} y={FG_BOX.y + 336} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.text}>
                        {v}
                      </text>
                      <text x={x + w / 2} y={FG_BOX.y + 354} textAnchor="middle" fontSize={12} fill={C.sub}>
                        {t}
                      </text>
                    </g>
                  );
                });
              })()}
            </motion.g>
          ) : null}
        </Box>
        <line x1={FG_BOX.x + FG_BOX.w / 2} y1={FG_BOX.y + FG_BOX.h} x2={FG_BOX.x + FG_BOX.w / 2} y2={DOCK.y} stroke={C.pipe} strokeWidth={8} />

        {/* loading docks */}
        <Box x={DOCK.x} y={DOCK.y} w={DOCK.w} h={DOCK.h} d={18} stroke={out ? C.mint : undefined}>
          <text x={DOCK.x + DOCK.w / 2} y={DOCK.y + 32} textAnchor="middle" fontSize={20} fontWeight={800} fill={C.text}>
            Dispatch docks
          </text>
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <rect x={DOCK.x + 20 + k * 74} y={DOCK.y + 52} width={62} height={62} rx={4} fill="#0d3329" stroke={C.edge} />
              <rect x={DOCK.x + 26 + k * 74} y={DOCK.y + 74} width={40} height={22} rx={3} fill="#dfeee6" />
              <rect x={DOCK.x + 54 + k * 74} y={DOCK.y + 78} width={12} height={18} rx={2} fill={C.mint} />
            </g>
          ))}
          <text x={DOCK.x + DOCK.w / 2} y={DOCK.y + 148} textAnchor="middle" fontSize={15} fontWeight={700} fill={out ? C.mint : C.sub}>
            {DISPATCH.mt} MT, {DISPATCH.trucks} trucks yesterday
          </text>
        </Box>
      </g>

      {/* roads to the states */}
      <motion.g initial={false} animate={{ opacity: out ? 1 : 0.4 }} transition={{ duration: 0.6 }}>
        <text x={DEST_X + 110} y={STATES[0].y - 24} textAnchor="middle" fontSize={18} fontWeight={600} fill={C.sub}>
          Customers, by state
        </text>
        {STATES.map((s, k) => {
          const road = `M${DOCK.x + DOCK.w + D} ${DOCK.y + 90} C ${DEST_X - 90} ${DOCK.y + 90}, ${DEST_X - 120} ${s.y + 40}, ${DEST_X} ${s.y + 40}`;
          return (
            <g key={s.name} onMouseEnter={() => onHover({ kind: "state", i: k, x: DEST_X - 300, y: s.y + 40 })} onMouseLeave={() => onHover(null)}>
              <path d={road} fill="none" stroke="#1d4a3d" strokeWidth={14} strokeLinecap="round" />
              <path d={road} fill="none" stroke={C.sub} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="10 10" />
              {out
                ? Array.from({ length: s.trucks }, (_, t) => {
                    const [x, y] = bez([DOCK.x + DOCK.w + D, DOCK.y + 90], [DEST_X - 90, DOCK.y + 90], [DEST_X - 120, s.y + 40], [DEST_X, s.y + 40], 0.45 + t * 0.2);
                    return (
                      <motion.g key={t} initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ delay: 0.3 + k * 0.12 + t * 0.1 }}>
                        <g transform={`translate(${x} ${y})`}>
                          <rect x={-14} y={-8} width={22} height={14} rx={2} fill="#dfeee6" />
                          <rect x={8} y={-5} width={8} height={11} rx={2} fill={C.mint} />
                        </g>
                      </motion.g>
                    );
                  })
                : null}
              <rect x={DEST_X} y={s.y} width={220} height={96} rx={14} fill={C.panel} stroke={out ? C.mint : C.edge} strokeWidth={out ? 2 : 1} />
              <text x={DEST_X + 18} y={s.y + 30} fontSize={18} fontWeight={800} fill={C.text}>
                {s.name}
              </text>
              <text x={DEST_X + 18} y={s.y + 54} fontSize={15} fontWeight={700} fill={C.mint}>
                {s.mt} MT, {s.trucks} truck{s.trucks > 1 ? "s" : ""}
              </text>
              <text x={DEST_X + 18} y={s.y + 78} fontSize={13} fill={C.sub}>
                {[...s.customers].join(", ")}
              </text>
              {out ? (
                <g>
                  <rect x={DEST_X + 168} y={s.y + 10} width={40} height={22} rx={5} fill={C.mint} />
                  <text x={DEST_X + 188} y={s.y + 26} textAnchor="middle" fontSize={11} fontWeight={800} fill="#0b2a22">
                    INV
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </motion.g>
    </g>
  );
}

/* ----------------------------------------------------------------- hover */

function HoverCard({ h, step }: { h: Hover; step: number }) {
  if (h.kind === "silo") {
    const r = RAW[h.i];
    return (
      <>
        <b>{r.name} silo</b>
        <span className="block">
          {r.stock.toLocaleString("en-IN")} MT, {r.perDay} MT used a day
        </span>
        <span className="block">
          {r.days} days of cover{r.days < RAW_WARN_DAYS ? `, under the ${RAW_WARN_DAYS}-day warning` : ""}
        </span>
      </>
    );
  }
  if (h.kind === "stage") {
    return (
      <>
        <b>{STAGES[h.i]}</b>
        <span className="block">{STAGE_NOTE[h.i]}</span>
        {h.i === 2 || h.i === 3 ? <span className="block">Sends running and stopped signals to the platform</span> : null}
      </>
    );
  }
  if (h.kind === "state") {
    const s = STATES[h.i];
    return (
      <>
        <b>{s.name}</b>
        <span className="block">
          {s.mt} MT in {s.trucks} truck{s.trucks > 1 ? "s" : ""}, {s.region} region
        </span>
        <span className="block">{[...s.customers].join(", ")}</span>
      </>
    );
  }
  const l = LINES[h.i];
  return (
    <>
      <b>{l.name}</b>
      <span className="block">
        Made {l.net.toFixed(1)} MT of {l.capacity} MT possible ({l.util}%)
      </span>
      <span className="block">
        Grade 1 {l.g1.toFixed(1)}, Grade 2 {l.g2.toFixed(1)}, reprocess {l.reprocess.toFixed(1)} MT
      </span>
      <span className="block">
        Yield {l.yield}%{l.id === LOWEST.id ? ", lowest of the five" : ""}
      </span>
      {step >= 7 && l.id === STOPPED ? <span className="block font-semibold text-[#a82425]">Extruder stopped at 10:02</span> : null}
    </>
  );
}

/* ----------------------------------------------------------------- story */

/** Grow a rect around its centre to the given aspect ratio, kept inside the drawing where it fits. */
function fit([x, y, w, h]: Rect, aspect: number): Rect {
  let nw = w;
  let nh = h;
  if (w / h < aspect) nw = h * aspect;
  else nh = w / aspect;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const nx = nw >= W ? (W - nw) / 2 : Math.min(Math.max(0, cx - nw / 2), W - nw);
  const ny = nh >= H ? (H - nh) / 2 : Math.min(Math.max(0, cy - nh / 2), H - nh);
  return [nx, ny, nw, nh];
}

/** The area each step lights, in drawing units, and its name tag. */
const HL: { r: Rect | null; tag: string; below?: boolean }[] = [
  { r: null, tag: "" },
  { r: [16, 120, 222, 760], tag: "Raw material silos" },
  { r: [236, 132, 846, 176], tag: "One line, five stages" },
  { r: [SX[2] - 18, 100, SX[3] + BW + D + 36 - SX[2], ROW(4) + BH / 2 + 18 - 100], tag: "Machine signals", below: true },
  { r: [PLAT.x - 12, 12, ERP.x + ERP.w + 24 - PLAT.x, 120], tag: "Dynamics 365 records", below: true },
  { r: [236, 132, 846, 640], tag: "Figures for every line" },
  { r: [236, ROW(2) - 86, 846, 168], tag: "Lowest yield" },
  { r: [236, ROW(4) - 52, 846, 166], tag: "Breakdown on Line 5" },
  { r: [1100, 164, 294, 424], tag: "Finished goods" },
  { r: [1396, 206, 400, 620], tag: "Customers in four states" },
];

/** A rect with a rounded rectangular hole: same commands every time, so it tweens. */
function holePath([x, y, w, h]: Rect, r = 22) {
  const o = `M${-W} ${-H}H${2 * W}V${2 * H}H${-W}Z`;
  return `${o}M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

function Spotlight({ step, bounds }: { step: number; bounds: [number, number] }) {
  const h = HL[step];
  const r: Rect = h.r ?? [0, 0, W, H];
  const t = { duration: 0.9, ease: EASE_OUT };
  const tagW = h.tag.length * 10.5 + 64;
  const tagX = Math.max(bounds[0] + 12, Math.min(r[0], bounds[1] - tagW - 12));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
      <AnimatePresence initial={false}>
        {h.r ? <motion.path key={step} fillRule="evenodd" fill="#04130f" d={holePath(r)} initial={{ opacity: 0 }} animate={{ opacity: 0.72 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} /> : null}
      </AnimatePresence>
      <motion.rect initial={false} fill="none" stroke={C.mint} strokeWidth={3} rx={22} animate={{ x: r[0], y: r[1], width: r[2], height: r[3], opacity: h.r ? 1 : 0 }} transition={t} />
      <motion.g initial={false} animate={{ x: tagX, y: h.below ? r[1] + r[3] + 10 : r[1] - 40, opacity: h.r ? 1 : 0 }} transition={t}>
        <rect width={tagW} height={32} rx={16} fill={C.mint} />
        <circle cx={18} cy={16} r={10} fill="#0b2a22" />
        <text x={18} y={21} textAnchor="middle" fontSize={13} fontWeight={800} fill={C.mint}>
          {step + 1}
        </text>
        <text x={38} y={22} fontSize={17} fontWeight={700} fill="#0b2a22">
          {h.tag}
        </text>
      </motion.g>
    </svg>
  );
}

const MemoDrawing = memo(Drawing);

export function PlantTwin() {
  const [step, setStep] = useState(0);
  const [hover, setHover] = useState<Hover | null>(null);
  const [tip, setTip] = useState<{ left: number; top: number } | null>(null);
  const reduce = useReducedMotion();
  const live = !reduce;
  const lenis = useLenis();
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  /** current camera: translate x, y and scale, in screen px */
  const view = useRef({ x: 0, y: 0, s: 1 });
  /** left and right edge of what the camera shows, in drawing units */
  const [bounds, setBounds] = useState<[number, number]>([0, W]);

  // the framed screen grows to full screen as the section arrives
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "start 72px"] });
  const grow = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 });
  const scale = useTransform(grow, [0, 1], reduce ? [1, 1] : [0.82, 1]);
  const chrome = useTransform(grow, [0.6, 1], [1, 0]);

  useEffect(() => {
    const els = stepRefs.current.filter(Boolean) as HTMLDivElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // pause the drawing's own animations while it is off screen
  useEffect(() => {
    const el = section.current;
    const s = svg.current;
    if (!el || !s) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? s.unpauseAnimations() : s.pauseAnimations()));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // camera: one transform on one layer, run by the compositor
  useEffect(() => {
    const el = cam.current;
    const b = box.current;
    if (!el || !b) return;
    const target = () => {
      const r = b.getBoundingClientRect();
      const st = STEPS[step];
      const [fx, fy, fw, fh] = r.width < 700 ? st.focusNarrow : st.focus;
      const pad = fw < W ? 0.05 : 0;
      const [x, y, w] = fit([fx - fw * pad, fy - fh * pad, fw * (1 + 2 * pad), fh * (1 + 2 * pad)], r.width / Math.max(1, r.height));
      const s = r.width / w;
      return { x: -x * s, y: -y * s, s, l: x, r: x + w };
    };
    const css = (v: { x: number; y: number; s: number; l?: number; r?: number }) => `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.s})`;
    const to = target();
    setBounds([to.l, to.r]);
    const from = getComputedStyle(el).transform;
    el.getAnimations().forEach((a) => a.cancel());
    view.current = to;
    el.style.transform = css(to);
    if (!reduce && from && from !== "none") {
      el.animate([{ transform: from }, { transform: css(to) }], { duration: 1100, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    }
    const ro = new ResizeObserver(() => {
      const v = target();
      view.current = v;
      setBounds([v.l, v.r]);
      el.style.transform = css(v);
    });
    ro.observe(b);
    return () => ro.disconnect();
  }, [step, reduce]);

  const onHover = useCallback((h: Hover | null) => {
    setHover(h);
    const b = box.current;
    if (!h || !b) return setTip(null);
    const { x, y, s } = view.current;
    const r = b.getBoundingClientRect();
    setTip({ left: Math.max(8, Math.min(x + h.x * s, r.width - 310)), top: Math.max(40, Math.min(y + h.y * s, r.height - 40)) });
  }, []);

  const jump = (i: number) => {
    const el = stepRefs.current[i];
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5 + 20;
    if (lenis) lenis.scrollTo(y, { duration: reduce ? 0 : 1.2 });
    else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };

  const s = STEPS[step];

  return (
    <section ref={section} data-field="floor" className="relative bg-[var(--bg)]" aria-label="Your plant, step by step" data-covers="1:1 1:2 2:1">
      <div className="sticky top-[var(--nav-h)] h-[calc(100svh-var(--nav-h))]">
        <motion.div style={{ scale }} className="flex size-full origin-top flex-col overflow-hidden rounded-[20px] bg-[#071c17] will-change-transform shadow-[0_30px_80px_rgb(0_0_0/0.45)] ring-1 ring-[#2f8a6b]/50">
          {/* window bar while it is still a framed screen */}
          <motion.div style={{ opacity: chrome }} className="pointer-events-none absolute top-3 right-5 z-20 flex gap-1.5 lg:right-auto lg:left-5" aria-hidden>
            <span className="size-2.5 rounded-full bg-[#2f8a6b]" />
            <span className="size-2.5 rounded-full bg-[#2f8a6b]" />
            <span className="size-2.5 rounded-full bg-[var(--color-mint)]" />
          </motion.div>

          {/* top bar */}
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-[clamp(16px,3vw,48px)] pt-[clamp(14px,2vh,22px)]">
            <h2 className="font-[family-name:var(--font-heading)] text-[clamp(1.15rem,1vw+0.8rem,1.7rem)] leading-tight font-bold text-[var(--fg)] lg:pl-10">Your plant, step by step</h2>
            <div className="flex items-center gap-1" role="group" aria-label="Jump to a step">
              {STEPS.map((x, i) => (
                <button
                  key={x.title}
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={`Step ${i + 1}: ${x.title}`}
                  aria-current={i === step ? "step" : undefined}
                  className={
                    "grid size-7 place-items-center rounded-full t-micro font-bold transition-colors sm:size-8 " +
                    (i === step ? "bg-[var(--color-mint)] text-[#0b2a22]" : i < step ? "bg-[#1d4a3d] text-[var(--fg)]" : "text-[var(--fg-3)] ring-1 ring-[#2f8a6b]/60 hover:ring-[var(--color-mint)]")
                  }
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#14382f]" aria-hidden>
              <motion.div className="h-full origin-left rounded-full bg-[var(--color-mint)]" initial={false} animate={{ scaleX: (step + 1) / STEPS.length }} transition={{ duration: 0.6, ease: EASE_OUT }} />
            </div>
          </div>

          {/* the drawing: a fixed-size picture moved by the camera */}
          <div ref={box} className="relative min-h-0 flex-1 overflow-hidden" onMouseLeave={() => onHover(null)}>
            <div ref={cam} className="absolute top-0 left-0 origin-top-left" style={{ width: W, height: H }}>
              <svg ref={svg} viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block overflow-visible" role="img" aria-label={`Plant drawing. Step ${step + 1}: ${s.title}.`}>
                <MemoDrawing step={step} live={live} onHover={onHover} />
              </svg>
              <Spotlight step={step} bounds={bounds} />
            </div>
            {hover && tip ? (
              <div className="pointer-events-none absolute z-10 max-w-[290px] rounded-[12px] bg-white px-3.5 py-2.5 t-small text-[var(--color-ink)] shadow-[0_12px_30px_rgb(0_0_0/0.45)]" style={{ left: tip.left, top: tip.top, transform: "translate(14px, -50%)" }}>
                <HoverCard h={hover} step={step} />
              </div>
            ) : null}
          </div>

          {/* caption */}
          <div className="border-t border-[#1d4a3d] bg-[#0a2620] px-[clamp(16px,3vw,48px)] py-[clamp(10px,1.6vh,18px)]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: EASE_OUT }} className="grid items-center gap-x-10 gap-y-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
                <div className="min-w-0">
                  <p className="flex items-center gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--color-mint)] t-micro font-bold text-[#0b2a22]">{step + 1}</span>
                    <span className="font-[family-name:var(--font-heading)] text-[clamp(1.05rem,0.7vw+0.9rem,1.45rem)] font-bold text-[var(--fg)]">{s.title}</span>
                  </p>
                  <p className="mt-1.5 text-[clamp(0.9rem,0.25vw+0.84rem,1.02rem)] leading-snug text-[var(--fg-2)]">{s.body}</p>
                  {s.link ? (
                    <Link href={s.link.href} className="mt-1.5 inline-flex items-center gap-1.5 t-small font-semibold text-[var(--color-mint)] underline decoration-2 underline-offset-4">
                      {s.link.label}
                      <Icon name="arrowRight" size={15} />
                    </Link>
                  ) : null}
                </div>
                <ul className="hidden gap-2 sm:flex lg:justify-end">
                  {s.facts.map((f) => (
                    <li key={f.l} className="min-w-0 flex-1 rounded-[14px] bg-[#103a2f] px-4 py-2.5 lg:max-w-[12rem]">
                      <span className="block font-[family-name:var(--font-heading)] text-[clamp(1.1rem,1vw+0.7rem,1.6rem)] leading-tight font-bold text-[var(--color-mint)]">{f.v}</span>
                      <span className="block t-micro text-[var(--fg-2)]">{f.l}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* scroll room: one screen per step, under the pinned stage */}
      <div className="pointer-events-none -mt-[calc(100svh-var(--nav-h))]" aria-hidden>
        {STEPS.map((x, i) => (
          <div
            key={x.title}
            data-step={i}
            ref={(el) => {
              stepRefs.current[i] = el;
            }}
            className={i === STEPS.length - 1 ? "h-[110svh]" : "h-[72svh]"}
          />
        ))}
      </div>
      <p className="sr-only">{STEPS.map((x) => `${x.title}. ${x.body}`).join(" ")}</p>
    </section>
  );
}
