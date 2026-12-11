"use client";

/**
 * "Watch the business run on one map": five short stories played on one map of
 * the plant, Dynamics 365, the platform and the four people who use it.
 *
 * A story is data: a base state plus steps. Each step has a clock, a caption,
 * a list of effects (dots moving along a connection, the platform's stages
 * lighting, a truck on the road, a box pulsing) and the state after it. The
 * state for step i is rebuilt from the base every time, so Back, Restart and
 * jumping anywhere are instant. Moving dots are drawn straight into the SVG
 * (not through React) and a run counter cancels anything still in flight.
 * Figures reconcile with content/sample.ts.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Icon } from "@/components/ui/Icon";
import { canSeePricing } from "@/content/roles";
import { useDemo } from "@/lib/demo";

/* ------------------------------------------------------------------ data */

const LN = [54.0, 55.0, 42.0, 46.5, 34.0];
const RM_USE = 66.5;
const CAPDAY = 260;
const LY = (i: number) => 150 + i * 62;

type Lstate = "run" | "fault" | "repair" | "test";
type Alert = "" | "ok" | "warn" | "bad";
type St = {
  l1: Lstate; l2: Lstate; l3: Lstate; l4: Lstate; l5: Lstate;
  o1: number; o2: number; o3: number; o4: number; o5: number;
  ceoYld: number; ceoDisp: number; ceoNote: string; ceoA: Alert;
  wh: number; rm: number;
  salesFree: number; salesOwed: number; salesNote: string; salesA: Alert;
  plantNote: string; plantA: Alert;
  maintOpen: number; maintClock: string; maintNote: string; maintA: Alert;
  erp: string; plat: string; review: number; stage: "" | "fail";
};

const BASE: St = {
  l1: "run", l2: "run", l3: "run", l4: "run", l5: "run",
  o1: LN[0], o2: LN[1], o3: LN[2], o4: LN[3], o5: LN[4],
  ceoYld: 95.4, ceoDisp: 17670000, ceoNote: "Data as of 10:45", ceoA: "",
  wh: 1000, rm: 598.5,
  salesFree: 250, salesOwed: 1400, salesNote: "Customer A: 1,400 MT still owed on the contract", salesA: "",
  plantNote: "All lines running", plantA: "",
  maintOpen: 0, maintClock: "–", maintNote: "No open breakdowns", maintA: "",
  erp: "People post production, sales and dispatch here", plat: "Last update 10:45", review: 0, stage: "",
};

type Node = "rm" | "line" | "wh" | "erp" | "plat" | "ceo" | "sales" | "plant" | "maint" | "cust";
type Tone = "" | "ok" | "warn" | "bad";
type Fx =
  | ["pkt", string, string, Tone, boolean]
  | ["flow", string[]]
  | ["truck", "out" | "in", string]
  | ["set", Partial<St>]
  | ["pulse", Node]
  | ["wait", number]
  | ["par", Fx[]]
  | ["seq", Fx[]];

const pkt = (p: string, label = "", tone: Tone = "", rev = false): Fx => ["pkt", p, label, tone, rev];
const flow = (st = ["collect", "check", "calc", "store"]): Fx => ["flow", st];
const par = (...f: Fx[]): Fx => ["par", f];
const seq = (...f: Fx[]): Fx => ["seq", f];
const set = (o: Partial<St>): Fx => ["set", o];
const allLines = (label: string) => par(...[1, 2, 3, 4, 5].map((i) => pkt(`p-l${i}-erp`, i === 3 ? label : "")));
const outs = (k: number[]) => ({ o1: k[0], o2: k[1], o3: k[2], o4: k[3], o5: k[4] });

type Step = { k: string; c: string; fx?: Fx[]; s?: Partial<St> };
type Story = { name: string; base: Partial<St>; steps: Step[] };

