"use client";

/** Data and small widgets for the sales console. */

import { motion } from "motion/react";
import { SALES_BY_PRODUCT } from "@/content/sample";
import { num } from "@/components/charts";
import { LINE_COLOR } from "@/components/console/charts";
import { EASE_OUT } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";

/** Last six months by customer, MT. Sample; the last column is this month to date. */
export const HISTORY_MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
export const HISTORY: Record<string, number[]> = {
  "Customer A": [1620, 1710, 1580, 1690, 1740, 1500],
  "Customer B": [1240, 1180, 1300, 1260, 1220, 1150],
  "Customer C": [980, 1010, 940, 1020, 990, 900],
  "Spot buyers": [310, 0, 520, 280, 0, 450],
  "Customer E": [420, 460, 390, 440, 410, 400],
  "Customer D": [0, 0, 0, 0, 260, 350],
};

export function Badge({ kind }: { kind: "regular" | "high" }) {
  return kind === "high" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-pet-soft px-2.5 py-0.5 t-micro font-semibold text-[var(--color-pet)]">
      <Icon name="rupee" size={12} />
      High value
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fb] px-2.5 py-0.5 t-micro font-semibold text-[#1c5fa8]">
      <Icon name="history" size={12} />
      Regular
    </span>
  );
}

export const PRODUCTS = SALES_BY_PRODUCT.map((p) => p.product);

/**
 * Month-to-date MT by customer and product (columns follow SALES_BY_PRODUCT).
 * Rows add up to SALES_BY_CUSTOMER, columns to SALES_BY_PRODUCT.
 */
export const MIX: Record<string, number[]> = {
  "Customer A": [1300, 100, 100, 0, 0],
  "Customer B": [200, 850, 0, 100, 0],
  "Customer C": [100, 0, 600, 0, 200],
  "Spot buyers": [200, 90, 60, 0, 100],
  "Customer E": [0, 100, 0, 220, 80],
  "Customer D": [100, 0, 0, 250, 0],
};

/** Contract price per kg by customer, as on the contracts page. Spot buyers have none. */
export const CONTRACT_PRICE: Record<string, number | null> = {
  "Customer A": 93.5,
  "Customer B": 91.5,
  "Customer C": 91.0,
  "Customer D": 92.5,
  "Customer E": 86.0,
  "Spot buyers": null,
};

/** Monthly sales target, MT. Assumed for the demo. */
export const TARGET_MT = 5800;
export const DAYS_IN_MONTH = 30;

/** One fixed colour per product, in list order (the validated five-colour set). */
export const PRODUCT_COLOR: Record<string, string> = Object.fromEntries(SALES_BY_PRODUCT.map((p, i) => [p.product, LINE_COLOR[i + 1]]));

export /** Realised, contract and spot prices on one scale, each named in words. */
function PriceScale({ realised, contract, spot }: { realised: number; contract: number | null; spot: number }) {
  const lo = 84;
  const hi = 97;
  const x = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  const marks = [
    { name: "Realised", v: realised, cls: "bg-[var(--color-pet)] size-4 rounded-full" },
    ...(contract ? [{ name: "Contract", v: contract, cls: "bg-ink h-5 w-1 rounded-[2px]" }] : []),
    { name: "Spot", v: spot, cls: "bg-[#257de0] h-5 w-1 rounded-[2px]" },
  ];
  return (
    <div className="mt-2">
      <div className="relative h-8" role="img" aria-label={marks.map((m) => `${m.name} ₹${num(m.v, 2)}`).join(", ")}>
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-paper-2" />
        {marks.map((m) => (
          <motion.span
            key={m.name}
            className={"absolute top-1/2 -translate-x-1/2 -translate-y-1/2 " + m.cls}
            initial={false}
            animate={{ left: x(m.v) }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          />
        ))}
      </div>
      <ul className="mt-2 grid grid-cols-3 gap-2 t-small">
        {marks.map((m) => (
          <li key={m.name} className="rounded-[10px] bg-paper p-2">
            <span className="block text-ink-3">{m.name}</span>
            <span className="font-semibold text-ink t-num">₹{num(m.v, 2)}</span>
          </li>
        ))}
      </ul>
      {!contract ? <p className="mt-2 t-small text-ink-2">Spot buyers have no contract price.</p> : null}
    </div>
  );
}
