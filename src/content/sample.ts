/**
 * The one sample day every page tells its story with.
 * Figures are taken from docs/flows/flow_basic.md, section 3. Keep them in step:
 * if a number changes there, change it here, and nowhere else.
 *
 * The sample production day is the 25th of a 30-day month. The page is "read"
 * the next morning, when the Line 5 breakdown story (F12) also happens.
 */
import { seeded } from "@/lib/motion";

export const DAY = {
  production: "Wed 25 Nov 2026",
  productionShort: "25 Nov",
  today: "Thu 26 Nov 2026",
  dataAsOf: "10:45",
  dayOfMonth: 25,
  daysInMonth: 30,
  daysLeft: 5,
  month: "November",
  nextMonth: "December",
  monthAfter: "January",
} as const;

/* ---------------------------------------------------------------- production */

export type LineDay = {
  id: number;
  name: string;
  capacity: number;
  g1: number;
  g2: number;
  net: number;
  reprocess: number;
  loss: number;
  input: number;
  util: number;
  yield: number;
};

export const LINES: LineDay[] = [
  { id: 1, name: "Line 1", capacity: 60, g1: 50.0, g2: 4.0, net: 54.0, reprocess: 1.5, loss: 1.0, input: 56.5, util: 90.0, yield: 95.6 },
  { id: 2, name: "Line 2", capacity: 60, g1: 52.0, g2: 3.0, net: 55.0, reprocess: 1.2, loss: 0.8, input: 57.0, util: 91.7, yield: 96.5 },
  { id: 3, name: "Line 3", capacity: 50, g1: 38.0, g2: 4.0, net: 42.0, reprocess: 1.8, loss: 1.2, input: 45.0, util: 84.0, yield: 93.3 },
  { id: 4, name: "Line 4", capacity: 50, g1: 44.0, g2: 2.5, net: 46.5, reprocess: 1.0, loss: 0.7, input: 48.2, util: 93.0, yield: 96.5 },
  { id: 5, name: "Line 5", capacity: 40, g1: 31.0, g2: 3.0, net: 34.0, reprocess: 1.2, loss: 0.8, input: 36.0, util: 85.0, yield: 94.4 },
];

export const PLANT = {
  capacity: 260,
  g1: 215.0,
  g2: 16.5,
  net: 231.5,
  reprocess: 6.7,
  loss: 4.5,
  input: 242.7,
  util: 89.0,
  yield: 95.4,
  lossPct: 1.9,
  mtd: 5700,
  monthPlan: 6900,
} as const;

/** shares of Grade 1 + Grade 2 + reprocess */
export const GRADE_MIX = { g1: 90.3, g2: 6.9, reprocess: 2.8 } as const;

export const CONSUMED = { flakes: 170.0, chips: 66.5, additives: 6.2, total: 242.7 } as const;

/** Material consumed by line: the plant's split applied to each line's input. */
export const CONSUMED_BY_LINE = LINES.map((l) => {
  const flakes = Math.round(l.input * (CONSUMED.flakes / CONSUMED.total) * 10) / 10;
  const additives = Math.round(l.input * (CONSUMED.additives / CONSUMED.total) * 10) / 10;
  return { name: l.name, flakes, chips: Math.round((l.input - flakes - additives) * 10) / 10, additives };
});

/**
 * A series of `days` values ending on `last` and summing to `sum`, wobbling
 * around the mean. Deterministic, so the server and the browser agree.
 */
function series(seed: number, days: number, sum: number, last: number, spread: number): number[] {
  const rnd = seeded(seed);
  const mean = (sum - last) / (days - 1);
  const raw = Array.from({ length: days - 1 }, () => mean + (rnd() - 0.5) * 2 * spread);
  const fix = (sum - last - raw.reduce((a, b) => a + b, 0)) / (days - 1);
  const out = raw.map((v) => Math.round((v + fix) * 10) / 10);
  const drift = Math.round((sum - last - out.reduce((a, b) => a + b, 0)) * 10) / 10;
  out[0] = Math.round((out[0] + drift) * 10) / 10;
  return [...out, last];
}

