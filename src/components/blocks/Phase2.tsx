"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { clause } from "@/content/requirement";
import { EASE_OUT } from "@/lib/motion";
import {
  BarList,
  ColumnChart,
  LineChart,
  SegmentedBar,
  StatTile,
  num,
  pct,
  perKg,
} from "@/components/charts";
import { Covers } from "@/components/ui/Covers";
import { Icon, type IconName } from "@/components/ui/Icon";
import { SectionHead } from "@/components/ui/SectionHead";
import { StatusChip } from "@/components/ui/StatusChip";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Mod = { id: string; short: string; icon: IconName; sketch: ReactNode };

/* Sample sketches: enough to show the shape of each module, not its final design. */

const quality = (
  <>
    <div className="grid gap-6 sm:grid-cols-2">
      <StatTile label="Rejected this month" value="1.8" unit="% of output" hint="48.1 MT of 2,672 MT" />
      <StatTile label="Quality related loss" value="21.4" unit="MT" hint="Downgraded or reprocessed" />
    </div>
    <div className="mt-6">
      <p className="mb-2 t-small font-medium text-ink">Rejection by reason</p>
      <BarList
        ariaLabel="Rejected quantity by reason"
        unit="MT"
        format={(v) => num(v, 1)}
        data={[
          { label: "Black specks", value: 14.2 },
          { label: "IV out of range", value: 11.6 },
          { label: "Moisture high", value: 9.8 },
          { label: "Colour b value high", value: 7.9 },
          { label: "Fines and dust", value: 4.6 },
        ]}
      />
    </div>
  </>
);

const procurement = (
  <>
    <div className="grid gap-6 sm:grid-cols-2">
      <StatTile label="Raw material received today" value="268" unit="MT" hint="Flakes and bottle bales" />
      <StatTile label="Average purchase price" value="₹46.20" unit="per kg" hint="Month to date" />
    </div>
    <div className="mt-6">
      <p className="mb-2 t-small font-medium text-ink">Received and consumed, last seven days</p>
      <LineChart
        ariaLabel="Raw material received against consumed, last seven days"
        unit="MT"
        height={150}
        labels={["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"]}
        series={[
          { name: "Received", color: "var(--color-pet)", values: [241, 256, 198, 272, 263, 249, 268] },
          { name: "Consumed", color: "#257de0", values: [246, 244, 239, 251, 248, 243, 247] },
        ]}
      />
    </div>
  </>
);

const washing = (
  <>
    <div className="grid gap-6 sm:grid-cols-2">
      <StatTile label="Washing plant efficiency" value="87.4" unit="%" hint="Output against rated throughput" />
      <StatTile label="Flakes out per tonne of bottles in" value="0.78" unit="MT" hint="Material yield" />
    </div>
    <div className="mt-6">
      <p className="mb-2 t-small font-medium text-ink">Output by washing line, previous day</p>
      <ColumnChart
        ariaLabel="Washing line output against rated capacity"
        unit="MT"
        height={150}
        refName="Rated capacity"
        data={[
          { label: "W1", value: 41, ref: 48 },
          { label: "W2", value: 44, ref: 48 },
          { label: "W3", value: 38, ref: 48 },
          { label: "W4", value: 52, ref: 60 },
          { label: "W5", value: 55, ref: 60 },
          { label: "W6", value: 49, ref: 60 },
        ]}
      />
    </div>
  </>
);

const cost = (
  <>
    <div className="grid gap-6 sm:grid-cols-2">
      <StatTile label="Production cost" value="₹78.40" unit="per kg" hint="PET Chips, month to date" />
      <StatTile label="Raw material share of cost" value={pct(71, 0)} hint="Largest cost head" />
    </div>
    <div className="mt-6">
      <p className="mb-2 t-small font-medium text-ink">Cost per kg by head</p>
      <SegmentedBar
        ariaLabel="Manufacturing cost breakdown per kilogram"
        format={(v) => perKg(v)}
        parts={[
          { name: "Raw material", value: 55.7, color: "#027a3a" },
          { name: "Power and fuel", value: 9.4, color: "#257de0" },
          { name: "Labour", value: 5.1, color: "#f47230", ink: "#10231f" },
          { name: "Consumables", value: 4.3, color: "#6b7f78" },
          { name: "Overheads", value: 3.9, color: "#a9b8b1", ink: "#10231f" },
        ]}
      />
    </div>
    <div className="mt-6">
      <p className="mb-2 t-small font-medium text-ink">Cost per kg by line</p>
      <BarList
        ariaLabel="Production cost per kilogram by line"
        format={(v) => `₹${num(v, 2)}`}
        max={90}
        labelWidth="4.5em"
        data={[
          { label: "Line 1", value: 80.1 },
          { label: "Line 2", value: 79.6 },
          { label: "Line 3", value: 78.2 },
          { label: "Line 4", value: 78.9 },
          { label: "Line 5", value: 76.3 },
        ]}
      />
    </div>
  </>
);