const STORIES: Record<string, Story> = {
  day: {
    name: "A production day",
    base: { ...outs([0, 0, 0, 0, 0]), ceoYld: 0, ceoNote: "Nothing posted yet for 25 Nov", plat: "Waiting for the first shift", erp: "No entries yet for 25 Nov" },
    steps: [
      { k: "06:00", c: "The production day starts. All five lines are running, but nothing has been posted yet, so every screen is empty." },
      { k: "14:00", c: "Shift A ends. Each supervisor posts what their line produced into Dynamics 365.", fx: [allLines("Shift A"), set({ erp: "Shift A posted: 5 production entries" })] },
      {
        k: "14:15",
        c: "Within 15 minutes the platform collects the entries, checks them, calculates and stores them. The CEO and plant head see the new numbers straight away.",
        fx: [pkt("p-erp-plat", "5 entries"), flow(), par(pkt("p-plat-ceo", "Update"), pkt("p-plat-plant", "Update"))],
        s: { ...outs([18, 18.3, 14, 15.5, 11.4]), plat: "Last update 14:15", ceoNote: "Shift A included" },
      },
      {
        k: "22:15",
        c: "Shift B is posted and picked up the same way. The dashboards are never more than 15 minutes behind the ERP.",
        fx: [allLines("Shift B"), set({ erp: "Shift B posted: 5 production entries" }), pkt("p-erp-plat", "5 entries"), flow(), par(pkt("p-plat-ceo", "Update"), pkt("p-plat-plant", "Update"))],
        s: { ...outs([36, 36.7, 28, 31, 22.6]), plat: "Last update 22:15", ceoNote: "Shifts A and B included" },
      },
      {
        k: "06:15",
        c: "Shift C is posted. The day is complete: 231.5 MT across the five lines, 89% of capacity.",
        fx: [allLines("Shift C"), set({ erp: "Shift C posted: day complete" }), pkt("p-erp-plat", "5 entries"), flow(), par(pkt("p-plat-ceo", "Update"), pkt("p-plat-plant", "Update"))],
        s: { ...outs(LN), plat: "Last update 06:15", ceoNote: "All three shifts included" },
      },
      {
        k: "06:20",
        c: "The platform works out yield for each line. Line 3 is the lowest at 93.3%, so the plant head is told.",
        fx: [flow(["calc"]), pkt("p-plat-plant", "Line 3 yield 93.3%", "warn")],
        s: { ceoYld: 95.4, plantNote: "Line 3 has the lowest yield today: 93.3%", plantA: "warn" },
      },
      { k: "06:30", c: "Day close. The figures are stored as the daily MIS for 25 Nov, exactly as they stand, so history never shifts later.", fx: [flow(["store"])], s: { plat: "Daily MIS for 25 Nov stored" } },
      {
        k: "08:00",
        c: "The daily MIS email goes to management. Every number in it leads back to the entries you just watched arrive.",
        fx: [pkt("p-plat-ceo", "Daily MIS email", "ok")],
        s: { ceoNote: "08:00 daily MIS received by email", ceoA: "ok" },
      },
    ],
  },
  bd: {
    name: "A machine breakdown",
    base: {},
    steps: [
      { k: "10:00", c: "A normal morning. All five lines are running and the maintenance phone is quiet." },
      {
        k: "10:02",
        c: "Line 5's extruder stops. Its machine signal reaches the platform in seconds, and maintenance and the plant head are alerted at once. The downtime clock starts.",
        fx: [set({ l5: "fault" }), pkt("p-l5-plat", "Fault signal", "bad"), flow(["check"]), par(pkt("p-plat-maint", "Breakdown alert", "bad"), pkt("p-plat-plant", "Line 5 down", "bad"))],
        s: { maintOpen: 1, maintClock: "0m", maintNote: "Line 5 extruder stopped. Mechanical and electrical called.", maintA: "bad", plantNote: "Line 5 down since 10:02", plantA: "bad" },
      },
      { k: "10:10", c: "The mechanical technician arrives after 8 minutes and marks it on the phone. Electrical has not arrived yet.", fx: [pkt("p-plat-maint", "Mechanical arrived", "ok", true)], s: { maintClock: "8m", maintNote: "Mechanical arrived in 8 min. Waiting for electrical." } },
      {
        k: "10:17",
        c: "Electrical has not arrived within the 15-minute limit, so the platform escalates it to the head of department automatically.",
        fx: [pkt("p-plat-plant", "Escalation", "bad")],
        s: { maintClock: "15m", plantNote: "Electrical has not arrived in 15 min: escalated" },
      },
      { k: "10:20", c: "Electrical arrives at 18 minutes and is marked late. Both teams start the repair.", fx: [pkt("p-plat-maint", "Electrical arrived", "warn", true)], s: { l5: "repair", maintClock: "18m", maintNote: "Electrical arrived at 18 min (late). Repair in progress." } },
      {
        k: "11:50",
        c: "Maintenance says the repair is done. The clock keeps running: production must first confirm the machine really works.",
        fx: [pkt("p-plat-maint", "Repair done", "", true), pkt("p-plat-plant", "Please check Line 5")],
        s: { l5: "test", maintClock: "1h 48m", maintNote: "Repair finished. Waiting for production to check." },
      },
      {
        k: "11:58",
        c: "Production tests Line 5 and rejects it: the output is not right. The job goes back to maintenance and the clock is still running.",
        fx: [pkt("p-plat-plant", "Rejected", "bad", true), pkt("p-plat-maint", "Back to repair", "bad")],
        s: { l5: "repair", maintClock: "1h 56m", maintNote: "Production rejected the repair. Back to maintenance." },
      },
      {
        k: "12:30",
        c: "After a second fix, production approves. Line 5 runs again and the breakdown closes with 2 h 28 min of downtime.",
        fx: [pkt("p-plat-plant", "Approved", "ok", true), set({ l5: "run" }), pkt("p-plat-maint", "Closed", "ok")],
        s: { maintOpen: 0, maintClock: "2h 28m", maintNote: "Closed. 2 h 28 min downtime recorded against Line 5.", maintA: "", plantNote: "All lines running again", plantA: "" },
      },
      { k: "12:31", c: "The downtime is added to the month's maintenance figures and the CEO's MIS. Nobody had to type a report.", fx: [pkt("p-plat-ceo", "Downtime 2h 28m")], s: { ceoNote: "Line 5: 2 h 28 min downtime added to the month" } },
    ],
  },
  sale: {
    name: "An order to a truck",
    base: { wh: 1060, ceoDisp: 11910000, salesOwed: 1460, salesNote: "Customer A: 1,460 MT still owed on the contract" },
    steps: [
      { k: "09:00", c: "Customer A asks for 60 MT of Grade 1 this week. They have a yearly contract.", fx: [["pulse", "sales"]], s: { salesNote: "Customer A asks for 60 MT this week" } },
      {
        k: "09:01",
        c: "Sales asks the platform whether 60 MT can be promised. It is part of Customer A's contract, already counted as committed, so the answer is yes and free stock does not change.",
        fx: [pkt("p-plat-sales", "Can I promise 60 MT?", "", true), flow(["check", "calc"]), pkt("p-plat-sales", "Yes, on contract", "ok")],
        s: { salesNote: "Yes: covered by contract SC-26-0147. Free stock stays 250 MT.", salesA: "ok" },
      },
      { k: "09:30", c: "Sales releases order SO-11-2204 for 60 MT in Dynamics 365.", fx: [["pulse", "erp"]], s: { erp: "Sales order SO-11-2204: 60 MT for Customer A", salesA: "" } },
      {
        k: "11:40",
        c: "Three trucks are loaded at the warehouse and leave. The dispatches are posted in Dynamics 365 and stock goes down by 60 MT.",
        fx: [par(["truck", "out", "60 MT"], seq(["wait", 900], pkt("p-wh-erp", "Dispatch 60 MT")))],
        s: { wh: 1000, erp: "Dispatches DSP-2511-01 to 03 posted" },
      },
      {
        k: "11:45",
        c: "The platform picks up the dispatches and matches them to the contract: Customer A now has 1,400 MT left to lift.",
        fx: [pkt("p-erp-plat", "Dispatch"), flow(), par(pkt("p-plat-sales", "Contract updated"), pkt("p-plat-ceo", "Stock updated"))],
        s: { salesOwed: 1400, salesNote: "Customer A: 1,400 MT still owed on the contract", plat: "Last update 11:45" },
      },
      {
        k: "12:10",
        c: "The invoices are raised. Their value, ₹57.6 lakh, is added to the day's dispatch value on the CEO's screen.",
        fx: [set({ erp: "Invoices INV-25-11-0481 to 0483 raised" }), pkt("p-erp-plat", "Invoices"), flow(["collect", "calc"]), pkt("p-plat-ceo", "+ ₹57.6 lakh")],
        s: { ceoDisp: 17670000, ceoNote: "Dispatch value updated 12:10" },
      },
      {
        k: "Result",
        c: "Free stock for other customers never moved from 250 MT. Shipping on a contract changes nothing for new sales; only a new sale does.",
        fx: [["pulse", "sales"]],
        s: { salesA: "ok", salesNote: "Free to sell is still 250 MT: this 60 MT was already promised" },
      },
    ],
  },
  rm: {
    name: "Raw material running low",
    base: {},
    steps: [
      { k: "Day 22", c: "Chips stock is 598.5 MT. The lines use about 66.5 MT a day, so there are 9 days of cover, above the 7-day warning level." },
      { k: "Day 23", c: "A day of production uses 66.5 MT. The usage is posted in Dynamics 365 and the platform recalculates: 8 days of cover.", fx: [pkt("p-rm-erp", "Used 66.5 MT"), pkt("p-erp-plat"), flow(["collect", "calc"])], s: { rm: 532 } },
      { k: "Day 24", c: "465.5 MT, exactly 7 days. The silo turns amber: no alert yet, but it is at the line.", fx: [pkt("p-rm-erp", "Used 66.5 MT"), pkt("p-erp-plat"), flow(["collect", "calc"])], s: { rm: 465.5 } },
      {
        k: "Day 25",
        c: "399 MT, 6 days. Cover has dropped below the warning level, so the plant head is alerted and it goes on the CEO's needs-attention list.",
        fx: [pkt("p-rm-erp", "Used 66.5 MT"), pkt("p-erp-plat"), flow(["collect", "calc"]), par(pkt("p-plat-plant", "Low stock alert", "bad"), pkt("p-plat-ceo", "Needs attention", "warn"))],
        s: { rm: 399, plantNote: "Chips down to 6 days of cover", plantA: "bad", ceoNote: "Needs attention: chips at 6 days of cover", ceoA: "warn" },
      },
      {
        k: "Delivery",
        c: "A 200 MT chips delivery arrives and is received in Dynamics 365. Cover goes back to 9 days and the alerts clear by themselves.",
        fx: [["truck", "in", "Chips 200 MT"], set({ rm: 599, erp: "Goods received: 200 MT chips" }), pkt("p-rm-erp", "Received 200 MT", "ok"), pkt("p-erp-plat"), flow(["collect", "calc"]), par(pkt("p-plat-plant", "Alert cleared", "ok"), pkt("p-plat-ceo", "Cleared", "ok"))],
        s: { plantNote: "Chips back to 9 days. Alert cleared.", plantA: "", ceoNote: "Nothing needs attention", ceoA: "" },
      },
    ],
  },
  bad: {
    name: "A wrong entry is stopped",
    base: {},
    steps: [
      { k: "10:30", c: "A supervisor posts 2.5 MT from Line 2, but types a product code that does not exist: PCX-999.", fx: [pkt("p-l2-erp", "PCX-999", "bad")], s: { erp: "New entry: 2.5 MT, product PCX-999" } },
      {
        k: "10:45",
        c: "The platform collects it and checks it. The product code is unknown, so the record is stopped at Check.",
        fx: [pkt("p-erp-plat", "PCX-999", "bad"), flow(["collect"]), set({ stage: "fail" })],
        s: { review: 1, plat: "Record stopped at Check: unknown product" },
      },
      { k: "10:46", c: "Nothing half-loaded reaches a dashboard: every number stays as it was. The record waits in the administrator's review list.", fx: [["pulse", "ceo"], ["pulse", "plant"]], s: { ceoNote: "Numbers unchanged: the bad record was held back" } },
      {
        k: "11:05",
        c: "The entry is corrected in Dynamics 365. On the next collection it passes every check and Line 2 goes up by 2.5 MT.",
        fx: [set({ erp: "Entry corrected to product PC-G1", stage: "" }), pkt("p-erp-plat", "2.5 MT", "ok"), flow(), par(pkt("p-plat-ceo", "Update"), pkt("p-plat-plant", "Update"))],
        s: { review: 0, o2: 57.5, plat: "Last update 11:05", ceoNote: "Corrected record included" },
      },
    ],
  },
};
type StoryId = keyof typeof STORIES;
const STORY_IDS = Object.keys(STORIES) as StoryId[];

