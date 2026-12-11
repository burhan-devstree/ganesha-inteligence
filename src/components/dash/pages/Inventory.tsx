"use client";

import { useState } from "react";
import {
  AGEING,
  DAY,
  DAY_LABELS,
  FG,
  FG_BY_GRADE,
  FG_BY_LINE,
  LOTS,
  MOVEMENT,
  RAW,
  RAW_TOTAL,
  RAW_WARN_DAYS,
  type Lot,
} from "@/content/sample";
import { BarList, ColumnChart, LineChart, Meter, SegmentedBar, SERIES, Sparkline, num } from "@/components/charts";
import { Money, ToConfirm, useSeesValues } from "@/components/page/AppFrame";
import { StepCard, Storyboard } from "@/components/page/Storyboard";
import { ConsolePage, DataTable, KpiTile, ToolbarGroup, Widget, WidgetGrid, type Column } from "@/components/console/Widget";
import { AlarmList, Donut, Gauge, StackedColumns, Waterfall, type Alarm } from "@/components/console/charts";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { StatusChip } from "@/components/ui/StatusChip";
import { AnimNum, FilterChip } from "./interactive";
import {
  AGE_BY_GRADE,
  FLOW,
  LotDetail,
  LotStatus,
  NONMOVING_WEEKS,
  OLD_FROM,
  OLD_MT,
  RAW_USE,
  STOCK_WEEKS,
  Split,
  VALUE_CR,
  WEEKS,
  bandOf,
  dateAfter,
  movementOf,
  rawWith,
  trend,
  type Grade,
  type Status,
} from "./inventory-widgets";

type View = "fg" | "rm";