const qualityTrend = (
  <div className="mt-6">
    <p className="mb-2 t-small font-medium text-ink">Rejection rate, last twelve months</p>
    <LineChart
      ariaLabel="Rejection rate by month"
      unit="%"
      height={130}
      format={(v) => num(v, 1)}
      labels={MONTHS}
      series={[
        {
          name: "Rejection",
          color: "var(--color-pet)",
          area: true,
          values: [2.6, 2.4, 2.5, 2.2, 2.3, 2.1, 2.0, 2.2, 1.9, 2.0, 1.9, 1.8],
        },
      ]}
    />
  </div>
);

const MODS: Mod[] = [
  { id: "8.1", short: "Quality and rejection", icon: "flask", sketch: <>{quality}{qualityTrend}</> },
  { id: "8.2", short: "Procurement", icon: "truck", sketch: procurement },
  { id: "8.3", short: "Washing plant", icon: "factory", sketch: washing },
  { id: "8.4", short: "Manufacturing cost", icon: "rupee", sketch: cost },
];

export function Phase2() {
  const [open, setOpen] = useState("8.1");
  const mod = MODS.find((m) => m.id === open)!;
  const c = clause(open);
  const points = c.groups.flatMap((g) => g.points);

  return (
    <section id="phase-2" data-field="paper" className="section-pad">
      <div className="wrap">
        <Covers ids={["8:1", "13:6"]} dim={false}>
          <SectionHead title="Four modules for Phase 2" clauses={["8.1", "8.2", "8.3", "8.4"]}>
            Once Phase 1 is running and validated, the same platform takes on quality, procurement,
            the washing plant and manufacturing cost.
          </SectionHead>
        </Covers>

        <div className="mt-[clamp(40px,5vw,72px)] grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div role="tablist" aria-label="Phase 2 modules" aria-orientation="vertical" className="flex gap-2 overflow-x-auto scroll-thin lg:col-span-3 lg:flex-col lg:overflow-visible">
            {MODS.map((m) => {
              const on = m.id === open;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  id={`p2-tab-${m.id}`}
                  aria-selected={on}
                  aria-controls="p2-panel"
                  data-audit-tab
                  onClick={() => setOpen(m.id)}
                  className={
                    "relative flex min-h-14 shrink-0 items-center gap-3 rounded-[10px] border px-4 text-left transition-colors duration-200 " +
                    (on ? "border-ink bg-ink text-paper" : "border-line bg-card text-ink-2 hover:border-ink-3 hover:text-ink")
                  }
                >
                  <Icon name={m.icon} size={19} className={on ? "text-mint" : "text-ink-3"} />
                  <span>
                    <span className="block font-semibold whitespace-nowrap">{m.short}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="p2-panel"
            role="tabpanel"
            aria-labelledby={`p2-tab-${open}`}
            className="overflow-hidden rounded-[20px] border border-dashed border-ink-3 bg-card lg:col-span-9"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-2 px-5 py-3.5 sm:px-7">
              <h3 className="t-h3 text-ink">{c.title}</h3>
              <Covers ids={["8:2"]} dim={false}>
                <StatusChip status="neutral" icon="clock">
                  Phase 2, scoped after Phase 1 is validated
                </StatusChip>
              </Covers>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={open}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className="grid gap-px bg-line-2 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]"
              >
                <div className="bg-card p-5 sm:p-7">
                  <p className="t-small text-ink-3">In scope for this module</p>
                  <ul className="mt-3">
                    {points.map((p) => (
                      <Covers key={p.id} ids={[p.id]} as="li" dim={false} className="flex items-start gap-2.5 border-b border-line-2 py-2.5 last:border-b-0">
                        <Icon name="check" size={15} strokeWidth={2.4} className="mt-1 shrink-0 text-[var(--color-pet)]" />
                        <span className="text-ink">{p.text.replace(/\.$/, "")}</span>
                      </Covers>
                    ))}
                  </ul>
                </div>
                <div className="bg-card p-5 sm:p-7">
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <p className="t-small text-ink-3">How it could look</p>
                    <StatusChip status="info">Sample data</StatusChip>
                  </div>
                  {mod.sketch}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