const INFO: Record<Node, [string, string]> = {
  rm: ["Chips raw material", "Stock of raw material, read from Dynamics 365. The platform divides it by daily use to get days of cover and warns below 7 days."],
  line: ["Production lines", "Five lines make PET chips. Supervisors post output per shift in Dynamics 365. Machine signals (dashed lines) report faults straight to the platform."],
  wh: ["Finished goods warehouse", "Stock ready to sell. Trucks leave from here; each dispatch is posted in Dynamics 365."],
  erp: ["Microsoft Dynamics 365", "The company's ERP, where people post production, sales orders, dispatches and invoices. The platform only reads from it; it never changes it."],
  plat: ["The platform", "Every 15 minutes it collects new records, checks them, calculates the figures and stores them. Bad records are stopped at Check and never reach a dashboard."],
  ceo: ["Executive MIS", "The CEO's one-page view: production, yield, dispatch value and what needs attention. Emailed every morning at 08:00."],
  sales: ["Sales team", "Free-to-sell stock and contract positions, so nobody promises stock that is already committed."],
  plant: ["Plant head", "Lines running, utilisation and every alert or escalation for the plant."],
  maint: ["Maintenance team phone", "Breakdown alerts arrive here. Technicians mark when they arrive and finish; the downtime clock runs until production confirms the machine works."],
  cust: ["Customers", "Trucks deliver the order. The dispatch and invoice in Dynamics 365 update stock, contracts and dispatch value."],
};

function setsIn(fx: Fx[] | undefined, out: Partial<St>[] = []) {
  for (const f of fx ?? []) {
    if (f[0] === "set") out.push(f[1]);
    else if (f[0] === "par" || f[0] === "seq") setsIn(f[1], out);
  }
  return out;
}
function stateAt(id: StoryId, i: number): St {
  const sc = STORIES[id];
  const st: St = { ...BASE, ...sc.base };
  for (let k = 0; k <= i; k++) {
    setsIn(sc.steps[k].fx).forEach((o) => Object.assign(st, o));
    Object.assign(st, sc.steps[k].s ?? {});
  }
  return st;
}