/** Net production, days 1 to 25 of the month. Sums to the month to date. */
export const PROD_DAILY = series(11, DAY.dayOfMonth, PLANT.mtd, PLANT.net, 14);
/** Plant yield %, days 1 to 25. */
export const YIELD_DAILY = (() => {
  const rnd = seeded(23);
  const v = Array.from({ length: DAY.dayOfMonth - 1 }, () => Math.round((95.1 + (rnd() - 0.5) * 1.6) * 10) / 10);
  return [...v, PLANT.yield];
})();
export const DAY_LABELS = Array.from({ length: DAY.dayOfMonth }, (_, i) => String(i + 1));

/** Line 3 production and yield, days 1 to 25. */
export const LINE3_DAILY = series(31, DAY.dayOfMonth, 1040, 42.0, 3.2);

/* ----------------------------------------------------------- finished goods */

export const FG = {
  total: 1000,
  hold: 50,
  sellable: 950,
  dueThisMonth: 700,
  free: 250,
  committed: 700,
} as const;

export const FG_BY_GRADE = [
  { grade: "Grade 1", stock: 880, hold: 30, due: 570, free: 280 },
  { grade: "Grade 2", stock: 120, hold: 20, due: 130, free: -30 },
] as const;

export const FG_BY_LINE = [
  { name: "Line 1", value: 240 },
  { name: "Line 2", value: 250 },
  { name: "Line 3", value: 190 },
  { name: "Line 4", value: 210 },
  { name: "Line 5", value: 110 },
] as const;

/** Ageing bands are assumed and set per plant. */
export const AGEING = [
  { band: "0–30 days", value: 640 },
  { band: "31–60 days", value: 210 },
  { band: "61–90 days", value: 90 },
  { band: "91–180 days", value: 45 },
  { band: "Over 180 days", value: 15 },
] as const;

export const MOVEMENT = [
  { name: "Moving", value: 850 },
  { name: "Slow-moving", value: 105 },
  { name: "Non-moving", value: 45 },
] as const;

export type Lot = {
  lot: string;
  grade: "Grade 1" | "Grade 2";
  line: string;
  age: number;
  status: "Free" | "Committed" | "On hold";
  qty: number;
  note?: string;
};

/** A few lots behind the totals, for the lot table. */
export const LOTS: Lot[] = [
  { lot: "L2-2611-04", grade: "Grade 1", line: "Line 2", age: 1, status: "Committed", qty: 55.0 },
  { lot: "L1-2611-04", grade: "Grade 1", line: "Line 1", age: 1, status: "Free", qty: 50.0 },
  { lot: "L4-2611-03", grade: "Grade 1", line: "Line 4", age: 2, status: "Committed", qty: 44.0 },
  { lot: "L3-2611-02", grade: "Grade 2", line: "Line 3", age: 6, status: "On hold", qty: 12.0, note: "Colour value under review by Quality" },
  { lot: "L5-1811-01", grade: "Grade 1", line: "Line 5", age: 8, status: "Free", qty: 31.0 },
  { lot: "L3-0211-02", grade: "Grade 1", line: "Line 3", age: 24, status: "Committed", qty: 38.0 },
  { lot: "L1-1410-03", grade: "Grade 1", line: "Line 1", age: 43, status: "Free", qty: 48.5 },
  { lot: "L4-0910-01", grade: "Grade 2", line: "Line 4", age: 48, status: "On hold", qty: 8.0, note: "Moisture retest pending" },
  { lot: "L2-2009-02", grade: "Grade 1", line: "Line 2", age: 67, status: "Free", qty: 30.0 },
  { lot: "L5-1408-01", grade: "Grade 2", line: "Line 5", age: 104, status: "Free", qty: 14.0 },
  { lot: "L3-2805-03", grade: "Grade 2", line: "Line 3", age: 182, status: "Free", qty: 15.0 },
];