const STEPS = [
  {
    title: "List the finished stock",
    body: "Stock is listed by lot, grade and the line that made it. Lots on hold are marked.",
    covers: ["3.5:1", "3.5:2", "3.5:3", "3.5:4", "3.5:7"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Finished goods, by lot</p>
        <ul className="mt-4 divide-y divide-line-2 border-y border-line-2">
          {LOTS.slice(0, 4).map((l) => (
            <li key={l.lot} className="flex items-center justify-between gap-3 py-3">
              <span className="font-semibold text-ink t-num">{l.lot}</span>
              <span className="text-ink-2">
                {l.grade}, {l.line}
              </span>
              {l.status === "On hold" ? (
                <StatusChip status="warn" icon="pause">
                  On hold
                </StatusChip>
              ) : (
                <span className="text-ink t-num">{num(l.qty, 1)} MT</span>
              )}
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
  {
    title: "Split what is free from what is promised",
    body: "Stock due to customers is committed. What is left after holds and commitments is free to sell.",
    covers: ["3.5:5", "3.5:6"],
    visual: (
      <StepCard>
        <p className="text-[1.2rem] text-ink-2 t-num">
          1,000 stock − 50 on hold − 700 due = <strong className="text-[1.6rem] text-ink">250 MT free</strong>
        </p>
        <div className="mt-6">
          <SegmentedBar
            ariaLabel="Finished goods split into committed, on hold and free"
            unit="MT"
            parts={[
              { name: "Committed", value: FG.committed, color: SERIES.grade2 },
              { name: "On hold", value: FG.hold, color: SERIES.reprocessed, ink: "#10231f" },
              { name: "Free", value: FG.free, color: SERIES.grade1 },
            ]}
          />
        </div>
      </StepCard>
    ),
  },
  {
    title: "Count the age of each lot",
    body: "Each lot's age is placed in a band. Lots that have not moved for a long time are marked slow-moving or non-moving.",
    covers: ["3.5:8", "3.5:9", "3.5:10", "3.5:11"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Age of stock, MT</p>
        <div className="mt-4">
          <ColumnChart
            ariaLabel="Finished goods by age band"
            unit="MT"
            height={190}
            data={AGEING.map((a) => ({ label: a.band.replace(" days", ""), value: a.value }))}
          />
        </div>
        <div className="mt-3">
          <ToConfirm>Bands and thresholds to be confirmed with you</ToConfirm>
        </div>
      </StepCard>
    ),
  },
  {
    title: "Work out raw material cover",
    body: "Coverage days are stock divided by average daily use. Here is chips.",
    covers: ["3.5:14", "3.5:17", "3.5:18"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Chips, worked example</p>
        <p className="mt-4 text-[1.3rem] text-ink-2 t-num">
          399 MT ÷ 66.5 MT a day = <strong className="text-[2rem] text-ink">6 days</strong>
        </p>
        <div className="mt-5">
          <Meter value={6} max={15} label="Chips cover, 6 of 15 days" color="var(--color-warn)" />
          <p className="mt-2 t-small text-ink-3">Warning line at {RAW_WARN_DAYS} days</p>
        </div>
      </StepCard>
    ),
  },
  {
    title: "Raise an alert when cover runs low",
    body: "Below the warning level, the plant head and purchasing are told days ahead.",
    visual: (
      <StepCard>
        <div className="flex items-start gap-3">
          <Icon name="bell" size={20} className="mt-0.5 shrink-0 text-warn-ink" />
          <div>
            <p className="font-semibold text-ink">Chips cover is 6 days</p>
            <p className="mt-1 text-ink-2">Below the 7-day warning level. Plan purchases or adjust the line mix.</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusChip status="warn">Low</StatusChip>
          <ToConfirm>Warning level to be confirmed</ToConfirm>
        </div>
      </StepCard>
    ),
  },
  {
    title: "Show value where the ERP has cost",
    body: "Stock value appears only for people allowed to see money values.",
    covers: ["3.5:13"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Finished goods value</p>
        <p className="mt-3 text-[2.4rem] leading-none font-semibold text-ink">
          <Money>₹{num(VALUE_CR, 2)} Cr</Money>
        </p>
        <p className="mt-3 text-ink-2">Hidden for roles without access to commercial figures.</p>
      </StepCard>
    ),
  },
];

/* ------------------------------------------------------------ fixed series */

const SPARK = {
  committed: trend(71, FG.committed, 30),
  free: trend(72, FG.free, 24),
  hold: trend(73, FG.hold, 6),
  value: STOCK_WEEKS.map((v) => Math.round((v / FG.total) * VALUE_CR * 100) / 100),
};
const RAW_SPARK: Record<string, number[]> = Object.fromEntries(RAW.map((r, i) => [r.name, trend(80 + i, r.stock, r.stock * 0.06)]));

const LOT_COLUMNS: Column<Lot>[] = [
  { key: "lot", label: "Lot", sort: (l) => l.lot, render: (l) => <span className="font-semibold">{l.lot}</span> },
  { key: "grade", label: "Grade", sort: (l) => l.grade },
  { key: "line", label: "Line", sort: (l) => l.line },
  { key: "age", label: "Age, days", align: "right", sort: (l) => l.age },
  { key: "band", label: "Age band", sort: (l) => l.age, render: (l) => AGEING[bandOf(l.age)].band },
  { key: "status", label: "Status", sort: (l) => l.status, render: (l) => <LotStatus lot={l} /> },
  { key: "qty", label: "MT", align: "right", sort: (l) => l.qty, render: (l) => <b>{num(l.qty, 1)}</b> },
];

/* -------------------------------------------------------------------- page */

export function Inventory() {
  const [view, setView] = useState<View>("fg");
  const [status, setStatus] = useState<Status>("all");
  const [grade, setGrade] = useState<Grade | null>(null);
  const [line, setLine] = useState<string | null>(null);
  const [band, setBand] = useState<number | null>(null);
  const [lotId, setLotId] = useState<string | null>(null);
  const [material, setMaterial] = useState<string>("Chips");
  const [rise, setRise] = useState(0);
  const [replay, setReplay] = useState(0);
  const sees = useSeesValues();

  const g = grade ? FG_BY_GRADE.find((x) => x.grade === grade)! : { stock: FG.total, hold: FG.hold, due: FG.committed, free: FG.free };
  const lotsShown = LOTS.filter(
    (l) =>
      (status === "all" || l.status === status) &&
      (!grade || l.grade === grade) &&
      (!line || l.line === line) &&
      (band === null || bandOf(l.age) === band),
  );
  const lot = LOTS.find((l) => l.lot === lotId) ?? null;
  const filters = [grade, line, band !== null ? AGEING[band].band : null, status !== "all" ? status : null].filter(Boolean) as string[];
  const clearAll = () => {
    setStatus("all");
    setGrade(null);
    setLine(null);
    setBand(null);
  };
  const pickStatus = (s: Status) => setStatus((p) => (p === s ? "all" : s));

  const raw = rawWith(rise);
  const mat = raw.find((r) => r.name === material)!;
  const lowCount = raw.filter((r) => r.low).length;
  const flow = FLOW[grade ?? "all"];
  const gShare = g.stock / FG.total;
  const ageSeries = (grade ? [grade] : (["Grade 1", "Grade 2"] as Grade[])).map((x) => ({
    name: x,
    color: x === "Grade 1" ? SERIES.grade1 : SERIES.grade2,
    values: AGE_BY_GRADE[x],
  }));
  const oldShown = ageSeries.reduce((a, s) => a + s.values.slice(OLD_FROM).reduce((x, y) => x + y, 0), 0);

  const alarms: Alarm[] = [
    ...raw
      .filter((r) => r.low)
      .map<Alarm>((r) => ({
        tone: r.cover < RAW_WARN_DAYS - 2 ? "bad" : "warn",
        title: `${r.name} cover is ${num(r.cover, 1)} days`,
        detail: `Below the ${RAW_WARN_DAYS}-day warning. Runs out around ${dateAfter(r.cover)}.`,
      })),
    { tone: "warn", title: `${num(OLD_MT)} MT is older than 90 days`, detail: "Getting old: offer it first or check its quality." },
    { tone: "bad", title: "Grade 2 is short by 30 MT this month", detail: "More is due to customers than there is free stock.", href: "/dashboards/contracts" },
    { tone: "warn", title: `${num(FG.hold)} MT on hold`, detail: "Two lots wait for a Quality decision." },
    ...raw.filter((r) => !r.low).map<Alarm>((r) => ({ tone: "ok", title: `${r.name} cover is ${num(r.cover, 1)} days`, detail: `Above the ${RAW_WARN_DAYS}-day warning.` })),
  ];

  const rawRows = raw.map((r) => ({ ...r, runsOut: dateAfter(r.cover) }));

  return (
    <ConsolePage
      title="Inventory"
      line="What stock exists, what is free to sell, what is getting old, and how many days of raw material remain."
      who="Plant heads, sales, finance and management."
      when="Stock data arrives from Dynamics 365."
      why="Ageing stock is spotted before it degrades, and raw material shortages are seen days ahead."
      tips={
        view === "fg"
          ? ["Click Grade 2 in the donut to see a shortfall.", "Click an age band, a line or On hold to list its lots.", "Click a lot row to open it.", "Switch to raw material and raise daily use."]
          : ["Drag daily use to 50% and watch flakes turn low.", "Click a material to see its daily use.", "Switch back to finished goods."]
      }
      toolbar={
        <>
          <ToolbarGroup label="Stock">
            <Segmented
              label="Stock"
              audit
              size="sm"
              value={view}
              onChange={setView}
              options={[
                { value: "fg", label: "Finished goods" },
                { value: "rm", label: "Raw material" },
              ]}
            />
          </ToolbarGroup>
          {view === "fg" ? (
            <>
              <ToolbarGroup label="Grade">
                <Segmented
                  label="Grade"
                  size="sm"
                  value={grade ?? "all"}
                  onChange={(v) => setGrade(v === "all" ? null : (v as Grade))}
                  options={[
                    { value: "all", label: "All" },
                    { value: "Grade 1", label: "Grade 1" },
                    { value: "Grade 2", label: "Grade 2" },
                  ]}
                />
              </ToolbarGroup>
              <FilterChip
                label={filters.length ? `Showing ${filters.join(", ")}` : "Showing all finished goods"}
                onClear={filters.length ? clearAll : undefined}
                clearLabel="Clear filters"
              />
            </>
          ) : (
            <FilterChip label={rise ? `Daily use raised by ${rise}%` : "Daily use as now"} onClear={rise ? () => setRise(0) : undefined} clearLabel="Reset use" />
          )}
          <span className="ml-auto hidden t-micro text-ink-3 sm:inline">Position on {DAY.today}</span>
        </>
      }
      after={<Storyboard title="How these figures are made" steps={STEPS} field="paper-2" />}
    >
      <div data-covers="3.5:19">
        {view === "fg" ? (
          <WidgetGrid>
            {/* row 1: totals that filter */}
            <div className="grid gap-[clamp(12px,1.2vw,18px)] sm:grid-cols-2 md:col-span-2 lg:col-span-12 lg:grid-cols-4">
              <KpiTile
                label={grade ? `${grade} stock` : "Total stock"}
                value={<AnimNum value={g.stock} format={(v) => num(v)} />}
                unit="MT"
                spark={STOCK_WEEKS.map((v) => Math.round(v * gShare))}
                delta={{ text: `Up ${num(flow.close - flow.open, 1)} MT on yesterday`, dir: "up", tone: "neutral" }}
                status={{ tone: "neutral", text: "All lots" }}
                selected={status === "all"}
                onClick={() => setStatus("all")}
                covers="3.5:1"
              />
              <KpiTile
                label="Committed"
                value={<AnimNum value={g.due} format={(v) => num(v)} />}
                unit="MT"
                spark={SPARK.committed.map((v) => Math.round((v * g.due) / FG.committed))}
                sparkColor={SERIES.grade2}
                delta={{ text: "Due to customers this month", dir: "flat", tone: "neutral" }}
                selected={status === "Committed"}
                onClick={() => pickStatus("Committed")}
                covers="3.5:5"
              />
              <KpiTile
                label="Free to sell"
                value={<AnimNum value={g.free} format={(v) => num(v)} />}
                unit="MT"
                spark={SPARK.free.map((v) => Math.round((v * g.free) / FG.free))}
                status={g.free < 0 ? { tone: "bad", text: `Short by ${num(-g.free)} MT` } : { tone: "good", text: "Free" }}
                delta={{ text: "Not promised to anyone", dir: "flat", tone: "neutral" }}
                selected={status === "Free"}
                onClick={() => pickStatus("Free")}
                covers="3.5:6"
              />
              <KpiTile
                label="On hold"
                value={<AnimNum value={g.hold} format={(v) => num(v)} />}
                unit="MT"
                spark={SPARK.hold.map((v) => Math.round((v * g.hold) / FG.hold))}
                sparkColor={SERIES.reprocessed}
                status={{ tone: "warn", text: "Held" }}
                delta={{ text: "Waiting for a Quality decision", dir: "flat", tone: "neutral" }}
                selected={status === "On hold"}
                onClick={() => pickStatus("On hold")}
                covers="3.5:7"
              />
            </div>

            {/* row 2: the day's bridge and the grade split */}
            <Widget
              className="md:col-span-2 lg:col-span-8"
              title={`Today's stock movement${grade ? `, ${grade}` : ""}`}
              sub="What was there this morning, what the lines added, what the trucks took. MT."
              covers="3.5:1 3.5:12"
              info="Opening stock this morning, plus what the lines made, less what was dispatched, plus or minus stock adjustments, gives the closing stock. Opening plus made less dispatched always equals closing; there were no adjustments today."
              actions={
                <button
                  type="button"
                  onClick={() => setReplay((n) => n + 1)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2 t-micro font-semibold text-ink-2 hover:bg-paper-2 hover:text-ink"
                >
                  <Icon name="reset" size={14} />
                  <span className="sr-only sm:not-sr-only">Play again</span>
                </button>
              }
              table={
                <DataTable
                  caption="Stock bridge"
                  rowKey={(r) => r.step}
                  columns={[
                    { key: "step", label: "Step" },
                    { key: "mt", label: "MT", align: "right", render: (r) => num(r.mt, 1) },
                  ]}
                  rows={[
                    { step: "Opening stock", mt: flow.open },
                    { step: "Made today", mt: flow.made },
                    { step: "Dispatched", mt: -flow.out },
                    { step: "Adjustments", mt: flow.adjust },
                    { step: "Closing stock", mt: flow.close },
                  ]}
                />
              }
              csv={{
                name: "stock-bridge",
                headers: ["Step", "MT"],
                rows: [
                  ["Opening stock", flow.open],
                  ["Made today", flow.made],
                  ["Dispatched", -flow.out],
                  ["Adjustments", flow.adjust],
                  ["Closing stock", flow.close],
                ],
              }}
            >
              <Waterfall
                key={`${grade}-${replay}`}
                caption="Finished goods stock bridge for the day"
                unit=" MT"
                height={230}
                format={(v) => num(v, Number.isInteger(v) ? 0 : 1)}
                steps={[
                  { label: "Opening", value: flow.open, kind: "total" },
                  { label: "Made", value: flow.made, kind: "delta" },
                  { label: "Shipped", value: -flow.out, kind: "delta" },
                  { label: "Adjusted", value: flow.adjust, kind: "delta" },
                  { label: "Closing", value: flow.close, kind: "total" },
                ]}
              />
            </Widget>

            <Widget
              className="lg:col-span-4"
              title="Stock by grade"
              sub="MT. Click a grade to filter the whole screen."
              covers="3.5:3 3.5:13"
              info="Finished goods stock split by grade. Grade 1 plus Grade 2 equals the total stock. Clicking a grade narrows every widget to it. Stock value uses the unit cost held in the ERP and shows only for roles allowed to see money."
              csv={{ name: "stock-by-grade", headers: ["Grade", "Stock MT", "On hold MT", "Due MT", "Free MT"], rows: FG_BY_GRADE.map((x) => [x.grade, x.stock, x.hold, x.due, x.free]) }}
            >
              <Donut
                centerLabel="Total stock"
                unit=" MT"
                format={(v) => num(v)}
                size={160}
                selected={grade}
                onSelect={(n) => setGrade(n as Grade | null)}
                parts={FG_BY_GRADE.map((x) => ({ name: x.grade, value: x.stock, color: x.grade === "Grade 1" ? SERIES.grade1 : SERIES.grade2 }))}
              />
              <div className="mt-4 flex items-end justify-between gap-3 border-t border-line-2 pt-3">
                <div>
                  <p className="t-micro text-ink-3">Stock value, from ERP unit cost</p>
                  <p className="font-[family-name:var(--font-heading)] text-[1.5rem] leading-tight font-bold text-ink t-num">
                    <Money>₹{num(VALUE_CR, 2)} Cr</Money>
                  </p>
                </div>
                {sees ? (
                  <span className="w-[40%] max-w-[120px] [&_svg]:h-auto [&_svg]:w-full">
                    <Sparkline values={SPARK.value} width={120} height={34} label="Stock value, last eight weeks" />
                  </span>
                ) : null}
              </div>
            </Widget>

            {/* row 3: promised / held / free, and alarms */}
            <Widget
              className="md:col-span-2 lg:col-span-7"
              title="Promised, held and free"
              sub="Click a part, or a grade row, to list its lots"
              covers="3.5:5 3.5:6 3.5:7"
              info="Stock less what is on hold for Quality, less what is due to customers this month, is what is free to sell. When more is due than there is stock, the bar runs past the stock line and shows the shortfall."
            >
              <Split stock={g.stock} hold={g.hold} due={g.due} status={status} onPick={setStatus} />
              <div className="mt-5 overflow-x-auto scroll-thin">
                <table className="w-full min-w-[420px] text-left t-small whitespace-nowrap t-num">
                  <thead>
                    <tr className="border-b border-line text-ink-3">
                      <th className="py-2 font-semibold">Grade</th>
                      <th className="py-2 text-right font-semibold">Stock</th>
                      <th className="py-2 text-right font-semibold">On hold</th>
                      <th className="py-2 text-right font-semibold">Due</th>
                      <th className="py-2 text-right font-semibold">Free</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FG_BY_GRADE.map((x) => {
                      const on = grade === x.grade;
                      return (
                        <tr
                          key={x.grade}
                          onClick={() => setGrade(on ? null : x.grade)}
                          className={"cursor-pointer border-b border-line-2 last:border-b-0 hover:bg-paper " + (on ? "bg-[var(--color-pet-soft)] " : "") + (grade && !on ? "opacity-45" : "")}
                        >
                          <td className="py-2.5">
                            <button
                              type="button"
                              aria-pressed={on}
                              onClick={(e) => {
                                e.stopPropagation();
                                setGrade(on ? null : x.grade);
                              }}
                              className="font-semibold text-ink underline-offset-4 hover:underline"
                            >
                              {x.grade}
                            </button>
                          </td>
                          <td className="py-2.5 text-right text-ink">{num(x.stock)}</td>
                          <td className="py-2.5 text-right text-ink-2">{num(x.hold)}</td>
                          <td className="py-2.5 text-right text-ink-2">{num(x.due)}</td>
                          <td className="py-2.5 text-right">
                            {x.free < 0 ? (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-critical-ink">
                                <Icon name="alert" size={14} />
                                Short by {num(-x.free)}
                              </span>
                            ) : (
                              <span className="font-semibold text-ink">{num(x.free)}</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Widget>

            <Widget
              className="md:col-span-2 lg:col-span-5"
              title="Needs attention"
              sub="Low cover, old stock and holds"
              info="Each check is worked out from the figures on this page: raw material cover against the 7-day warning, stock older than 90 days, stock on hold and any grade where more is due than is free."
            >
              <AlarmList items={alarms} />
            </Widget>

            {/* row 4: age and movement */}
            <Widget
              className="md:col-span-2 lg:col-span-7"
              title="Age of stock"
              sub="MT by age band and grade. Click a band to list its lots."
              covers="3.5:8 3.5:9 3.5:11"
              info="Each lot's age is counted from the day it was made and placed in a band. Stock older than 90 days is getting old and should be offered first. The bands are set per plant."
              actions={<ToConfirm>Bands to confirm</ToConfirm>}
              table={
                <DataTable
                  caption="Stock by age band"
                  rowKey={(r) => r.band}
                  columns={[
                    { key: "band", label: "Age band" },
                    ...ageSeries.map((s) => ({ key: s.name, label: s.name, align: "right" as const, render: (r: { band: string; i: number }) => num(s.values[r.i]) })),
                  ]}
                  rows={AGEING.map((a, i) => ({ band: a.band, i }))}
                />
              }
              csv={{ name: "stock-by-age", headers: ["Age band", "Grade 1 MT", "Grade 2 MT"], rows: AGEING.map((a, i) => [a.band, AGE_BY_GRADE["Grade 1"][i], AGE_BY_GRADE["Grade 2"][i]]) }}
            >
              <StackedColumns
                caption="Finished goods by age band and grade"
                labels={AGEING.map((a) => a.band)}
                series={ageSeries}
                unit=" MT"
                format={(v) => num(v)}
                height={220}
                tickEvery={1}
                selected={band}
                onSelect={setBand}
              />
              <p className={"mt-3 inline-flex items-start gap-2 rounded-[10px] px-3 py-2 t-small " + (oldShown ? "bg-[var(--color-warn)]/15 text-ink" : "bg-paper text-ink-2")}>
                <Icon name={oldShown ? "alert" : "check"} size={15} className={"mt-0.5 shrink-0 " + (oldShown ? "text-warn-ink" : "text-[var(--color-pet)]")} />
                <span>
                  <b>{oldShown ? "Getting old: " : "Nothing old: "}</b>
                  {num(oldShown)} MT{grade ? ` of ${grade}` : ""} is older than 90 days.
                </span>
              </p>
            </Widget>

            <Widget
              className="md:col-span-2 lg:col-span-5"
              title="How stock is moving"
              sub="MT, by movement in the last 90 days"
              covers="3.5:10 3.5:11 3.5:12"
              info="Moving stock has been sold or dispatched in the last 30 days, slow-moving stock in the last 90, non-moving stock not at all. The line shows total and non-moving stock at each week's close."
              table={
                <DataTable
                  caption="Weekly stock"
                  rowKey={(r) => r.week}
                  columns={[
                    { key: "week", label: "Week to" },
                    { key: "total", label: "Total MT", align: "right", render: (r) => num(r.total) },
                    { key: "non", label: "Non-moving MT", align: "right", render: (r) => num(r.non) },
                  ]}
                  rows={WEEKS.map((w, i) => ({ week: w, total: STOCK_WEEKS[i], non: NONMOVING_WEEKS[i] }))}
                />
              }
              csv={{ name: "stock-movement", headers: ["Class", "MT"], rows: MOVEMENT.map((m) => [m.name, m.value]) }}
            >
              <SegmentedBar
                ariaLabel="Stock by movement class"
                unit="MT"
                parts={[
                  { name: MOVEMENT[0].name, value: MOVEMENT[0].value, color: SERIES.grade1 },
                  { name: MOVEMENT[1].name, value: MOVEMENT[1].value, color: SERIES.grade2 },
                  { name: MOVEMENT[2].name, value: MOVEMENT[2].value, color: SERIES.reprocessed, ink: "#10231f" },
                ]}
              />
              <p className="mt-5 mb-2 t-small text-ink-2">Total and non-moving stock, last eight weeks</p>
              <LineChart
                ariaLabel="Finished goods stock and non-moving stock by week"
                unit="MT"
                height={150}
                min={0}
                labels={WEEKS}
                tickEvery={7}
                series={[
                  { name: "Total stock", color: SERIES.grade1, values: STOCK_WEEKS },
                  { name: "Non-moving", color: SERIES.reprocessed, values: NONMOVING_WEEKS },
                ]}
              />
            </Widget>

            {/* row 5: lots, and beside them one lot and the lines */}
            <Widget
              className="md:col-span-2 lg:col-span-8"
              title="Lots"
              sub={`${lotsShown.length} of ${LOTS.length} sample lots match. The register holds every lot behind the totals.`}
              covers="3.5:4 3.5:7"
              info="Every lot behind the totals, filtered by the grade, line, age band and status picked above. Search, sort by any column, or click a row to open the lot."
              csv={{
                name: "lots",
                headers: ["Lot", "Grade", "Line", "Age days", "Age band", "Movement", "Status", "MT", "Note"],
                rows: lotsShown.map((l) => [l.lot, l.grade, l.line, l.age, AGEING[bandOf(l.age)].band, movementOf(l), l.status, l.qty, l.note ?? ""]),
              }}
              actions={
                filters.length ? (
                  <button type="button" onClick={clearAll} className="inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2 t-micro font-semibold text-ink-2 hover:bg-paper-2 hover:text-ink">
                    <Icon name="x" size={14} />
                    Clear filters
                  </button>
                ) : null
              }
            >
              <DataTable
                caption="Finished goods lots"
                columns={LOT_COLUMNS}
                rows={lotsShown}
                rowKey={(l) => l.lot}
                search={(l) => `${l.lot} ${l.grade} ${l.line} ${l.status} ${l.note ?? ""}`}
                pageSize={8}
                onRowClick={(l) => setLotId(l.lot === lotId ? null : l.lot)}
                selectedKey={lotId}
                empty="No sample lot matches all of these filters. Clear one to see more."
              />
            </Widget>
            <div className="flex min-w-0 flex-col gap-[clamp(12px,1.2vw,18px)] md:col-span-2 lg:col-span-4">
                          <Widget
              title="By line that made it"
              sub="MT. Click a line to list its lots."
              covers="3.5:2"
              info="Finished goods stock by the production line that made it. The five lines add up to the total stock."
              csv={{ name: "stock-by-line", headers: ["Line", "MT"], rows: FG_BY_LINE.map((l) => [l.name, l.value]) }}
            >
              <BarList
                ariaLabel="Finished goods stock by producing line"
                unit="MT"
                labelWidth="4.5em"
                selected={line}
                onSelect={(l) => setLine(line === l ? null : l)}
                data={FG_BY_LINE.map((l) => ({ label: l.name, value: l.value }))}
              />
              </Widget>

              <Widget
              title="Lot detail"
              sub={lot ? "Opened from the lot table" : "Nothing open yet"}
              info="Everything held for one lot: grade, the line that made it, its age and band, whether it is moving, its status and quantity. Value shows only for roles allowed to see money."
            >
              <LotDetail
                lot={lot}
                onLine={(l) => setLine(l)}
                onBand={(b) => setBand(b)}
                onClose={() => setLotId(null)}
              />
              </Widget>

            </div>
          </WidgetGrid>
        ) : (
          <WidgetGrid>
            {/* row 1: raw material totals */}
            <div className="grid gap-[clamp(12px,1.2vw,18px)] sm:grid-cols-2 md:col-span-2 lg:col-span-12 lg:grid-cols-4">
              <KpiTile
                label="Raw material stock"
                value={num(RAW_TOTAL)}
                unit="MT"
                delta={{ text: "Three categories", dir: "flat", tone: "neutral" }}
                status={lowCount ? { tone: "warn", text: `${lowCount} low` } : { tone: "good", text: "All enough" }}
                covers="3.5:14 3.5:15"
              />
              {raw.map((r) => (
                <KpiTile
                  key={r.name}
                  label={r.name}
                  value={num(r.stock)}
                  unit="MT"
                  spark={RAW_SPARK[r.name]}
                  sparkColor={r.low ? "var(--color-warn-ink)" : "var(--color-pet)"}
                  status={r.low ? { tone: "warn", text: "Low" } : { tone: "good", text: "Enough" }}
                  delta={{ text: `${num(r.perDay, 1)} MT a day, ${num(r.cover, 1)} days of cover`, dir: "flat", tone: r.low ? "warn" : "neutral" }}
                  selected={material === r.name}
                  onClick={() => setMaterial(r.name)}
                  covers="3.5:15 3.5:17"
                />
              ))}
            </div>

            {/* row 2: what if, and cover gauges */}
            <Widget
              className="md:col-span-2 lg:col-span-4"
              title="What if use goes up?"
              sub="Raise daily use and every cover figure follows"
              info="Days of cover are stock divided by daily use. Raising daily use by a percentage shortens every material's cover by the same share."
            >
              <label htmlFor="rise" className="font-[family-name:var(--font-heading)] text-[1.15rem] font-semibold text-ink">
                What if daily use rises by <span className="t-num">{rise}%</span>?
              </label>
              <input
                id="rise"
                type="range"
                min={0}
                max={50}
                step={5}
                value={rise}
                onChange={(e) => setRise(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer accent-[var(--color-pet)]"
              />
              <div className="mt-1 flex justify-between t-micro text-ink-3">
                <span>As now</span>
                <span>Up 50%</span>
              </div>
              <p className="mt-4 flex items-center gap-2 font-semibold text-ink" aria-live="polite">
                <Icon name={lowCount ? "alert" : "check"} size={17} className={lowCount ? "text-warn-ink" : "text-[var(--color-pet)]"} />
                {lowCount ? `${lowCount} ${lowCount === 1 ? "material" : "materials"} below ${RAW_WARN_DAYS} days` : `All above ${RAW_WARN_DAYS} days`}
              </p>
              <p className="mt-2 flex items-start gap-2 t-small text-ink-3">
                <Icon name="hand" size={15} className="mt-0.5 shrink-0 text-[var(--color-pet)]" />
                Drag to 50% and watch flakes turn low.
              </p>
            </Widget>

            <Widget
              className="md:col-span-2 lg:col-span-8"
              title="Days of cover"
              sub={`Stock against what production needs each day. The tick marks the ${RAW_WARN_DAYS}-day warning.`}
              covers="3.5:17 3.5:18"
              info={`Days of cover = stock ÷ average daily use. Below ${RAW_WARN_DAYS} days, the plant head and purchasing are alerted. The run-out date counts from today.`}
              actions={<ToConfirm>7-day warning to confirm</ToConfirm>}
              table={
                <DataTable
                  caption="Raw material cover"
                  rowKey={(r) => r.name}
                  columns={[
                    { key: "name", label: "Material" },
                    { key: "stock", label: "Stock MT", align: "right", render: (r) => num(r.stock) },
                    { key: "perDay", label: "MT a day", align: "right", render: (r) => num(r.perDay, 1) },
                    { key: "cover", label: "Days of cover", align: "right", render: (r) => num(r.cover, 1) },
                    { key: "runsOut", label: "Runs out around" },
                  ]}
                  rows={rawRows}
                />
              }
              csv={{
                name: "raw-material-cover",
                headers: ["Material", "Stock MT", "MT a day", "Days of cover", "Runs out around"],
                rows: rawRows.map((r) => [r.name, r.stock, Math.round(r.perDay * 10) / 10, Math.round(r.cover * 10) / 10, r.runsOut]),
              }}
            >
              <ul className="grid gap-4 sm:grid-cols-3">
                {rawRows.map((r) => (
                  <li key={r.name}>
                    <button
                      type="button"
                      onClick={() => setMaterial(r.name)}
                      aria-pressed={material === r.name}
                      className={"flex w-full flex-col items-center rounded-[12px] p-2 text-center transition-colors " + (material === r.name ? "bg-[var(--color-pet-soft)]" : "hover:bg-paper")}
                    >
                      <Gauge
                        key={`${r.name}-${rise}`}
                        value={r.cover}
                        max={20}
                        target={RAW_WARN_DAYS}
                        targetWord="warning at"
                        unit=" days"
                        label={r.name}
                        tone={r.low ? "var(--color-warn)" : "var(--color-pet)"}
                      />
                      <span className={"mt-2 inline-flex items-center gap-1 t-micro font-semibold " + (r.low ? "text-warn-ink" : "text-[var(--color-good-ink)]")}>
                        <Icon name={r.low ? "alert" : "check"} size={12} />
                        {r.low ? `Below the ${RAW_WARN_DAYS}-day warning` : `Above the ${RAW_WARN_DAYS}-day warning`}
                      </span>
                      <span className="mt-1 t-micro text-ink-3 t-num">
                        {num(r.stock)} MT ÷ {num(r.perDay, 1)} MT a day. Runs out around {r.runsOut}.
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Widget>

            {/* row 3: daily use and alarms */}
            <Widget
              className="md:col-span-2 lg:col-span-8"
              title={`${mat.name}, daily use this month`}
              sub={`MT per day, 1 to ${DAY.dayOfMonth} ${DAY.month}. Dashed: the rate set in the what-if.`}
              covers="3.5:16 3.5:18"
              info="What production drew from stock each day this month. The dashed line is the daily rate used for days of cover, raised by the what-if percentage."
              table={
                <DataTable
                  caption={`${mat.name} daily use`}
                  rowKey={(r) => r.day}
                  maxHeight={260}
                  columns={[
                    { key: "day", label: "Day" },
                    { key: "mt", label: "MT used", align: "right", render: (r) => num(r.mt, 1) },
                  ]}
                  rows={RAW_USE[mat.name].map((v, i) => ({ day: `${i + 1} ${DAY.month}`, mt: v }))}
                />
              }
              csv={{ name: `${mat.name.toLowerCase()}-daily-use`, headers: ["Day", "MT used"], rows: RAW_USE[mat.name].map((v, i) => [i + 1, v]) }}
              actions={
                <Segmented
                  label="Material"
                  size="sm"
                  value={material}
                  onChange={setMaterial}
                  options={RAW.map((r) => ({ value: r.name, label: r.name }))}
                />
              }
            >
              <LineChart
                ariaLabel={`${mat.name} consumption per day this month`}
                unit="MT"
                height={300}
                min={0}
                labels={DAY_LABELS}
                tickEvery={4}
                format={(v) => num(v, 1)}
                series={[
                  { name: `${mat.name} used`, color: SERIES.grade1, values: RAW_USE[mat.name], area: true },
                  { name: "Rate in the what-if", color: "#8a9b95", values: RAW_USE[mat.name].map(() => Math.round(mat.perDay * 10) / 10), dashed: true },
                ]}
              />
            </Widget>

            <Widget
              className="md:col-span-2 lg:col-span-4"
              title="Needs attention"
              sub="Follows the what-if"
              info={`Each material's cover against the ${RAW_WARN_DAYS}-day warning, with the finished goods checks below.`}
            >
              <AlarmList items={alarms} />
            </Widget>
          </WidgetGrid>
        )}
      </div>
    </ConsolePage>
  );
}