/* ------------------------------------------------------------- formatting */

const nf = (v: number, d = 1) => v.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
const Q = (v: number, d = 1) => `${nf(v, d)} MT`;
const sumOf = (st: St) => st.o1 + st.o2 + st.o3 + st.o4 + st.o5;
const daysOf = (st: St) => st.rm / RM_USE;
const rmTone = (d: number): Tone => (d < 6.99 ? "bad" : d <= 7.01 ? "warn" : "");

/** A number that glides from what is on screen to its new value. */
function Num({ v, fmt, animate }: { v: number; fmt: (v: number) => string; animate: boolean }) {
  const ref = useRef<SVGTSpanElement>(null);
  const shown = useRef(v);
  const [first] = useState(() => fmt(v));
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = shown.current;
    if (!animate || from === v) {
      shown.current = v;
      el.textContent = fmt(v);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 800);
      const x = from + (v - from) * (1 - Math.pow(1 - p, 3));
      shown.current = x;
      el.textContent = fmt(x);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [v, fmt, animate]);
  return <tspan ref={ref}>{first}</tspan>;
}

/* ------------------------------------------------------------------ map */

const CARDS: [Exclude<Node, "rm" | "line" | "wh" | "erp" | "plat" | "cust">, string, number][] = [
  ["ceo", "Executive MIS (CEO)", 40],
  ["sales", "Sales team", 172],
  ["plant", "Plant head", 304],
  ["maint", "Maintenance team phone", 436],
];
const STAGES: [string, string][] = [
  ["collect", "Collect"],
  ["check", "Check"],
  ["calc", "Calculate"],
  ["store", "Store"],
];

function edges() {
  const e: { id: string; d: string; a: Node; b: Node; sig?: boolean; road?: boolean }[] = [];
  for (let i = 1; i <= 5; i++) {
    const y = LY(i - 1) + 25;
    e.push({ id: `p-l${i}-erp`, d: `M280 ${y} C340 ${y} 340 168 400 168`, a: "line", b: "erp" });
    e.push({ id: `p-l${i}-plat`, d: `M280 ${y} C350 ${y} 330 400 400 400`, a: "line", b: "plat", sig: true });
  }
  e.push({ id: "p-rm-erp", d: "M280 95 C340 95 340 145 400 145", a: "rm", b: "erp" });
  e.push({ id: "p-wh-erp", d: "M280 505 C372 505 356 192 400 192", a: "wh", b: "erp" });
  e.push({ id: "p-erp-plat", d: "M560 214 L560 290", a: "erp", b: "plat" });
  for (const [k, , y] of CARDS) e.push({ id: `p-plat-${k}`, d: `M720 400 C770 400 770 ${y + 57} 820 ${y + 57}`, a: "plat", b: k });
  e.push({ id: "p-road", d: "M160 545 L160 612 L1126 612", a: "wh", b: "cust", road: true });
  return e;
}
const EDGES = edges();

function Box({ x, y, w, h, cls = "" }: { x: number; y: number; w: number; h: number; cls?: string }) {
  return <rect className={"lm-box " + cls} x={x} y={y} width={w} height={h} rx={10} />;
}