/* ------------------------------------------------------------- raw material */

export const RAW = [
  { name: "Flakes", stock: 1700, perDay: 170.0, days: 10, low: false },
  { name: "Chips", stock: 399, perDay: 66.5, days: 6, low: true },
  { name: "Additives", stock: 93, perDay: 6.2, days: 15, low: false },
] as const;
export const RAW_TOTAL = 2192;
/** Coverage below this many days raises an alert (assumed). */
export const RAW_WARN_DAYS = 7;

/* ---------------------------------------------------------------- contracts */

export const CONTRACTS = [
  { customer: "Customer A", contracted: 4000, lifted: 2600, outstanding: 1400, pct: 65 },
  { customer: "Customer B", contracted: 3000, lifted: 2000, outstanding: 1000, pct: 67 },
  { customer: "Customer C", contracted: 2400, lifted: 1500, outstanding: 900, pct: 63 },
  { customer: "Customer D", contracted: 1600, lifted: 500, outstanding: 1100, pct: 31 },
  { customer: "Customer E", contracted: 1000, lifted: 800, outstanding: 200, pct: 80 },
] as const;
export const CONTRACT_TOTAL = { contracted: 12000, lifted: 7400, outstanding: 4600, pct: 62 } as const;

export const DUE_BY_MONTH = [
  { month: DAY.month, value: 700 },
  { month: DAY.nextMonth, value: 2600 },
  { month: DAY.monthAfter, value: 1300 },
] as const;

/** Free quantity for sale, by month (section 3.5 of the flow doc). */
export const FREE_BY_MONTH = [
  { month: `${DAY.month} (5 days left)`, opening: 950, production: 1150, due: 700, free: 1400 },
  { month: DAY.nextMonth, opening: 1400, production: 6900, due: 2600, free: 5700 },
  { month: DAY.monthAfter, opening: 5700, production: 6900, due: 1300, free: 11300 },
] as const;

/**
 * The same table split by grade, so the availability check can answer for one
 * grade. Each month's free quantity carries into the next month's opening.
 * Grade 1 plus Grade 2 equals FREE_BY_MONTH in every month.
 */
export const FREE_BY_GRADE = {
  "Grade 1": { opening: 850, production: [1070, 6420, 6420], due: [570, 2300, 1150] },
  "Grade 2": { opening: 100, production: [80, 480, 480], due: [130, 300, 150] },
} as const;

export type GradeName = keyof typeof FREE_BY_GRADE;

/** Free quantity for one grade in month 0, 1 or 2, before any new sale. */
export function freeFor(grade: GradeName, month: 0 | 1 | 2): number {
  const g = FREE_BY_GRADE[grade];
  let free: number = g.opening;
  for (let m = 0; m <= month; m++) free = free + g.production[m] - g.due[m];
  return free;
}

/* ------------------------------------------------------------------- prices */

export const PRICE = { contract: 92.0, spot: 95.5, diff: -3.5, diffPct: 3.7 } as const;

export const PRICE_MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
export const PRICE_CONTRACT = [88.5, 88.5, 88.5, 90.0, 90.0, 90.0, 91.0, 91.0, 91.0, 92.0, 92.0, 92.0];
export const PRICE_SPOT = [87.2, 89.4, 90.1, 91.8, 90.6, 89.9, 92.4, 93.8, 92.9, 94.1, 95.0, 95.5];

/* -------------------------------------------------------------------- sales */

export const SALES = {
  dayMt: 190,
  dayCr: 1.77,
  mtdMt: 4750,
  mtdCr: 44.18,
  avgPrice: 93.0,
} as const;

