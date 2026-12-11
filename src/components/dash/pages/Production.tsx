"use client";

import { useMemo, useState } from "react";
import { CONSUMED, DAY, LINES, PLANT } from "@/content/sample";
import { BarList, LineChart, SegmentedBar, SERIES, num } from "@/components/charts";
import { ToConfirm } from "@/components/page/AppFrame";
import { StepCard, Storyboard } from "@/components/page/Storyboard";
import { ConsolePage, DataTable, KpiTile, ToolbarGroup, Widget, WidgetGrid, type Column, type Tone } from "@/components/console/Widget";
import { Bullet, Donut, Heatmap, LINE_COLOR, StackedColumns, Waterfall } from "@/components/console/charts";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { StatusChip } from "@/components/ui/StatusChip";
import { AnimNum, Delta, DayLine, DotRows } from "./interactive";
import {
  ActiveChip,
  BY_DAY,
  DAYS,
  DayStepper,
  METRICS,
  MIX_G1,
  MIX_G2,
  MIX_MONTHS,
  MIX_RP,
  dayName,
  metricOf,
  r1,
  sum,
  type Fig,
  type Metric,
} from "./production-widgets";

type Period = "day" | "mtd";
type Unit = "mt" | "kg";

const STEPS = [
  {
    title: "Add up what each line made",
    body: "For each line and each day, the platform totals Grade 1, Grade 2 and reprocessed material from the production entries.",
    covers: ["3.2:2", "3.2:3", "3.2:15", "3.2:16", "3.2:17"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Line 3, {DAY.production}</p>
        <ul className="mt-5 divide-y divide-line-2 border-y border-line-2">
          {[
            ["Grade 1", "38.0 MT"],
            ["Grade 2", "4.0 MT"],
            ["Reprocessed", "1.8 MT"],
          ].map(([a, b]) => (
            <li key={a} className="flex justify-between py-3.5 text-[1.1rem]">
              <span className="text-ink-2">{a}</span>
              <span className="font-semibold text-ink">{b}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-ink-2">
          Net production = Grade 1 + Grade 2 = <strong className="text-ink">42.0 MT</strong>
        </p>
      </StepCard>
    ),
  },
  {
    title: "Add up what it used",
    body: "It does the same for what went in: flakes, chips and other materials, line by line.",
    covers: ["3.2:7", "3.2:8"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Material consumed, plant, {DAY.productionShort}</p>
        <div className="mt-6">
          <SegmentedBar
            ariaLabel="Material consumed by type"
            unit="MT"
            format={(v) => num(v, 1)}
            parts={[
              { name: "Flakes", value: CONSUMED.flakes, color: SERIES.grade1 },
              { name: "Chips", value: CONSUMED.chips, color: SERIES.grade2 },
              { name: "Additives", value: CONSUMED.additives, color: SERIES.reprocessed, ink: "#10231f" },
            ]}
          />
        </div>
        <p className="mt-5 text-ink-2">
          Total input <strong className="text-ink">{num(CONSUMED.total, 1)} MT</strong>
        </p>
      </StepCard>
    ),
  },
  {
    title: "Work out the measures",
    body: "Utilisation, yield, loss and grade mix are calculated the same way for every line. Here is Line 3.",
    covers: ["3.2:6", "3.2:9", "3.2:11", "3.2:13"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Line 3, worked example</p>
        <dl className="mt-5 space-y-4 text-[1.05rem]">
          {[
            ["Utilisation", "42.0 ÷ 50 capacity", "84.0%"],
            ["Yield", "42.0 output ÷ 45.0 input", "93.3%"],
            ["Loss", "45.0 − (38.0 + 4.0 + 1.8)", "1.2 MT"],
          ].map(([a, b, c]) => (
            <div key={a} className="grid grid-cols-[7rem_1fr_auto] items-baseline gap-3 border-b border-line-2 pb-3">
              <dt className="font-semibold text-ink">{a}</dt>
              <dd className="text-ink-2 t-num">{b}</dd>
              <dd className="text-[1.3rem] font-semibold text-ink t-num">{c}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4">
          <ToConfirm>Yield formula to be confirmed with you</ToConfirm>
        </div>
      </StepCard>
    ),
  },
  {
    title: "Roll it up",
    body: "The same sums run for the month to date and for the plant as a whole, so a day and a month read the same way.",
    covers: ["3.2:2"],
    visual: (
      <StepCard>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-[14px] border border-line-2 p-4">
            <p className="t-small text-ink-3">Plant, previous day</p>
            <p className="mt-2 text-[2rem] font-semibold text-ink">231.5 <span className="text-base text-ink-3">MT</span></p>
          </div>
          <div className="rounded-[14px] border border-line-2 p-4">
            <p className="t-small text-ink-3">Plant, month to date</p>
            <p className="mt-2 text-[2rem] font-semibold text-ink">5,700 <span className="text-base text-ink-3">MT</span></p>
          </div>
        </div>
        <p className="mt-4 text-ink-2">Monthly yield is total output over total input, never an average of daily percentages.</p>
      </StepCard>
    ),
  },
  {
    title: "Keep the history",
    body: "Every day is kept, so lines and periods can be compared and trends seen.",
    covers: ["3.2:20"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Grade 1 share, last six months</p>
        <div className="mt-4">
          <LineChart
            ariaLabel="Grade 1 share by month"
            unit="%"
            height={180}
            min={86}
            labels={MIX_MONTHS}
            format={(v) => num(v, 1)}
            series={[{ name: "Grade 1", color: SERIES.grade1, values: MIX_G1, area: true }]}
          />
        </div>
      </StepCard>
    ),
  },
  {
    title: "Flag anything odd",
    body: "A yield above 100% or a line with no entries is flagged for checking before anyone relies on it.",
    visual: (
      <StepCard>
        <div className="flex items-start gap-3 rounded-[14px] border border-line-2 p-4">
          <Icon name="alert" size={20} className="mt-0.5 shrink-0 text-warn-ink" />
          <div>
            <p className="font-semibold text-ink">Line 2 yield above 100% on the 12th</p>
            <p className="mt-1 text-ink-2">Output entry may be doubled in the ERP. Sent for checking.</p>
          </div>
        </div>
        <div className="mt-3">
          <StatusChip status="warn">Needs checking</StatusChip>
        </div>
      </StepCard>
    ),
  },
];

/** A KPI change against the day before, as an arrow and words. */
function change(diff: number, unit: string, upIsGood: boolean): { text: string; dir: "up" | "down" | "flat"; tone: Tone } {
  const r = Math.round(diff * 10) / 10;
  if (r === 0) return { text: "Level with the day before", dir: "flat", tone: "neutral" };
  const up = r > 0;
  return { text: `${up ? "Up" : "Down"} ${Math.abs(r).toFixed(1)}${unit} on the day before`, dir: up ? "up" : "down", tone: up === upIsGood ? "good" : "warn" };
}

type Row = Fig & { key: string; d: number; line: number; name: string };

export function Production() {
  const [period, setPeriod] = useState<Period>("day");
  const [unit, setUnit] = useState<Unit>("mt");
  const [day, setDay] = useState(DAYS - 1);
  const [line, setLine] = useState<number | null>(null);
  const [grade, setGrade] = useState<string | null>(null);
  const [metric, setMetric] = useState<Metric>("net");
  const [cmpA, setCmpA] = useState(3);
  const [cmpB, setCmpB] = useState(2);

  const isDay = period === "day";
  const k = unit === "kg" ? 1000 : 1;
  const unitLabel = unit === "kg" ? "kg" : "MT";
  const fmt = (v: number) => num(v * k, unit === "kg" ? 0 : 1);
  const fmtScaled = (v: number) => num(v, unit === "kg" ? 0 : 1);

  // per line for the chosen day or month to date
  const lines = useMemo(
    () =>
      LINES.map((l, i) => ({
        id: l.id,
        name: l.name,
        ...(isDay ? BY_DAY[day][i] : sum(BY_DAY.map((d) => d[i]))),
      })),
    [isDay, day],
  );
  const prevLines = isDay && day > 0 ? BY_DAY[day - 1] : null;
  const scope = line ? lines.filter((l) => l.id === line) : lines;
  const cur = sum(scope);
  const prev = prevLines ? sum(line ? [prevLines[line - 1]] : prevLines) : null;
  const scopeName = line ? `Line ${line}` : "All five lines";
  const scopeShort = line ? `Line ${line}` : "plant";
  const when = isDay ? (day === DAYS - 1 ? `${dayName(day)}, the sample day` : dayName(day)) : `Month to date, 1 to ${DAYS} ${DAY.month}`;

  const trendOf = (mm: Metric) => BY_DAY.map((d) => metricOf(line ? d[line - 1] : sum(d), mm));
  const trend = trendOf(metric);
  const m = METRICS.find((x) => x.id === metric)!;
  const mIsQty = m.id === "net" || m.id === "loss";
  const minYield = Math.min(...lines.map((l) => l.yield));
  const lowLine = lines.find((l) => l.yield === minYield)!;
  const gap = lines.map((l) => ({ ...l, lost: Math.max(0, l.cap - l.net) }));
  const lostTotal = gap.reduce((a, l) => a + l.lost, 0);

  const mover = prevLines
    ? lines.map((l, i) => ({ name: l.name, d: l.net - prevLines[i].net })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0]
    : null;

  const toggleLine = (id: number) => setLine((c) => (c === id ? null : id));
  const pickDay = (d: number) => {
    setPeriod("day");
    setDay(d);
  };
  const A = lines.find((l) => l.id === cmpA)!;
  const B = lines.find((l) => l.id === cmpB)!;
  const mixParts = (f: Fig) => {
    const t = f.g1 + f.g2 + f.reprocess;
    return [
      { name: "Grade 1", value: r1((f.g1 / t) * 100), color: SERIES.grade1 },
      { name: "Grade 2", value: r1((f.g2 / t) * 100), color: SERIES.grade2 },
      { name: "Reprocessed", value: r1((f.reprocess / t) * 100), color: SERIES.reprocessed, ink: "#10231f" },
    ];
  };
  const kpiDelta = (mm: Metric) => {
    const def = METRICS.find((x) => x.id === mm)!;
    if (!prev) return { text: isDay ? "First day of the month" : `1 to ${DAYS} ${DAY.month}`, dir: "flat" as const, tone: "neutral" as const };
    const qty = mm === "net" || mm === "loss";
    return change((metricOf(cur, mm) - metricOf(prev, mm)) * (qty ? k : 1), qty ? ` ${unitLabel}` : " pts", def.upIsGood);
  };

  // every line, every day: the detail table
  const rows: Row[] = useMemo(
    () =>
      BY_DAY.flatMap((d, di) =>
        d.map((f, li) => ({ ...f, key: `${di}-${li + 1}`, d: di, line: li + 1, name: `Line ${li + 1}` })),
      ).filter((r) => !line || r.line === line),
    [line],
  );
  const rowCols: Column<Row>[] = [
    { key: "d", label: "Day", render: (r) => dayName(r.d), sort: (r) => r.d },
    { key: "name", label: "Line", sort: (r) => r.line },
    { key: "net", label: `Net, ${unitLabel}`, align: "right", render: (r) => fmt(r.net), sort: (r) => r.net },
    { key: "g1", label: "Grade 1", align: "right", render: (r) => fmt(r.g1), sort: (r) => r.g1 },
    { key: "g2", label: "Grade 2", align: "right", render: (r) => fmt(r.g2), sort: (r) => r.g2 },
    { key: "reprocess", label: "Reprocessed", align: "right", render: (r) => fmt(r.reprocess), sort: (r) => r.reprocess },
    { key: "loss", label: "Loss", align: "right", render: (r) => fmt(r.loss), sort: (r) => r.loss },
    { key: "input", label: "Input", align: "right", render: (r) => fmt(r.input), sort: (r) => r.input },
    { key: "util", label: "Utilisation", align: "right", render: (r) => `${num(r.util, 1)}%`, sort: (r) => r.util },
    { key: "yield", label: "Yield", align: "right", render: (r) => `${num(r.yield, 1)}%`, sort: (r) => r.yield },
  ];

  // daily production by line, for the stacked columns
  const dayLabels = BY_DAY.map((_, i) => String(i + 1));
  const stack = LINES.filter((l) => !line || l.id === line).map((l) => ({
    name: l.name,
    color: LINE_COLOR[l.id],
    values: BY_DAY.map((d) => r1(d[l.id - 1].net * k)),
  }));
  const yieldGrid = LINES.map((l) => BY_DAY.map((d) => d[l.id - 1].yield));
  const monthLow = Math.min(...LINES.map((l) => sum(BY_DAY.map((d) => d[l.id - 1])).yield));

  const material = lines.map((l) => {
    const flakes = l.input * (CONSUMED.flakes / CONSUMED.total);
    const adds = l.input * (CONSUMED.additives / CONSUMED.total);
    return { id: l.id, name: l.name, flakes, chips: l.input - flakes - adds, adds };
  });

  const anyFilter = line != null || grade != null;

  return (
    <ConsolePage
      title="Production and yield"
      line="How much each line made, how well it used its capacity and how much material was lost. Line by line, the next morning."
      who="Plant heads, production managers and shift supervisors."
      when="New production or consumption data arrives from Dynamics 365."
      why="Weak lines, material losses and grade problems show up the next morning, line by line."
      tips={[
        "Step through the days: every widget follows.",
        "Click any line, anywhere, to see only that line.",
        "Click a tile to chart that measure for the month.",
        "Click a cell in the yield map to jump to that line and day.",
      ]}
      toolbar={
        <>
          <ToolbarGroup label="Period">
            <Segmented
              label="Period"
              size="sm"
              value={period}
              onChange={setPeriod}
              options={[
                { value: "day", label: "One day" },
                { value: "mtd", label: "Month to date" },
              ]}
            />
          </ToolbarGroup>
          <ToolbarGroup label="Unit">
            <Segmented
              label="Unit"
              size="sm"
              value={unit}
              onChange={setUnit}
              options={[
                { value: "mt", label: "MT" },
                { value: "kg", label: "kg" },
              ]}
            />
          </ToolbarGroup>
          {isDay ? (
            <ToolbarGroup label="Day">
              <DayStepper day={day} setDay={setDay} max={DAYS - 1} label={dayName(day)} />
              <input
                type="range"
                min={0}
                max={DAYS - 1}
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
                aria-label={`Day of ${DAY.month}`}
                aria-valuetext={dayName(day)}
                className="hidden h-2 w-36 cursor-pointer accent-[var(--color-pet)] sm:block"
              />
            </ToolbarGroup>
          ) : null}
          <span className="flex flex-wrap items-center gap-2 lg:ml-auto">
            {line ? (
              <ActiveChip onClear={() => setLine(null)} clearLabel="Show all lines">
                Line {line}
              </ActiveChip>
            ) : (
              <span className="t-small text-ink-3">All five lines</span>
            )}
            {grade ? (
              <ActiveChip onClear={() => setGrade(null)} clearLabel="Show all grades">
                {grade}
              </ActiveChip>
            ) : null}
            {anyFilter ? (
              <button
                type="button"
                onClick={() => {
                  setLine(null);
                  setGrade(null);
                }}
                className="rounded-[8px] px-2 py-1 t-small font-semibold text-[var(--accent)] hover:bg-paper"
              >
                Clear filters
              </button>
            ) : null}
          </span>
        </>
      }
      after={<Storyboard title="How these figures are made" steps={STEPS} field="paper-2" />}
    >
      <WidgetGrid>
        {/* KPI tiles: each one charts its measure below */}
        <div className="grid gap-[clamp(12px,1.2vw,18px)] sm:grid-cols-2 md:col-span-2 lg:col-span-12 lg:grid-cols-6" data-covers="3.2:1 3.2:2">
          <KpiTile
            label={line ? `Net production, Line ${line}` : "Net production, all five lines"}
            value={<AnimNum value={cur.net} format={fmt} />}
            unit={unitLabel}
            delta={kpiDelta("net")}
            spark={trendOf("net")}
            onClick={() => setMetric("net")}
            selected={metric === "net"}
            covers="3.2:2 3.2:3"
            className="sm:col-span-2"
          />
          <KpiTile
            label="Utilisation"
            value={<AnimNum value={cur.util} format={(v) => num(v, 1)} />}
            unit="%"
            delta={kpiDelta("util")}
            target={{ pct: cur.util, label: `of ${fmt(cur.cap)} ${unitLabel} installed` }}
            onClick={() => setMetric("util")}
            selected={metric === "util"}
            covers="3.2:5 3.2:6"
            className="lg:col-span-2"
          />
          <KpiTile
            label="Yield"
            value={<AnimNum value={cur.yield} format={(v) => num(v, 1)} />}
            unit="%"
            delta={kpiDelta("yield")}
            spark={trendOf("yield")}
            status={cur.yield >= 95 ? { tone: "good", text: "At 95% or more" } : { tone: "warn", text: "Under 95%" }}
            onClick={() => setMetric("yield")}
            selected={metric === "yield"}
            covers="3.2:9"
            className="lg:col-span-2"
          />
          <KpiTile
            label="Loss"
            value={<AnimNum value={cur.loss} format={fmt} />}
            unit={unitLabel}
            delta={kpiDelta("loss")}
            spark={trendOf("loss")}
            sparkColor="var(--color-flake)"
            status={{ tone: "neutral", text: `${num((cur.loss / cur.input) * 100, 1)}% of input` }}
            onClick={() => setMetric("loss")}
            selected={metric === "loss"}
            covers="3.2:11 3.2:12"
            className="lg:col-span-3"
          />
          <KpiTile
            label="Grade 2 share"
            value={<AnimNum value={(cur.g2 / cur.net) * 100} format={(v) => num(v, 1)} />}
            unit="%"
            delta={kpiDelta("g2share")}
            spark={trendOf("g2share")}
            sparkColor={SERIES.grade2}
            status={{ tone: "neutral", text: `${fmt(cur.g2)} ${unitLabel}` }}
            onClick={() => setMetric("g2share")}
            selected={metric === "g2share"}
            covers="3.2:16 3.2:18"
            className="sm:col-span-2 lg:col-span-3"
          />
        </div>

        {/* the month, for the measure picked */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title={`${m.label} by day, ${scopeShort}`}
          sub={`1 to ${DAYS} ${DAY.month}. Click a day to show it everywhere.`}
          info={`The measure picked in the tiles above, for each day of the month so far. ${
            m.id === "yield" ? "Yield is net output over material put in." : m.id === "util" ? "Utilisation is net output over installed capacity." : m.id === "g2share" ? "Grade 2 share is Grade 2 over net output." : "Net production is Grade 1 plus Grade 2; loss is input less everything that came out."
          } Click a tile to change the measure.`}
          covers="3.2:2 3.2:9 3.2:20"
          table={
            <DataTable
              caption={`${m.label} by day`}
              rowKey={(r) => String(r.i)}
              rows={trend.map((v, i) => ({ i, v }))}
              maxHeight={260}
              columns={[
                { key: "i", label: "Day", render: (r) => dayName(r.i), sort: (r) => r.i },
                { key: "v", label: m.label, align: "right", render: (r) => (mIsQty ? `${fmt(r.v)} ${unitLabel}` : `${num(r.v, 1)}%`), sort: (r) => r.v },
              ]}
            />
          }
          csv={{
            name: `${m.id}-by-day-${scopeShort.replace(" ", "-").toLowerCase()}`,
            headers: ["Day", mIsQty ? `${m.label} (${unitLabel})` : `${m.label} (%)`],
            rows: trend.map((v, i) => [dayName(i), mIsQty ? r1(v * k) : v]),
          }}
        >
          <DayLine
            ariaLabel={`${m.label} per day this month`}
            unit={mIsQty ? unitLabel : "%"}
            format={(v) => (mIsQty ? fmt(v) : num(v, 1))}
            values={trend}
            labels={trend.map((_, i) => String(i + 1))}
            notes={trend.map((_, i) => dayName(i))}
            selected={isDay ? day : null}
            onSelect={pickDay}
            reference={m.id === "net" ? { value: line ? LINES[line - 1].capacity : PLANT.capacity, label: "Installed capacity" } : undefined}
          />
        </Widget>

        {/* what changed */}
        <Widget
          className="lg:col-span-4"
          title={isDay ? "What changed since the day before" : "The month so far"}
          sub={`${scopeName}, ${when}`}
          info="The day picked set against the day before it, for the lines in view. The biggest mover is the line whose output changed most."
        >
          <div aria-live="polite">
            {isDay ? (
              prev && mover ? (
                <ul className="divide-y divide-line-2">
                  {[
                    ["Net production", <Delta key="n" diff={(cur.net - prev.net) * k} unit={` ${unitLabel}`} />],
                    ["Yield", <Delta key="y" diff={cur.yield - prev.yield} unit=" pts" />],
                    ["Loss", <Delta key="l" diff={(cur.loss - prev.loss) * k} unit={` ${unitLabel}`} upIsGood={false} />],
                    ["Utilisation", <Delta key="u" diff={cur.util - prev.util} unit=" pts" />],
                  ].map(([a, b]) => (
                    <li key={a as string} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <span className="text-ink-2">{a}</span>
                      {b}
                    </li>
                  ))}
                  {!line ? (
                    <li className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <span className="text-ink-2">
                        Biggest mover: <strong className="text-ink">{mover.name}</strong>
                      </span>
                      <Delta diff={mover.d * k} unit={` ${unitLabel}`} />
                    </li>
                  ) : null}
                </ul>
              ) : (
                <p className="t-small text-ink-3">The first day of the month has no day before it.</p>
              )
            ) : (
              <ul className="divide-y divide-line-2">
                {(() => {
                  const nets = BY_DAY.map((d) => (line ? d[line - 1] : sum(d)).net);
                  const best = nets.indexOf(Math.max(...nets));
                  const worst = nets.indexOf(Math.min(...nets));
                  return [
                    ["Best day", `${dayName(best)}, ${fmt(nets[best])} ${unitLabel}`],
                    ["Lowest day", `${dayName(worst)}, ${fmt(nets[worst])} ${unitLabel}`],
                    ["Daily average", `${fmt(cur.net / DAYS)} ${unitLabel}`],
                    ["Yield, month", `${num(cur.yield, 1)}%`],
                  ].map(([a, b]) => (
                    <li key={a} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <span className="text-ink-2">{a}</span>
                      <span className="font-semibold text-ink t-num">{b}</span>
                    </li>
                  ));
                })()}
              </ul>
            )}
            {!isDay ? <p className="mt-2 t-micro text-ink-3">Monthly yield is total output over total input, never an average of daily figures.</p> : null}
          </div>
        </Widget>

        {/* daily production by line */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Daily production by line"
          sub={`${unitLabel}. Dashed line: installed capacity. Click a day to pick it.`}
          info="Each column is one day, split by line, so the plant total and each line's share show together. Switch lines on and off with the legend. Click a column to show that day across the page."
          covers="3.2:1 3.2:3"
          table={
            <DataTable
              caption="Daily production by line"
              rowKey={(r) => String(r.i)}
              maxHeight={260}
              rows={dayLabels.map((_, i) => ({ i }))}
              columns={[
                { key: "i", label: "Day", render: (r) => dayName(r.i), sort: (r) => r.i },
                ...stack.map((s) => ({ key: s.name, label: s.name, align: "right" as const, render: (r: { i: number }) => fmtScaled(s.values[r.i]), sort: (r: { i: number }) => s.values[r.i] })),
              ]}
            />
          }
          csv={{
            name: "daily-production-by-line",
            headers: ["Day", ...stack.map((s) => `${s.name} (${unitLabel})`)],
            rows: dayLabels.map((_, i) => [dayName(i), ...stack.map((s) => s.values[i])]),
          }}
        >
          <StackedColumns
            caption="Net production per day, by line"
            labels={dayLabels}
            series={stack}
            unit={` ${unitLabel}`}
            height={240}
            target={{ value: (line ? LINES[line - 1].capacity : PLANT.capacity) * k, label: "Installed capacity" }}
            selected={isDay ? day : null}
            onSelect={(i) => {
              if (i != null) pickDay(i);
            }}
            tickEvery={2}
          />
        </Widget>

        {/* grade mix donut */}
        <Widget
          className="lg:col-span-4"
          title="Grade mix"
          sub={`${scopeName}, ${when}`}
          info="What the output was made of: Grade 1, Grade 2 and material sent back to be reprocessed. Net production counts Grade 1 and Grade 2 only. Click a grade to pick it out in the grade mix by line."
          covers="3.2:15 3.2:16 3.2:17"
          csv={{
            name: "grade-mix",
            headers: ["Grade", unitLabel],
            rows: [
              ["Grade 1", r1(cur.g1 * k)],
              ["Grade 2", r1(cur.g2 * k)],
              ["Reprocessed", r1(cur.reprocess * k)],
            ],
          }}
        >
          <Donut
            parts={[
              { name: "Grade 1", value: cur.g1, color: SERIES.grade1 },
              { name: "Grade 2", value: cur.g2, color: SERIES.grade2 },
              { name: "Reprocessed", value: cur.reprocess, color: SERIES.reprocessed },
            ]}
            unit={` ${unitLabel}`}
            format={fmt}
            centerLabel="All output"
            size={160}
            selected={grade}
            onSelect={setGrade}
          />
        </Widget>

        {/* yield heatmap */}
        <Widget
          className="md:col-span-2 lg:col-span-7"
          title="Yield by line and day"
          sub="Per cent. Darker is higher. Click a cell to pick that line and day."
          info="Each cell is one line on one day: net output over material put in. Pale cells are the weak days. Line 3 runs palest most days."
          covers="3.2:10 3.2:14"
          table={
            <DataTable
              caption="Yield by line and day"
              rowKey={(r) => String(r.i)}
              maxHeight={260}
              rows={dayLabels.map((_, i) => ({ i }))}
              columns={[
                { key: "i", label: "Day", render: (r) => dayName(r.i), sort: (r) => r.i },
                ...LINES.map((l) => ({ key: l.name, label: l.name, align: "right" as const, render: (r: { i: number }) => `${num(yieldGrid[l.id - 1][r.i], 1)}%`, sort: (r: { i: number }) => yieldGrid[l.id - 1][r.i] })),
              ]}
            />
          }
          csv={{
            name: "yield-by-line-and-day",
            headers: ["Line", ...dayLabels.map((_, i) => dayName(i))],
            rows: LINES.map((l) => [l.name, ...yieldGrid[l.id - 1]]),
          }}
        >
          <Heatmap
            caption="Yield by line and day"
            rows={LINES.map((l) => l.name)}
            cols={dayLabels}
            values={yieldGrid}
            format={(v) => num(v, 1)}
            unit="%"
            selected={isDay && line ? { r: line - 1, c: day } : null}
            onSelect={(cell) => {
              if (!cell) return setLine(null);
              setLine(cell.r + 1);
              pickDay(cell.c);
            }}
          />
          <ul className="mt-4 grid grid-cols-2 gap-2 border-t border-line-2 pt-3 sm:grid-cols-5" aria-label="Yield for the month, by line">
            {LINES.map((l) => {
              const y = sum(BY_DAY.map((d) => d[l.id - 1])).yield;
              const low = y === monthLow;
              const on = line === l.id;
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleLine(l.id)}
                    className={"w-full rounded-[10px] border px-3 py-2 text-left transition-colors " + (on ? "border-ink bg-paper" : "border-line-2 hover:border-ink-3")}
                  >
                    <span className="block t-micro text-ink-3">{l.name}, month</span>
                    <span className="block font-semibold text-ink t-num">{num(y, 1)}%</span>
                    {low ? (
                      <span className="mt-0.5 inline-flex items-center gap-1 t-micro font-semibold text-warn-ink">
                        <Icon name="alert" size={12} /> Lowest
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </Widget>

        {/* waterfall */}
        <Widget
          className="md:col-span-2 lg:col-span-5"
          title={`Where the input went, ${scopeShort}`}
          sub={`${unitLabel}, ${when}`}
          info="Starts from the material put in, then takes out what became Grade 1, Grade 2, reprocess and loss. Loss is input less everything that came out."
          covers="3.2:11 3.2:12 3.2:13 3.2:17"
          csv={{
            name: "input-to-output",
            headers: ["Step", unitLabel],
            rows: [
              ["Input", r1(cur.input * k)],
              ["Grade 1", r1(cur.g1 * k)],
              ["Grade 2", r1(cur.g2 * k)],
              ["Reprocessed", r1(cur.reprocess * k)],
              ["Loss", r1(cur.loss * k)],
            ],
          }}
        >
          <Waterfall
            caption={`${scopeName}: input split into output and loss`}
            unit={` ${unitLabel}`}
            format={fmtScaled}
            height={230}
            steps={[
              { label: "Input", value: r1(cur.input * k), kind: "total" },
              { label: "Grade 1", value: -r1(cur.g1 * k), kind: "delta" },
              { label: "Grade 2", value: -r1(cur.g2 * k), kind: "delta" },
              { label: "Reprocess", value: -r1(cur.reprocess * k), kind: "delta" },
              { label: "Loss", value: -r1(cur.loss * k), kind: "delta" },
            ]}
          />
          <p className="mt-3 t-small text-ink-2 t-num">
            {fmt(cur.input)} in = {fmt(cur.g1)} + {fmt(cur.g2)} + {fmt(cur.reprocess)} + {fmt(cur.loss)}
          </p>
        </Widget>

        {/* bullets: each line against capacity */}
        <Widget
          className="md:col-span-2 lg:col-span-7"
          title="Each line against its capacity"
          sub={`${unitLabel}. The black tick is installed capacity. Click a line to see only that line.`}
          info="The bar is what the line made; the tick is what it could make at full capacity. Utilisation is one over the other."
          covers="3.2:1 3.2:3 3.2:4 3.2:5"
          csv={{
            name: "lines-against-capacity",
            headers: ["Line", `Net (${unitLabel})`, `Capacity (${unitLabel})`, "Utilisation %"],
            rows: lines.map((l) => [l.name, r1(l.net * k), r1(l.cap * k), l.util]),
          }}
        >
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
            {lines.map((l) => {
              const on = line === l.id;
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleLine(l.id)}
                    className={"block w-full rounded-[10px] p-2 text-left transition-[background-color,opacity] hover:bg-paper " + (on ? "bg-paper " : "") + (line && !on ? "opacity-40" : "")}
                  >
                    <Bullet
                      label={
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <span className="size-2.5 rounded-[3px]" style={{ background: LINE_COLOR[l.id] }} />
                          {l.name}
                        </span>
                      }
                      value={l.net * k}
                      target={l.cap * k}
                      max={l.cap * k * 1.05}
                      unit={` ${unitLabel}`}
                      format={fmtScaled}
                      note={`${num(l.util, 1)}% of capacity used`}
                      judge={false}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </Widget>

        {/* capacity not used */}
        <Widget
          className="lg:col-span-5"
          title="Capacity not used"
          sub={`${unitLabel} the lines could have made but did not`}
          info="Installed capacity less net production, line by line. Click a line to see only that line."
          covers="3.2:5 3.2:11"
        >
          <p className="font-[family-name:var(--font-heading)] text-[2.2rem] leading-none font-bold text-ink">
            <AnimNum value={line ? gap[line - 1].lost : lostTotal} format={fmt} /> <span className="text-base font-medium text-ink-3">{unitLabel}</span>
          </p>
          <p className="mt-2 t-small text-ink-3">
            {line ? `Line ${line}, against ${fmt(gap[line - 1].cap)} ${unitLabel} installed` : `Across five lines, against ${fmt(cur.cap)} ${unitLabel} installed`}
          </p>
          <div className="mt-4">
            <BarListGap gap={gap} fmt={fmt} unitLabel={unitLabel} line={line} toggleLine={toggleLine} />
          </div>
        </Widget>

        {/* yield dot strip */}
        <Widget
          className="lg:col-span-6"
          title="Yield by line"
          sub={`Per cent, ${when}. Dashed line: plant yield. Click a line.`}
          info="Each dot is a line's yield. The scale is zoomed in, because yields sit close together. The lowest line is marked."
          covers="3.2:10 3.2:14"
        >
          <DotRows
            ariaLabel="Yield per line"
            unit="%"
            format={(v) => num(v, 1)}
            reference={{ value: sum(lines).yield, label: "Plant yield" }}
            selected={line ? `Line ${line}` : null}
            onSelect={(lbl) => toggleLine(Number(lbl.replace("Line ", "")))}
            rows={lines.map((l) => ({ label: l.name, value: l.yield, flag: l.yield === minYield ? "Lowest" : undefined }))}
          />
          <p className="mt-3 flex items-center gap-2 t-small text-ink-2">
            <Icon name="alert" size={15} className="shrink-0 text-warn-ink" />
            <span>
              Lowest yield is <strong className="text-ink">{lowLine.name}</strong> at {num(lowLine.yield, 1)}%.
            </span>
          </p>
        </Widget>

        {/* grade mix by line */}
        <Widget
          className="lg:col-span-6"
          title="Grade mix by line"
          sub={`Share of output, ${when}. Click a line to focus it.`}
          info="Grade 1, Grade 2 and reprocess as a share of each line's output. Pick a grade in the donut to pick it out here."
          covers="3.2:15 3.2:16 3.2:17 3.2:18 3.2:19"
        >
          <p className="mb-2 t-small text-ink-2">{line ? `Line ${line}` : "Plant"}</p>
          <SegmentedBar ariaLabel={`${scopeName} grade mix`} format={(v) => `${num(v, 1)}%`} parts={mixParts(cur)} />
          <ul className="mt-5 space-y-1">
            {lines.map((l) => {
              const t = l.g1 + l.g2 + l.reprocess;
              const on = line === l.id;
              const seg = (g: string) => (grade && grade !== g ? 0.25 : 1);
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleLine(l.id)}
                    className={
                      "grid w-full items-center gap-x-4 gap-y-1 rounded-[10px] px-2 py-2 text-left transition-[background-color,opacity] sm:grid-cols-[4.5rem_1fr_minmax(9rem,auto)] " +
                      (on ? "bg-paper " : "hover:bg-paper ") +
                      (line && !on ? "opacity-40" : "")
                    }
                  >
                    <span className="font-semibold text-ink">{l.name}</span>
                    <span className="flex h-3.5 overflow-hidden rounded-full" aria-hidden>
                      <span style={{ width: `${(l.g1 / t) * 100}%`, background: SERIES.grade1, opacity: seg("Grade 1") }} />
                      <span className="border-l-2 border-card" style={{ width: `${(l.g2 / t) * 100}%`, background: SERIES.grade2, opacity: seg("Grade 2") }} />
                      <span className="border-l-2 border-card" style={{ width: `${(l.reprocess / t) * 100}%`, background: SERIES.reprocessed, opacity: seg("Reprocessed") }} />
                    </span>
                    <span className="t-small text-ink-2 t-num">
                      G1 {fmt(l.g1)}, G2 {fmt(l.g2)}, Rep {fmt(l.reprocess)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Widget>

        {/* compare two lines */}
        <Widget className="lg:col-span-4" title="Compare two lines" sub={`Pick any two. ${isDay ? dayName(day) : "Month to date"}.`} info="Two lines side by side. A tick marks the better of the two on each measure." covers="3.2:14">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {(
              [
                [cmpA, setCmpA],
                [cmpB, setCmpB],
              ] as const
            ).map(([v, set], i) => (
              <label key={i} className="flex items-center gap-2">
                <span className="sr-only">Line {i + 1} to compare</span>
                <select value={v} onChange={(e) => set(Number(e.target.value))} className="h-10 rounded-[10px] border border-line bg-card px-3 font-semibold text-ink">
                  {LINES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
                {i === 0 ? <span className="text-ink-3">and</span> : null}
              </label>
            ))}
          </div>
          <table className="w-full text-left t-small t-num">
            <thead>
              <tr className="border-b border-line text-ink-3">
                <th className="py-2 font-medium">Measure</th>
                <th className="py-2 text-right font-medium">{A.name}</th>
                <th className="py-2 text-right font-medium">{B.name}</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Net production", A.net, B.net, true, fmt, ` ${unitLabel}`],
                  ["Utilisation", A.util, B.util, true, (v: number) => num(v, 1), "%"],
                  ["Yield", A.yield, B.yield, true, (v: number) => num(v, 1), "%"],
                  ["Loss", A.loss, B.loss, false, fmt, ` ${unitLabel}`],
                ] as const
              ).map(([name, a, b, upGood, f, u]) => {
                const aWins = upGood ? a > b : a < b;
                const bWins = upGood ? b > a : b < a;
                return (
                  <tr key={name} className="border-b border-line-2 last:border-b-0">
                    <td className="py-2.5 text-ink-2">{name}</td>
                    <td className="py-2.5 text-right font-semibold text-ink">
                      {aWins ? <Icon name="check" size={14} className="mr-1 inline text-[var(--color-pet)]" aria-label="Better" /> : null}
                      {f(a)}
                      {u}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-ink">
                      {bWins ? <Icon name="check" size={14} className="mr-1 inline text-[var(--color-pet)]" aria-label="Better" /> : null}
                      {f(b)}
                      {u}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Widget>

        {/* material used by line */}
        <Widget
          className="lg:col-span-4"
          title="Material used by line"
          sub={`${unitLabel}. The plant's flakes, chips and additives split by each line's input.`}
          info="The plant's material use split across lines in proportion to what each line put in. Click a row to see only that line."
          covers="3.2:7 3.2:8"
          csv={{
            name: "material-used-by-line",
            headers: ["Line", `Flakes (${unitLabel})`, `Chips (${unitLabel})`, `Additives (${unitLabel})`],
            rows: material.map((r) => [r.name, r1(r.flakes * k), r1(r.chips * k), r1(r.adds * k)]),
          }}
        >
          <DataTable
            caption="Material used by line"
            rowKey={(r) => String(r.id)}
            rows={material}
            onRowClick={(r) => toggleLine(r.id)}
            selectedKey={line ? String(line) : null}
            columns={[
              { key: "name", label: "Line", sort: (r) => r.id },
              { key: "flakes", label: "Flakes", align: "right", render: (r) => fmt(r.flakes), sort: (r) => r.flakes },
              { key: "chips", label: "Chips", align: "right", render: (r) => fmt(r.chips), sort: (r) => r.chips },
              { key: "adds", label: "Additives", align: "right", render: (r) => fmt(r.adds), sort: (r) => r.adds },
            ]}
          />
        </Widget>

        {/* grade mix history */}
        <Widget
          className="md:col-span-2 lg:col-span-4"
          title="Grade mix over six months"
          sub="Plant, share of output"
          info="Grade 2 and reprocess as a share of plant output, month by month. Both have fallen as Grade 1 rose."
          covers="3.2:20"
          csv={{
            name: "grade-mix-six-months",
            headers: ["Month", "Grade 1 %", "Grade 2 %", "Reprocessed %"],
            rows: MIX_MONTHS.map((mo, i) => [mo, MIX_G1[i], MIX_G2[i], MIX_RP[i]]),
          }}
        >
          <LineChart
            ariaLabel="Grade 2 and reprocessed share by month"
            unit="%"
            height={170}
            min={0}
            labels={MIX_MONTHS}
            format={(v) => num(v, 1)}
            series={[
              { name: "Grade 2", color: SERIES.grade2, values: MIX_G2 },
              { name: "Reprocessed", color: SERIES.reprocessed, values: MIX_RP },
            ]}
          />
          <p className="mt-3 t-small text-ink-3">
            Grade 1 rose from {num(MIX_G1[0], 1)}% to {num(MIX_G1[5], 1)}% over the same months.
          </p>
        </Widget>

        {/* every line, every day */}
        <Widget
          className="md:col-span-2 lg:col-span-12"
          title="Every line, every day"
          sub={`${line ? `Line ${line}` : "All lines"}, 1 to ${DAYS} ${DAY.month}, ${unitLabel}. Click a row to pick that line and day.`}
          info="The rows behind every chart on this page: one row per line per day. Search by day or line, sort any column, or download the lot."
          csv={{
            name: "production-line-days",
            headers: ["Day", "Line", ...rowCols.slice(2).map((c) => (["util", "yield"].includes(c.key) ? `${c.label} %` : `${c.label} (${unitLabel})`))],
            rows: rows.map((r) => [dayName(r.d), r.name, r1(r.net * k), r1(r.g1 * k), r1(r.g2 * k), r1(r.reprocess * k), r1(r.loss * k), r1(r.input * k), r.util, r.yield]),
          }}
        >
          <DataTable
            caption="Production by line and day"
            columns={rowCols}
            rows={rows}
            rowKey={(r) => r.key}
            search={(r) => `${dayName(r.d)} ${r.name}`}
            pageSize={10}
            selectedKey={isDay ? `${day}-${line ?? ""}` : null}
            onRowClick={(r) => {
              setLine(r.line);
              pickDay(r.d);
            }}
          />
        </Widget>
      </WidgetGrid>
    </ConsolePage>
  );
}

function BarListGap({
  gap,
  fmt,
  unitLabel,
  line,
  toggleLine,
}: {
  gap: { id: number; name: string; lost: number }[];
  fmt: (v: number) => string;
  unitLabel: string;
  line: number | null;
  toggleLine: (id: number) => void;
}) {
  return (
    <BarList
      ariaLabel="Capacity not used per line"
      unit={unitLabel}
      format={fmt}
      color="#a9b8b1"
      labelWidth="4.5em"
      selected={line ? `Line ${line}` : null}
      onSelect={(lbl) => toggleLine(Number(lbl.replace("Line ", "")))}
      data={gap.map((l) => ({ label: l.name, value: l.lost }))}
    />
  );
}