function MapSvg({ st, animate, money, picked, onPick, svgRef }: { st: St; animate: boolean; money: boolean; picked: Node | null; onPick: (n: Node) => void; svgRef: (el: SVGSVGElement | null) => void }) {
  const days = daysOf(st);
  const nd = (n: Node) => ({
    "data-n": n,
    className: "lm-nd" + (picked === n ? " lm-picked" : ""),
    role: "button",
    tabIndex: 0,
    "aria-label": INFO[n][0],
    onClick: () => onPick(n),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onPick(n);
      }
    },
  });
  const fmtPct = useCallback((v: number) => `${nf(v, 1)}%`, []);
  const fmtQ = useCallback((v: number) => Q(v), []);
  const fmtQ0 = useCallback((v: number) => Q(v, 0), []);
  const fmtDays = useCallback((v: number) => `${nf(v, 1)} days of cover`, []);
  const fmtYld = useCallback((v: number) => (v ? `${nf(v, 1)}%` : "–"), []);
  const fmtCr = useCallback((v: number) => (money ? `Dispatch value ₹${(v / 1e7).toFixed(2)} Cr` : "Dispatch value hidden for this role"), [money]);
  const fmtInt = useCallback((v: number) => nf(v, 0), []);
  const sum = sumOf(st);
  const running = [st.l1, st.l2, st.l3, st.l4, st.l5].filter((x) => x === "run").length;

  return (
    <svg ref={svgRef} viewBox="0 0 1200 650" className="lm-svg block h-auto w-full min-w-[940px]" role="group" aria-label="Map of the plant, Dynamics 365, the platform and the people who use it">
      <text className="lm-zone" x={40} y={30}>Plant floor</text>
      <text className="lm-zone" x={400} y={30}>Systems</text>
      <text className="lm-zone" x={820} y={30}>Who sees it</text>

      <g>
        {EDGES.map((e) => (
          <path key={e.id} id={e.id} data-a={e.a} data-b={e.b} d={e.d} className={"lm-edge" + (e.sig ? " lm-sig" : "") + (e.road ? " lm-road" : "")} />
        ))}
      </g>

      <g {...nd("rm")} className={"lm-nd " + rmTone(days) + (picked === "rm" ? " lm-picked" : "")}>
        <Box x={40} y={50} w={240} h={84} />
        <text className="lm-t1" x={54} y={72}>Chips raw material</text>
        <text className="lm-vs" x={266} y={72} textAnchor="end">
          <Num v={st.rm} fmt={fmtQ} animate={animate} />
        </text>
        <text className="lm-lb" x={54} y={94}>
          <Num v={days} fmt={fmtDays} animate={animate} />
        </text>
        <rect className="lm-gauge-bg" x={54} y={106} width={212} height={10} rx={5} />
        <rect className="lm-gauge" x={54} y={106} width={Math.max(0, Math.min(212, (days / 12) * 212))} height={10} rx={5} />
        <line className="lm-gauge-mark" x1={54 + (212 * 7) / 12} y1={102} x2={54 + (212 * 7) / 12} y2={120} />
        <text className="lm-lb lm-sm" x={54 + (212 * 7) / 12} y={131} textAnchor="middle">7 days</text>
      </g>

      {[0, 1, 2, 3, 4].map((i) => {
        const y = LY(i);
        const s = st[`l${i + 1}` as "l1"];
        const o = st[`o${i + 1}` as "o1"];
        return (
          <g key={i} {...nd("line")} className={"lm-nd lm-line " + s + (picked === "line" ? " lm-picked" : "")}>
            <Box x={40} y={y} w={240} h={50} />
            <text className="lm-t1" x={54} y={y + 21}>Line {i + 1}</text>
            <text className="lm-vs" x={248} y={y + 21} textAnchor="end">
              <Num v={o} fmt={fmtQ} animate={animate} />
            </text>
            <circle className="lm-dot" cx={266} cy={y + 16} r={5} />
            <line className="lm-belt" x1={54} y1={y + 37} x2={266} y2={y + 37} />
          </g>
        );
      })}

      <g {...nd("wh")}>
        <Box x={40} y={470} w={240} h={75} />
        <text className="lm-t1" x={54} y={494}>Finished goods warehouse</text>
        <text className="lm-v" x={54} y={528}>
          <Num v={st.wh} fmt={fmtQ0} animate={animate} />
        </text>
      </g>

      <g {...nd("erp")}>
        <Box x={400} y={122} w={320} h={92} />
        <text className="lm-t1" x={418} y={146}>Microsoft Dynamics 365 (ERP)</text>
        <foreignObject x={418} y={156} width={290} height={52}>
          <div className="lm-fo lm-b">{st.erp}</div>
        </foreignObject>
      </g>

      <g {...nd("plat")}>
        <Box x={400} y={290} w={320} h={220} cls="lm-platbox" />
        <text className="lm-t1" x={418} y={318}>The platform</text>
        <text className="lm-lb" x={702} y={318} textAnchor="end">every 15 min</text>
        {STAGES.map(([k, t], j) => (
          <g key={k} id={`stg-${k}`} className={"lm-stg" + (st.stage === "fail" && k === "check" ? " lm-fail" : "")}>
            <rect x={418 + j * 73} y={340} width={67} height={34} rx={8} />
            <text x={451.5 + j * 73} y={362} textAnchor="middle">{t}</text>
          </g>
        ))}
        <foreignObject x={418} y={388} width={290} height={44}>
          <div className="lm-fo lm-b">{st.plat}</div>
        </foreignObject>
        <text className={"lm-lb" + (st.review ? " lm-badtext" : "")} x={418} y={452}>Review list: {st.review} waiting</text>
        <text className="lm-lb" x={418} y={490}>Reads the ERP and machines, never changes them</text>
      </g>

      {CARDS.map(([k, t, y]) => {
        const L = { ceo: ["Net production", "Yield"], sales: ["Free to sell", "Customer A still owed"], plant: ["Lines running", "Utilisation"], maint: ["Open breakdowns", "Downtime clock"] }[k];
        const a = st[`${k}A` as "ceoA"];
        return (
          <g key={k} {...nd(k)} className={"lm-nd lm-card " + a + (picked === k ? " lm-picked" : "")}>
            <Box x={820} y={y} w={360} h={118} />
            <text className="lm-t1" x={836} y={y + 23}>{t}</text>
            {k === "ceo" ? (
              <text className="lm-lb" x={1164} y={y + 23} textAnchor="end">
                <Num v={st.ceoDisp} fmt={fmtCr} animate={animate} />
              </text>
            ) : null}
            <text className="lm-lb" x={836} y={y + 44}>{L[0]}</text>
            <text className="lm-lb" x={1010} y={y + 44}>{L[1]}</text>
            <text className="lm-v" x={836} y={y + 70}>
              {k === "ceo" ? <Num v={sum} fmt={fmtQ} animate={animate} /> : k === "sales" ? <Num v={st.salesFree} fmt={fmtQ0} animate={animate} /> : k === "plant" ? `${running} of 5` : <Num v={st.maintOpen} fmt={fmtInt} animate={animate} />}
            </text>
            <text className="lm-v" x={1010} y={y + 70}>
              {k === "ceo" ? <Num v={st.ceoYld} fmt={fmtYld} animate={animate} /> : k === "sales" ? <Num v={st.salesOwed} fmt={fmtQ0} animate={animate} /> : k === "plant" ? <Num v={(sum / CAPDAY) * 100} fmt={fmtPct} animate={animate} /> : st.maintClock}
            </text>
            <foreignObject x={836} y={y + 78} width={330} height={36}>
              <div className="lm-fo">{st[`${k}Note` as "ceoNote"]}</div>
            </foreignObject>
          </g>
        );
      })}

      <g {...nd("cust")}>
        <circle className="lm-box" cx={1150} cy={604} r={24} />
        <circle className="lm-person" cx={1150} cy={597} r={7} />
        <path className="lm-person" d="M1137 619 a13 11 0 0 1 26 0 Z" />
        <text className="lm-lb" x={1150} y={644} textAnchor="middle">Customers</text>
      </g>
      <g id="lm-pkts" />
    </svg>
  );
}