/** Sales by day, days 1 to 25, MT. Sums to the month to date. */
export const SALES_DAILY = series(47, DAY.dayOfMonth, SALES.mtdMt, SALES.dayMt, 38);

/** Product names are the client's own chip grades. Month to date. */
export const SALES_BY_PRODUCT = [
  { product: "Bottle grade, food", grade: "Grade 1", mt: 1900, price: 95.2 },
  { product: "Bottle grade, non-food", grade: "Grade 1", mt: 1140, price: 93.5 },
  { product: "Sheet grade", grade: "Grade 1", mt: 760, price: 91.0 },
  { product: "Filament grade", grade: "Grade 1", mt: 570, price: 92.0 },
  { product: "Fibre grade", grade: "Grade 2", mt: 380, price: 86.0 },
].map((p) => ({ ...p, cr: Math.round(p.mt * 1000 * p.price / 1e5) / 100 }));

export const SALES_BY_CUSTOMER = [
  { customer: "Customer A", mt: 1500, cr: 14.21, regular: true, highValue: true },
  { customer: "Customer B", mt: 1150, cr: 10.65, regular: true, highValue: true },
  { customer: "Customer C", mt: 900, cr: 8.24, regular: true, highValue: false },
  { customer: "Spot buyers", mt: 450, cr: 4.29, regular: false, highValue: false },
  { customer: "Customer E", mt: 400, cr: 3.47, regular: true, highValue: false },
  { customer: "Customer D", mt: 350, cr: 3.32, regular: false, highValue: false },
] as const;

/* ----------------------------------------------------------------- dispatch */

export const DISPATCH = {
  mt: 190,
  kg: 190000,
  trucks: 9,
  valueInr: 17670000,
  valueCr: 1.77,
  freightInr: 380000,
  freightPerMt: 2000,
  mtdMt: 4750,
  mtdCr: 44.18,
} as const;

export type DispatchRow = {
  no: string;
  customer: string;
  product: string;
  grade: "Grade 1" | "Grade 2";
  mt: number;
  price: number;
  state: string;
  region: "West" | "North" | "South";
  truck: string;
  transporter: string;
  invoice: string;
  contract: string | null;
  order: string;
};

/** Nine trucks on the sample day. Value per row = MT × 1000 × price. */
export const DISPATCHES: DispatchRow[] = [
  { no: "DSP-2511-01", customer: "Customer A", product: "Bottle grade, food", grade: "Grade 1", mt: 25, price: 96.0, state: "Maharashtra", region: "West", truck: "MH 04 KT 2231", transporter: "Western Roadlines", invoice: "INV-25-11-0481", contract: "SC-26-0147", order: "SO-11-2204" },
  { no: "DSP-2511-02", customer: "Customer A", product: "Bottle grade, food", grade: "Grade 1", mt: 20, price: 96.0, state: "Maharashtra", region: "West", truck: "MH 46 BH 9902", transporter: "Western Roadlines", invoice: "INV-25-11-0482", contract: "SC-26-0147", order: "SO-11-2204" },
  { no: "DSP-2511-03", customer: "Customer A", product: "Bottle grade, food", grade: "Grade 1", mt: 15, price: 96.0, state: "Tamil Nadu", region: "South", truck: "TN 28 AQ 4410", transporter: "Southern Freight", invoice: "INV-25-11-0483", contract: "SC-26-0147", order: "SO-11-2209" },
  { no: "DSP-2511-04", customer: "Customer B", product: "Bottle grade, non-food", grade: "Grade 1", mt: 25, price: 92.0, state: "Gujarat", region: "West", truck: "GJ 01 DX 7714", transporter: "Kutch Carriers", invoice: "INV-25-11-0484", contract: "SC-26-0152", order: "SO-11-2211" },
  { no: "DSP-2511-05", customer: "Customer B", product: "Bottle grade, non-food", grade: "Grade 1", mt: 25, price: 92.0, state: "Gujarat", region: "West", truck: "GJ 05 KL 0381", transporter: "Kutch Carriers", invoice: "INV-25-11-0485", contract: "SC-26-0152", order: "SO-11-2211" },
  { no: "DSP-2511-06", customer: "Customer C", product: "Sheet grade", grade: "Grade 1", mt: 20, price: 91.0, state: "Uttar Pradesh", region: "North", truck: "UP 78 FT 5520", transporter: "Ganga Logistics", invoice: "INV-25-11-0486", contract: "SC-26-0139", order: "SO-11-2214" },
  { no: "DSP-2511-07", customer: "Customer C", product: "Sheet grade", grade: "Grade 1", mt: 20, price: 91.0, state: "Uttar Pradesh", region: "North", truck: "UP 78 GA 1046", transporter: "Ganga Logistics", invoice: "INV-25-11-0487", contract: "SC-26-0139", order: "SO-11-2214" },
  { no: "DSP-2511-08", customer: "Customer E", product: "Fibre grade", grade: "Grade 2", mt: 15, price: 86.0, state: "Tamil Nadu", region: "South", truck: "TN 09 CE 7730", transporter: "Southern Freight", invoice: "INV-25-11-0488", contract: "SC-26-0144", order: "SO-11-2217" },
  { no: "DSP-2511-09", customer: "Spot buyers", product: "Bottle grade, food", grade: "Grade 1", mt: 25, price: 95.2, state: "Maharashtra", region: "West", truck: "MH 12 RS 6608", transporter: "Western Roadlines", invoice: "INV-25-11-0489", contract: null, order: "SO-11-2220" },
];