const CSS = `
.lm-svg text{fill:#eaf6e4;font-family:var(--font-heading)}
.lm-svg .lm-zone{font-size:14px;font-weight:600;fill:#9dc4b4}
.lm-svg .lm-t1{font-size:14px;font-weight:700}
.lm-svg .lm-lb{font-size:12px;fill:#9dc4b4}.lm-svg .lm-lb.lm-sm{font-size:10.5px}
.lm-svg .lm-badtext{fill:#ff9a9a}
.lm-svg .lm-v{font-size:23px;font-weight:700;fill:#a6e37f}
.lm-svg .lm-vs{font-size:14px;font-weight:700}
.lm-svg .lm-box{fill:#0e2f27;stroke:#2f8a6b;stroke-opacity:.6;stroke-width:1.3;transition:fill .5s,stroke .5s}
.lm-svg .lm-platbox{fill:#123d31;stroke:#a6e37f;stroke-opacity:1;stroke-width:2}
.lm-svg .lm-nd{cursor:pointer;outline:none}
.lm-svg .lm-nd:hover .lm-box,.lm-svg .lm-nd.lm-picked .lm-box,.lm-svg .lm-nd:focus-visible .lm-box{stroke:#a6e37f;stroke-opacity:1;stroke-width:2.2}
.lm-svg .lm-nd[data-pulse] .lm-box{animation:lmpulse 1.1s ease}
@keyframes lmpulse{0%{stroke-width:1.3}30%{stroke-width:6;stroke:#a6e37f;stroke-opacity:1}100%{stroke-width:1.3}}
.lm-svg .lm-edge{fill:none;stroke:#24584a;stroke-width:2;transition:stroke .35s,stroke-width .35s}
.lm-svg .lm-edge.lm-sig{stroke-dasharray:3 5}
.lm-svg .lm-edge.lm-road{stroke:#1d4a3d;stroke-width:10;stroke-linecap:round;stroke-linejoin:round}
.lm-svg .lm-edge[data-hot]{stroke:#a6e37f;stroke-width:3.5}
.lm-svg .lm-edge.lm-road[data-hot]{stroke:#1d4a3d;stroke-width:10}
.lm-fo{font-size:12.5px;line-height:1.35;color:#9dc4b4;font-family:var(--font-body)}.lm-fo.lm-b{color:#eaf6e4;font-size:13px}
.lm-svg .lm-dot{fill:#0aac23}
.lm-svg .lm-person{fill:#a6e37f}
.lm-svg .lm-belt{stroke:#a6e37f;stroke-width:3;stroke-dasharray:3 7;opacity:.55}
.lm-run .lm-svg .lm-line.run .lm-belt{animation:lmbelt .7s linear infinite}
@keyframes lmbelt{to{stroke-dashoffset:-10}}
.lm-svg .lm-line.fault .lm-box{stroke:#e04848;stroke-opacity:1;fill:#3a1618}.lm-svg .lm-line.fault .lm-dot{fill:#e04848;animation:lmblink .8s infinite}.lm-svg .lm-line.fault .lm-belt{stroke:#e04848;opacity:.3}
.lm-svg .lm-line.repair .lm-box,.lm-svg .lm-line.test .lm-box{stroke:#fbb315;stroke-opacity:1;fill:#33290f}.lm-svg .lm-line.repair .lm-dot,.lm-svg .lm-line.test .lm-dot{fill:#fbb315}.lm-svg .lm-line.repair .lm-belt,.lm-svg .lm-line.test .lm-belt{stroke:#fbb315;opacity:.35}
.lm-run .lm-svg .lm-line.test .lm-belt{animation:lmbelt 2s linear infinite}
@keyframes lmblink{50%{opacity:.2}}
.lm-svg .lm-card.bad .lm-box{stroke:#e04848;stroke-opacity:1;fill:#3a1618}.lm-svg .lm-card.warn .lm-box{stroke:#fbb315;stroke-opacity:1;fill:#33290f}.lm-svg .lm-card.ok .lm-box{stroke:#a6e37f;stroke-opacity:1;fill:#18523f}
.lm-svg .lm-gauge-bg{fill:#0a2620}.lm-svg .lm-gauge{fill:#a6e37f;transition:fill .5s,width .8s cubic-bezier(.16,1,.3,1)}.lm-svg .lm-gauge-mark{stroke:#eaf6e4;stroke-width:1.5;opacity:.6}
.lm-svg .warn .lm-gauge{fill:#fbb315}.lm-svg .bad .lm-gauge{fill:#e04848}
.lm-svg .lm-nd.bad .lm-box{stroke:#e04848;stroke-opacity:1;fill:#3a1618}.lm-svg .lm-nd.warn:not(.lm-card) .lm-box{stroke:#fbb315;stroke-opacity:1;fill:#33290f}
.lm-svg .lm-stg rect{fill:#0e2f27;stroke:#2f8a6b;transition:fill .25s,stroke .25s}
.lm-svg .lm-stg text{font-size:12px;font-weight:700;fill:#9dc4b4;transition:fill .25s}
.lm-svg .lm-stg[data-on] rect{fill:#a6e37f;stroke:#a6e37f}.lm-svg .lm-stg[data-on] text{fill:#0b2a22}
.lm-svg .lm-stg.lm-fail rect{fill:#e04848;stroke:#e04848}.lm-svg .lm-stg.lm-fail text{fill:#fff}
.lm-svg .lm-pk circle{fill:#a6e37f}.lm-svg .lm-pk .lm-halo{opacity:.25}
.lm-svg .lm-pk.bad circle{fill:#e04848}.lm-svg .lm-pk.ok circle{fill:#5fd38a}.lm-svg .lm-pk.warn circle{fill:#fbb315}
.lm-svg .lm-pk text{font-size:12.5px;font-weight:700;fill:#eaf6e4;paint-order:stroke;stroke:#071c17;stroke-width:5px;stroke-linejoin:round}
.lm-svg .lm-truck rect{fill:#dfeee6}.lm-svg .lm-truck .lm-cab{fill:#a6e37f}.lm-svg .lm-truck .lm-wh{fill:#071c17}
`;

/* ----------------------------------------------------------------- player */

const NS = "http://www.w3.org/2000/svg";

type UI = {
  setI: (i: number) => void;
  setStarted: (b: boolean) => void;
  setPlaying: (b: boolean) => void;
  setSt: (s: St) => void;
  setTween: (b: boolean) => void;
  setId: (id: StoryId) => void;
};

/** Plays the stories. Lives outside React; React only shows the state it hands over. */
class Engine {
  run = 0;
  playing = false;
  speed = 2.2;
  /** set when the viewer presses Pause or steps by hand; cleared by Play or a new story */
  userPaused = false;
  id: StoryId = "day";
  i = 0;
  started = false;
  cur: St = stateAt("day", -1);
  reduce = false;
  svg: SVGSVGElement | null = null;
  ui: UI | null = null;

  wait = (ms: number) => new Promise<void>((r) => setTimeout(r, this.reduce ? 0 : ms / this.speed));

  show(s: St, tween: boolean) {
    this.cur = s;
    this.ui?.setTween(tween);
    this.ui?.setSt(s);
  }
  setPlaying(b: boolean) {
    this.playing = b;
    this.ui?.setPlaying(b);
  }

  pulse = (n: string) => {
    this.svg?.querySelectorAll(`[data-n="${n}"]`).forEach((g) => {
      g.removeAttribute("data-pulse");
      void (g as SVGGElement).getBBox();
      g.setAttribute("data-pulse", "");
      setTimeout(() => g.removeAttribute("data-pulse"), 1100);
    });
  };

  move = (pathId: string, label: string, tone: Tone, rev: boolean, truck: boolean, dur: number) =>
    new Promise<void>((res) => {
      const path = this.svg?.querySelector<SVGPathElement>("#" + pathId);
      const layer = this.svg?.querySelector("#lm-pkts");
      if (!path || !layer || this.reduce) {
        if (path) this.pulse((rev ? path.dataset.a : path.dataset.b) ?? "");
        return res();
      }
      const run = this.run;
      const L = path.getTotalLength();
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "lm-pk " + tone + (truck ? " lm-truck" : ""));
      g.innerHTML =
        (truck
          ? `<rect x="-24" y="-13" width="30" height="20" rx="3"/><rect class="lm-cab" x="7" y="-7" width="13" height="14" rx="3"/><circle class="lm-wh" cx="-14" cy="9" r="4.5"/><circle class="lm-wh" cx="12" cy="9" r="4.5"/>`
          : `<circle class="lm-halo" r="14"/><circle r="7"/>`) + (label ? `<text y="${truck ? -20 : -15}" text-anchor="middle"></text>` : "");
      const t = g.querySelector("text");
      if (t) t.textContent = label;
      layer.appendChild(g);
      path.setAttribute("data-hot", "");
      const d = dur / this.speed;
      const t0 = performance.now();
      const end = () => {
        g.remove();
        path.removeAttribute("data-hot");
      };
      const tick = (now: number) => {
        if (run !== this.run) {
          end();
          return res();
        }
        const p = Math.min(1, (now - t0) / d);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const pt = path.getPointAtLength((rev ? 1 - e : e) * L);
        g.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
        if (p < 1) requestAnimationFrame(tick);
        else {
          end();
          this.pulse((rev ? path.dataset.a : path.dataset.b) ?? "");
          res();
        }
      };
      requestAnimationFrame(tick);
    });

  fx = async (f: Fx, run: number): Promise<void> => {
    if (run !== this.run) return;
    switch (f[0]) {
      case "pkt":
        return this.move(f[1], f[2], f[3], f[4], false, 1500);
      case "truck":
        return this.move("p-road", f[2], "", f[1] === "in", true, 3200);
      case "flow":
        for (const s of f[1]) {
          if (run !== this.run) return;
          const g = this.svg?.querySelector("#stg-" + s);
          g?.setAttribute("data-on", "");
          await this.wait(420);
          g?.removeAttribute("data-on");
        }
        return;
      case "set":
        this.show({ ...this.cur, ...f[1] }, true);
        return this.wait(450);
      case "pulse":
        this.pulse(f[1]);
        return this.wait(700);
      case "wait":
        return this.wait(f[1]);
      case "par":
        await Promise.all(f[1].map((x) => this.fx(x, run)));
        return;
      case "seq":
        for (const x of f[1]) await this.fx(x, run);
        return;
    }
  };

  go = async (j: number, animate: boolean): Promise<void> => {
    const step = STORIES[this.id].steps[j];
    const run = ++this.run;
    this.i = j;
    this.ui?.setI(j);
    if (animate && step.fx) {
      this.show(stateAt(this.id, j - 1), false);
      for (const f of step.fx) {
        await this.fx(f, run);
        if (run !== this.run) return;
      }
    }
    this.show(stateAt(this.id, j), animate);
    if (this.playing && run === this.run) {
      await this.wait(Math.max(2600, step.c.length * 38));
      if (!this.playing || run !== this.run) return;
      this.advance();
    }
  };

  advance = () => {
    if (!this.started) {
      this.started = true;
      this.ui?.setStarted(true);
      void this.go(0, true);
      return;
    }
    if (this.i < STORIES[this.id].steps.length - 1) {
      void this.go(this.i + 1, true);
      return;
    }
    this.setPlaying(false);
  };

  reset = () => {
    this.setPlaying(false);
    this.run++;
    this.started = false;
    this.i = 0;
    this.ui?.setStarted(false);
    this.ui?.setI(0);
    this.show(stateAt(this.id, -1), false);
  };

  /** stop anything in flight and settle on the current step */
  halt = () => {
    this.setPlaying(false);
    this.run++;
    this.show(stateAt(this.id, this.started ? this.i : -1), false);
  };

  play = () => {
    if (this.playing) {
      this.userPaused = true;
      return this.setPlaying(false);
    }
    this.userPaused = false;
    if (this.started && this.i >= STORIES[this.id].steps.length - 1) this.reset();
    this.setPlaying(true);
    this.advance();
  };
  step = (d: number) => {
    this.userPaused = true;
    this.setPlaying(false);
    if (d > 0) return this.advance();
    if (this.started && this.i > 0) void this.go(this.i - 1, false);
    else this.reset();
  };
  jump = (j: number) => {
    this.userPaused = true;
    this.setPlaying(false);
    this.started = true;
    this.ui?.setStarted(true);
    void this.go(j, false);
  };
  pick = (k: StoryId) => {
    this.id = k;
    this.ui?.setId(k);
    this.reset();
    this.userPaused = false;
    this.autoStart();
  };
  /** plays on its own whenever the map is in view, unless the viewer took over */
  autoStart = () => {
    if (this.reduce || this.userPaused || this.playing) return;
    if (this.started && this.i >= STORIES[this.id].steps.length - 1) return;
    this.setPlaying(true);
    this.advance();
  };
}