export const DISPATCH_BY_CUSTOMER = [
  { name: "Customer A", value: 60 },
  { name: "Customer B", value: 50 },
  { name: "Customer C", value: 40 },
  { name: "Customer E", value: 15 },
  { name: "Spot buyers", value: 25 },
] as const;

export const DISPATCH_BY_STATE = [
  { name: "Maharashtra", region: "West", value: 70 },
  { name: "Gujarat", region: "West", value: 50 },
  { name: "Uttar Pradesh", region: "North", value: 40 },
  { name: "Tamil Nadu", region: "South", value: 30 },
] as const;

export const DISPATCH_BY_REGION = [
  { name: "West", value: 120 },
  { name: "North", value: 40 },
  { name: "South", value: 30 },
] as const;

/** Dispatch by day, days 1 to 25, MT. Same as sales by day: dispatch is invoiced the same day. */
export const DISPATCH_DAILY = SALES_DAILY;

/* -------------------------------------------------------------- maintenance */

export const MAINT_MONTH = {
  active: 3,
  waitingResponse: 1,
  underRepair: 1,
  awaitingCheck: 1,
  resolved: 18,
  totalDowntime: "31 h 30 min",
  totalDowntimeMin: 1890,
  avgDowntime: "1 h 45 min",
  avgDowntimeMin: 105,
  required: 72,
  onTime: 63,
  compliance: 87.5,
  late: 9,
  responseLimitMin: 15,
} as const;

export const DEPT_PERFORMANCE = [
  { dept: "Mechanical", avg: 7, late: 1 },
  { dept: "Electrical", avg: 12, late: 5 },
  { dept: "Production", avg: 3, late: 0 },
  { dept: "Quality", avg: 10, late: 3 },
] as const;

/* --------------------------------------------------------------- executive */

export const ATTENTION = [
  { text: "Chips raw material is at 6 days of coverage.", href: "/dashboards/inventory", status: "warn" as const },
  { text: "Grade 2 is over-committed by 30 MT this month.", href: "/dashboards/contracts", status: "critical" as const },
  { text: "Line 3 yield is 93.3%, the lowest of the five lines.", href: "/dashboards/production", status: "warn" as const },
  { text: "Electrical department: 5 late responses this month.", href: "/breakdowns/control-room", status: "warn" as const },
];