export function LiveMap() {
  const reduce = useReducedMotion() ?? false;
  const { role } = useDemo();
  const money = canSeePricing(role);
  const [id, setId] = useState<StoryId>("day");
  const [i, setI] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [st, setSt] = useState<St>(() => stateAt("day", -1));
  const [tween, setTween] = useState(false);
  const [picked, setPicked] = useState<Node | null>(null);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLElement>(null);
  const eng = useRef<Engine | null>(null);

  useEffect(() => {
    const e = (eng.current ??= new Engine());
    e.ui = { setI, setStarted, setPlaying, setSt, setTween, setId };
    e.reduce = reduce;
    return () => {
      e.run++;
      e.ui = null;
    };
  }, [reduce]);

  // play the first story once, the first time the map is in view; stop when it leaves
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([x]) => {
        setInView(x.isIntersecting);
        const e = eng.current;
        if (!e) return;
        if (x.isIntersecting) e.autoStart();
        else if (e.playing) e.halt();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const E = () => eng.current;
  const setSvg = useCallback((el: SVGSVGElement | null) => {
    eng.current ??= new Engine();
    eng.current.svg = el;
  }, []);

  const story = STORIES[id];
  const n = story.steps.length;
  const cur = story.steps[i];

  return (
    <section ref={root} data-field="floor" className="section-pad bg-[var(--bg)]" aria-label="Watch the business run on one map" data-covers="1:1 1:2 2:1">
      <style>{CSS}</style>
      <div className="wrap">
        <h2 className="t-h2 max-w-[22ch] text-[var(--fg)]">Watch the whole business run on one map</h2>
        <p className="mt-5 max-w-[62ch] t-lede text-[var(--fg-2)]">
          Pick a story and it plays by itself. Dots carry data from the plant floor into Dynamics 365, through the platform and onto each person&apos;s screen. Every number changes as it would in
          the real system.
        </p>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Stories">
          {STORY_IDS.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={k === id}
              onClick={() => E()?.pick(k)}
              className={
                "min-h-11 rounded-full px-4 t-small font-semibold transition-colors " +
                (k === id ? "bg-[var(--color-mint)] text-[#0b2a22]" : "text-[var(--fg-2)] ring-1 ring-[#2f8a6b]/70 hover:text-[var(--fg)] hover:ring-[var(--color-mint)]")
              }
            >
              {STORIES[k].name}
            </button>
          ))}
        </div>

        {/* control bar */}
        <div className="mt-5 grid gap-4 rounded-[20px] bg-[#0a2620] p-4 ring-1 ring-[#1d4a3d] sm:p-5 lg:grid-cols-[9rem_minmax(0,1fr)_auto] lg:items-center">
          <p className="font-[family-name:var(--font-heading)] text-[clamp(1.6rem,2vw,2.1rem)] leading-none font-bold text-[var(--color-mint)] t-num" aria-live="off">
            {started ? cur.k : "Ready"}
          </p>
          <p className="min-h-[3.2em] text-[var(--fg)]" aria-live="polite">
            <span className="block t-micro text-[var(--fg-3)]">{started ? `Step ${i + 1} of ${n}` : `${story.name}: ${n} steps`}</span>
            {started ? cur.c : "It starts by itself. Press Pause or Next step to go at your own pace."}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => E()?.play()} className="inline-flex min-h-11 items-center gap-2 rounded-[12px] bg-[var(--color-mint)] px-4 font-semibold text-[#0b2a22]">
              <Icon name={playing ? "pause" : started && i === n - 1 ? "refresh" : "play"} size={16} />
              {playing ? "Pause" : started && i === n - 1 ? "Play again" : "Play"}
            </button>
            <button type="button" onClick={() => E()?.step(-1)} className="min-h-11 rounded-[12px] px-3 font-semibold text-[var(--fg)] ring-1 ring-[#2f8a6b]/70 hover:ring-[var(--color-mint)]">
              Back
            </button>
            <button type="button" onClick={() => E()?.step(1)} className="min-h-11 rounded-[12px] px-3 font-semibold text-[var(--fg)] ring-1 ring-[#2f8a6b]/70 hover:ring-[var(--color-mint)]">
              Next step
            </button>
            <button type="button" onClick={() => E()?.reset()} className="min-h-11 rounded-[12px] px-3 font-semibold text-[var(--fg)] ring-1 ring-[#2f8a6b]/70 hover:ring-[var(--color-mint)]">
              Restart
            </button>
          </div>
          <div className="flex gap-1.5 lg:col-span-3" role="group" aria-label="Jump to a step">
            {story.steps.map((x, j) => (
              <button
                key={x.k + j}
                type="button"
                onClick={() => E()?.jump(j)}
                aria-label={`Step ${j + 1}: ${x.k}`}
                aria-current={started && j === i ? "step" : undefined}
                className={"h-2.5 flex-1 rounded-full transition-colors " + (!started ? "bg-[#1d4a3d]" : j < i ? "bg-[#2f8a6b]" : j === i ? "bg-[var(--color-mint)]" : "bg-[#1d4a3d] hover:bg-[#2f8a6b]")}
              />
            ))}
          </div>
        </div>

        {/* the map */}
        <div className={"mt-4 overflow-x-auto rounded-[20px] bg-[#071c17] p-2 ring-1 ring-[#1d4a3d] sm:p-4" + (inView && !reduce ? " lm-run" : "")} data-lenis-prevent-horizontal>
          <MapSvg st={st} animate={tween && !reduce} money={money} picked={picked} onPick={(k) => setPicked((p) => (p === k ? null : k))} svgRef={setSvg} />
        </div>
        <p className="mt-2 t-micro text-[var(--fg-3)] md:hidden">Swipe the map sideways to see every part.</p>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
          <div className="rounded-[16px] bg-[#0a2620] p-4 ring-1 ring-[#1d4a3d]" aria-live="polite">
            {picked ? (
              <>
                <p className="font-semibold text-[var(--fg)]">{INFO[picked][0]}</p>
                <p className="mt-1 text-[var(--fg-2)]">{INFO[picked][1]}</p>
              </>
            ) : (
              <p className="text-[var(--fg-2)]">Pick any box on the map to see what it is. Dots are data moving; dashed lines are signals straight from the machines.</p>
            )}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 t-small text-[var(--fg-2)]">
            {[
              ["#a6e37f", "Data moving"],
              ["#5fd38a", "Confirmation"],
              ["#fbb315", "Warning"],
              ["#e04848", "Fault or alert"],
            ].map(([c, t]) => (
              <li key={t} className="flex items-center gap-2">
                <span className="size-3 rounded-full" style={{ background: c }} aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
