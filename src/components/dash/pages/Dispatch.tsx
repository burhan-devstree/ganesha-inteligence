"use client";

import { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { DAY, DAY_LABELS, DISPATCH, DISPATCH_DAILY, DISPATCHES, type DispatchRow } from "@/content/sample";
import { BarList, num } from "@/components/charts";
import { AlarmList, Bullet, Donut, Heatmap, StackedColumns, type Alarm } from "@/components/console/charts";
import { ConsolePage, DataTable, KpiTile, ToolbarGroup, Widget, WidgetGrid, type Column } from "@/components/console/Widget";
import { Money, useSeesValues } from "@/components/page/AppFrame";
import { Storyboard } from "@/components/page/Storyboard";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import {
  AVG_DAY,
  AVG_PRICE,
  Chain,
  FILTER_KINDS,
  FILTER_NAME,
  FREIGHT_AVG,
  FREIGHT_PER_MT_DAILY,
  FREIGHT_RATE,
  GATE_OUT,
  LAST,
  LATE_AFTER,
  ON_TIME_DAILY,
  PLANNED,
  REGION_COLOR,
  REGION_DAILY,
  REGIONS,
  Routes,
  STATE_COLOR,
  STEPS,
  TRUCKS_DAILY,
  TRUCKS_MTD,
  TruckTimeline,
  VALUE_DAILY,
  cr,
  freightOf,
  group,
  inrFull,
  isLate,
  lateBy,
  passes,
  uniq,
  valueOf,
  type FilterKind,
  type Filters,
  type Region,
} from "./dispatch-widgets";

type Unit = "mt" | "kg";
type ValueUnit = "inr" | "cr";

function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex items-start gap-2 t-small text-ink-3">
      <Icon name="hand" size={15} className="mt-0.5 shrink-0" />
      {children}
    </p>
  );
}

const selectCls =
  "h-9 max-w-[13rem] min-w-0 rounded-[8px] border border-line bg-card pr-7 pl-2.5 t-small text-ink focus-visible:outline-2 focus-visible:outline-[var(--color-pet)]";

function FilterSelect({ kind, value, onChange }: { kind: FilterKind; value: string; onChange: (v: string) => void }) {
  return (
    <ToolbarGroup label={FILTER_NAME[kind]}>
      <select aria-label={`Filter by ${FILTER_NAME[kind].toLowerCase()}`} value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
        <option value="">All</option>
        {uniq(kind).map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    </ToolbarGroup>
  );
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function Dispatch() {
  const [unit, setUnit] = useState<Unit>("mt");
  const [money, setMoney] = useState<ValueUnit>("cr");
  const [period, setPeriod] = useState<"day" | "mtd">("day");
  const [filters, setFilters] = useState<Filters>({});
  const [picked, setPicked] = useState<string>(DISPATCHES[0].no);
  const [dayIdx, setDayIdx] = useState<number | null>(null);
  const [donutBy, setDonutBy] = useState<"state" | "region">("state");
  const [showFilters, setShowFilters] = useState(false);
  const sees = useSeesValues();

  const active = FILTER_KINDS.filter((k) => filters[k]);
  const filtered = active.length > 0;
  const rows = useMemo(() => DISPATCHES.filter((d) => passes(d, filters)), [filters]);
  const rowsBut = (k: FilterKind) => DISPATCHES.filter((d) => passes(d, filters, k));
  const row = DISPATCHES.find((d) => d.no === picked)!;
  const day = period === "day" || filtered;

  const q = (mt: number) => (unit === "mt" ? `${num(mt, mt % 1 ? 1 : 0)} MT` : `${num(mt * 1000)} kg`);
  const v = (rupees: number) => (money === "cr" ? cr(rupees) : inrFull(rupees));
  const qFmt = (mt: number) => (unit === "mt" ? num(mt, mt % 1 ? 1 : 0) : num(mt * 1000));
  const unitLabel = unit === "mt" ? "MT" : "kg";
  const scale = (mt: number) => (unit === "mt" ? mt : mt * 1000);

  const setFilter = (kind: FilterKind, value: string | null) => {
    const next = { ...filters, [kind]: value || undefined };
    setFilters(next);
    if (value) {
      setPeriod("day");
      const first = DISPATCHES.find((d) => passes(d, next));
      if (first) setPicked(first.no);
    }
  };
  const toggle = (kind: FilterKind, value: string) => setFilter(kind, filters[kind] === value ? null : value);
  const clearAll = () => setFilters({});

  const mt = sum(rows.map((r) => r.mt));
  const value = sum(rows.map(valueOf));
  const freight = sum(rows.map(freightOf));
  const late = rows.filter(isLate);
  const onTime = rows.length - late.length;

  const prev = LAST - 1;
  const cmp = (a: number, b: number, fmt: (x: number) => string, word = "on the day before") =>
    a === b
      ? { text: `Same as ${word.replace("on ", "")}`, dir: "flat" as const, tone: "neutral" as const }
      : { text: `${a > b ? "Up" : "Down"} ${fmt(Math.abs(a - b))} ${word}`, dir: a > b ? ("up" as const) : ("down" as const), tone: "neutral" as const };

  /* ------------------------------------------------------- derived views */

  const dayRows = DISPATCH_DAILY.map((t, i) => ({
    i,
    day: DAY_LABELS[i],
    total: t,
    West: REGION_DAILY.West[i],
    North: REGION_DAILY.North[i],
    South: REGION_DAILY.South[i],
    trucks: TRUCKS_DAILY[i],
  }));

  const shownDay = dayIdx ?? LAST;
  const dayMt = DISPATCH_DAILY[shownDay];
  const isSample = shownDay === LAST;

  // donut: the day's trucks (or the month, estimated), leaving out its own filter so the pick stays visible
  const monthRegion = Object.fromEntries(REGIONS.map((r) => [r, sum(REGION_DAILY[r])])) as Record<Region, number>;
  const donutParts = (() => {
    if (day) {
      const base = rowsBut(donutBy);
      return group(base, (d) => d[donutBy]).map((g) => ({
        name: g.label,
        value: scale(g.value),
        color: donutBy === "state" ? STATE_COLOR[g.label] : REGION_COLOR[g.label as Region],
      }));
    }
    if (donutBy === "region") return REGIONS.map((r) => ({ name: r, value: scale(Math.round(monthRegion[r])), color: REGION_COLOR[r] }));
    // states: the month's region total split by each state's share of its region on the sample day
    return group(DISPATCHES, (d) => d.state, (d) => d.region).map((s) => {
      const reg = s.sub as Region;
      const regDay = sum(DISPATCHES.filter((d) => d.region === reg).map((d) => d.mt));
      return { name: s.label, value: scale(Math.round((monthRegion[reg] * s.value) / regDay)), color: STATE_COLOR[s.label] };
    });
  })();

  const transporters = group(rowsBut("transporter"), (d) => d.transporter).map((t) => ({
    ...t,
    rate: FREIGHT_RATE[t.label],
    freight: t.value * FREIGHT_RATE[t.label],
  }));

  const alarms: Alarm[] = [
    ...late
      .sort((a, b) => lateBy(b) - lateBy(a))
      .map<Alarm>((d) => ({
        tone: lateBy(d) >= 45 ? "bad" : "warn",
        title: `${d.no} left ${lateBy(d)} min late`,
        detail: `${d.customer} to ${d.state}, ${d.transporter}. Planned ${PLANNED[d.no]}, out ${GATE_OUT[d.no]}`,
        time: GATE_OUT[d.no],
      })),
    ...transporters
      .filter((t) => t.rate > FREIGHT_AVG)
      .sort((a, b) => b.rate - a.rate)
      .map<Alarm>((t) => ({
        tone: "warn",
        title: `${t.label} above the freight average`,
        detail: (
          <Money>
            ₹{num(t.rate)} per MT against ₹{num(FREIGHT_AVG)}, {Math.round(((t.rate - FREIGHT_AVG) / FREIGHT_AVG) * 100)}% more
          </Money>
        ),
      })),
    {
      tone: "ok",
      title: `Every truck has its invoice linked`,
      detail: `${rows.length} of ${rows.length} dispatches matched to a Dynamics 365 invoice`,
    },
    {
      tone: DISPATCH_DAILY[LAST] >= AVG_DAY ? "ok" : "warn",
      title: "Day's dispatch at the month's daily average",
      detail: `${q(DISPATCH_DAILY[LAST])} against an average of ${q(AVG_DAY)}`,
    },
  ];

  /* ------------------------------------------------------------- table */

  const columns: Column<DispatchRow>[] = [
    {
      key: "no",
      label: "Dispatch",
      sort: (r) => GATE_OUT[r.no],
      render: (r) => (
        <span>
          <span className="block font-semibold">{r.no}</span>
          <span className="block t-micro text-ink-3">Out {GATE_OUT[r.no]}</span>
        </span>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      sort: (r) => r.customer,
      render: (r) => (
        <span>
          <span className="block">{r.customer}</span>
          <span className="block t-micro text-ink-3">{r.state}</span>
        </span>
      ),
    },
    {
      key: "product",
      label: "Product",
      sort: (r) => r.product,
      render: (r) => (
        <span>
          <span className="block">{r.product}</span>
          <span className="block t-micro text-ink-3">{r.grade}</span>
        </span>
      ),
    },
    { key: "mt", label: "Quantity", align: "right", sort: (r) => r.mt, render: (r) => q(r.mt) },
    {
      key: "truck",
      label: "Truck",
      sort: (r) => r.transporter,
      render: (r) => (
        <span>
          <span className="block whitespace-nowrap">{r.truck}</span>
          <span className="block t-micro text-ink-3">{r.transporter}</span>
        </span>
      ),
    },
    { key: "freight", label: "Freight", align: "right", sort: (r) => freightOf(r), render: (r) => <Money>{inrFull(freightOf(r))}</Money> },
    {
      key: "invoice",
      label: "Invoice",
      sort: (r) => valueOf(r),
      render: (r) => (
        <span>
          <span className="block whitespace-nowrap">{r.invoice}</span>
          <span className="block t-micro text-ink-3">
            <Money>{v(valueOf(r))}</Money>
          </span>
        </span>
      ),
    },
    {
      key: "status",
      label: "Gate-out",
      sort: (r) => lateBy(r),
      render: (r) =>
        isLate(r) ? (
          <span className="inline-flex items-center gap-1 font-semibold whitespace-nowrap text-[var(--color-warn-ink)]">
            <Icon name="clock" size={13} />
            Late {lateBy(r)} min
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 whitespace-nowrap text-[var(--color-good-ink)]">
            <Icon name="check" size={13} />
            On time
          </span>
        ),
    },
  ];
  const tableCsv = {
    name: "dispatches-25-nov",
    headers: ["Dispatch", "Gate-out", "Planned", "Customer", "State", "Region", "Product", "Grade", "Quantity MT", "Truck", "Transporter", ...(sees ? ["Freight INR", "Invoice", "Value INR"] : ["Invoice"])],
    rows: rows.map((r) => [
      r.no,
      GATE_OUT[r.no],
      PLANNED[r.no],
      r.customer,
      r.state,
      r.region,
      r.product,
      r.grade,
      r.mt,
      r.truck,
      r.transporter,
      ...(sees ? [freightOf(r), r.invoice, valueOf(r)] : [r.invoice]),
    ]),
  };

  const openTruck = (no: string) => {
    setPicked(no);
    document.getElementById("follow-sale")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  /* ----------------------------------------------------------- toolbar */

  const toolbar = (
    <>
      <ToolbarGroup label="Period">
        <Segmented
          size="sm"
          label="Period"
          value={day ? "day" : "mtd"}
          onChange={(p) => {
            setPeriod(p);
            if (p === "mtd") clearAll();
          }}
          options={[
            { value: "day", label: `Sample day, ${DAY.productionShort}` },
            { value: "mtd", label: "Month to date" },
          ]}
        />
      </ToolbarGroup>
      <ToolbarGroup label="Quantity">
        <Segmented
          size="sm"
          label="Quantity unit"
          value={unit}
          onChange={setUnit}
          options={[
            { value: "mt", label: "MT" },
            { value: "kg", label: "kg" },
          ]}
        />
      </ToolbarGroup>
      {sees ? (
        <ToolbarGroup label="Value">
          <Segmented
            size="sm"
            label="Value unit"
            value={money}
            onChange={setMoney}
            options={[
              { value: "cr", label: "Crore" },
              { value: "inr", label: "INR" },
            ]}
          />
        </ToolbarGroup>
      ) : null}
      <span className="hidden h-6 w-px bg-line lg:block" aria-hidden />
      <button
        type="button"
        aria-expanded={showFilters}
        onClick={() => setShowFilters((x) => !x)}
        className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line px-3 t-small font-semibold text-ink md:hidden"
      >
        <Icon name="filter" size={14} />
        {showFilters ? "Hide filters" : `Show filters${active.length ? ` (${active.length})` : ""}`}
      </button>
      <div className={(showFilters ? "flex" : "hidden") + " basis-full flex-wrap items-center gap-x-3 gap-y-2 md:flex md:basis-auto"}>
        {(["state", "customer", "product", "transporter"] as FilterKind[]).map((k) => (
          <FilterSelect key={k} kind={k} value={filters[k] ?? ""} onChange={(val) => setFilter(k, val || null)} />
        ))}
      </div>
      {filtered ? (
        <div className="flex basis-full flex-wrap items-center gap-2" role="status">
          <span className="t-small text-ink-2">
            Showing <b className="t-num">{rows.length}</b> {rows.length === 1 ? "truck" : "trucks"}, <b className="t-num">{q(mt)}</b>
          </span>
          {active.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k, null)}
              aria-label={`Remove the filter ${FILTER_NAME[k]}: ${filters[k]}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 t-small font-medium text-white hover:bg-ink-2"
            >
              <Icon name="filter" size={13} />
              {FILTER_NAME[k]}: {filters[k]}
              <Icon name="x" size={13} />
            </button>
          ))}
          <button type="button" onClick={clearAll} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 t-small font-semibold text-ink-2 hover:text-ink">
            <Icon name="x" size={13} />
            Clear all
          </button>
        </div>
      ) : null}
    </>
  );

  /* -------------------------------------------------------------- page */

  return (
    <ConsolePage
      title="Dispatch and logistics"
      line="What left the plant, for whom, to where, on which truck and at what freight. A sale can be followed from contract to invoice on one screen."
      who="Sales, Plant Heads, management and Finance."
      when="Dispatch and invoice data arrives from Dynamics 365."
      why="No more matching trucks to invoices by hand to answer a customer's call."
      tips={[
        "Pick Maharashtra on the route view: 3 trucks, 70 MT.",
        "Pick a truck on the timeline or a table row to follow its sale.",
        "Pick a day on the monthly chart or the heatmap.",
        "Change View as to Plant head: values lock, quantities stay.",
      ]}
      toolbar={toolbar}
      after={<Storyboard title="How a dispatch is recorded" steps={STEPS} />}
    >
      <WidgetGrid>
        {/* ------------------------------------------------ KPI tiles */}
        <KpiTile
          className="lg:col-span-4"
          label={day ? (filtered ? "Dispatched, filtered" : "Dispatched") : "Dispatched, month to date"}
          value={qFmt(day ? mt : DISPATCH.mtdMt)}
          unit={unitLabel}
          spark={DISPATCH_DAILY}
          delta={day && !filtered ? cmp(DISPATCH_DAILY[LAST], DISPATCH_DAILY[prev], (x) => q(x)) : { text: day ? `${rows.length} of ${DISPATCH.trucks} trucks` : `${DAY.dayOfMonth} days of ${DAY.month}`, dir: "flat", tone: "neutral" }}
          onClick={() => setUnit(unit === "mt" ? "kg" : "mt")}
          covers="3.4:1 3.4:5"
        />
        <KpiTile
          className="lg:col-span-4"
          label={day ? "Value" : "Value, month to date"}
          value={<Money>{v(day ? value : DISPATCH.mtdCr * 1e7)}</Money>}
          spark={sees ? VALUE_DAILY : undefined}
          delta={
            sees
              ? { text: money === "cr" ? inrFull(day ? value : DISPATCH.mtdCr * 1e7) : cr(day ? value : DISPATCH.mtdCr * 1e7), dir: "flat", tone: "neutral" }
              : undefined
          }
          onClick={sees ? () => setMoney(money === "cr" ? "inr" : "cr") : undefined}
          covers="3.4:6"
        />
        <KpiTile
          className="lg:col-span-4"
          label={day ? "Freight" : "Freight, month to date"}
          value={<Money>{inrFull(day ? freight : DISPATCH.mtdMt * DISPATCH.freightPerMt)}</Money>}
          spark={sees ? FREIGHT_PER_MT_DAILY : undefined}
          delta={sees ? { text: `₹${num(Math.round(day && mt ? freight / mt : FREIGHT_AVG))} per MT`, dir: "flat", tone: "neutral" } : undefined}
          covers="3.4:9"
        />
        <KpiTile
          className="lg:col-span-4"
          label={day ? "Trucks" : "Trucks, month to date"}
          value={day ? rows.length : num(TRUCKS_MTD)}
          spark={TRUCKS_DAILY}
          delta={day && !filtered ? cmp(TRUCKS_DAILY[LAST], TRUCKS_DAILY[prev], (x) => String(x)) : { text: `About ${num(day ? (rows.length ? mt / rows.length : 0) : DISPATCH.mtdMt / TRUCKS_MTD, 0)} MT a truck`, dir: "flat", tone: "neutral" }}
          covers="3.4:8"
        />
        <KpiTile
          className="lg:col-span-4"
          label="Left on time"
          value={day ? `${onTime} of ${rows.length}` : `${num(sum(ON_TIME_DAILY) / ON_TIME_DAILY.length, 0)}%`}
          spark={ON_TIME_DAILY}
          status={late.length && day ? { tone: "warn", text: `${late.length} late` } : { tone: "good", text: "On plan" }}
          target={{ pct: day ? (rows.length ? (onTime / rows.length) * 100 : 0) : sum(ON_TIME_DAILY) / ON_TIME_DAILY.length, label: `Within ${LATE_AFTER} min of the loading plan` }}
        />
        <KpiTile
          className="lg:col-span-4"
          label="Against the daily average"
          value={`${DISPATCH_DAILY[LAST] === AVG_DAY ? "" : DISPATCH_DAILY[LAST] > AVG_DAY ? "+" : "−"}${num(Math.abs(DISPATCH_DAILY[LAST] - AVG_DAY), 0)}`}
          unit="MT"
          spark={DISPATCH_DAILY.map((x) => x - AVG_DAY)}
          status={{ tone: DISPATCH_DAILY[LAST] >= AVG_DAY ? "good" : "warn", text: DISPATCH_DAILY[LAST] >= AVG_DAY ? "On average" : "Below" }}
          delta={{ text: `Average ${q(AVG_DAY)} a day`, dir: "flat", tone: "neutral" }}
        />

        {/* ------------------------------------------- monthly trend + day */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Dispatch this month, by region"
          sub={`${unitLabel} per day, 1 to ${DAY.dayOfMonth} ${DAY.month}. Pick a day`}
          covers="3.4:1 3.4:10"
          info={
            <>
              Each column is one day&apos;s dispatch, split into the regions the trucks went to. The dashed line is the month&apos;s daily average ({q(AVG_DAY)}).
              Tap a region in the legend to hide it. Days before the sample day are sample data that adds up to the month&apos;s {num(DISPATCH.mtdMt)} MT.
            </>
          }
          table={
            <DataTable
              caption="Dispatch per day by region"
              rowKey={(r) => r.day}
              rows={dayRows}
              maxHeight={320}
              onRowClick={(r) => setDayIdx(dayIdx === r.i ? null : r.i)}
              selectedKey={dayIdx != null ? DAY_LABELS[dayIdx] : null}
              columns={[
                { key: "day", label: "Day", sort: (r) => r.i, render: (r) => `${r.day} Nov` },
                ...REGIONS.map((g) => ({ key: g, label: g, align: "right" as const, sort: (r: (typeof dayRows)[number]) => r[g], render: (r: (typeof dayRows)[number]) => qFmt(r[g]) })),
                { key: "total", label: `Total ${unitLabel}`, align: "right", sort: (r) => r.total, render: (r) => qFmt(r.total) },
                { key: "trucks", label: "Trucks", align: "right", sort: (r) => r.trucks },
              ]}
            />
          }
          csv={{ name: "dispatch-by-day-november", headers: ["Day", "West MT", "North MT", "South MT", "Total MT", "Trucks"], rows: dayRows.map((r) => [`${r.day} Nov`, r.West, r.North, r.South, r.total, r.trucks]) }}
        >
          <StackedColumns
            caption="Dispatch per day this month, by region"
            labels={DAY_LABELS}
            unit={` ${unitLabel}`}
            format={(x) => num(x)}
            height={240}
            target={{ value: scale(AVG_DAY), label: "Daily average" }}
            series={REGIONS.map((r) => ({ name: r, color: REGION_COLOR[r], values: REGION_DAILY[r].map(scale) }))}
            selected={dayIdx}
            onSelect={setDayIdx}
          />
        </Widget>
        <Widget
          className="lg:col-span-4"
          title={`${DAY_LABELS[shownDay]} ${DAY.month}${isSample ? ", the sample day" : ""}`}
          sub={dayIdx == null ? "Pick a day on the chart or the heatmap" : "The day you picked"}
          info="The picked day at a glance. Truck detail is filled in for 25 November in this demo; for other days the trucks are counted at about 21 MT each and the value at the month's average price."
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={shownDay} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <dl className="divide-y divide-line-2">
                {[
                  ["Dispatched", q(dayMt)],
                  ["Trucks", isSample ? String(DISPATCH.trucks) : `About ${TRUCKS_DAILY[shownDay]}`],
                  ["Value", <Money key="v">{v(isSample ? DISPATCH.valueInr : dayMt * 1000 * AVG_PRICE)}</Money>],
                  ["Against the daily average", Math.abs(dayMt - AVG_DAY) < 0.05 ? "On the average" : `${dayMt > AVG_DAY ? "+" : "−"}${num(Math.abs(dayMt - AVG_DAY), 1)} MT`],
                ].map(([k, val]) => (
                  <div key={k as string} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2.5">
                    <dt className="t-small text-ink-2">{k}</dt>
                    <dd className="text-[1.1rem] font-semibold text-ink t-num">{val}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 t-small font-semibold text-ink">By region</p>
              <ul className="mt-1.5 space-y-1.5">
                {REGIONS.map((r) => {
                  const x = REGION_DAILY[r][shownDay];
                  return (
                    <li key={r} className="grid grid-cols-[5em_minmax(0,1fr)_auto] items-center gap-2 t-small">
                      <span className="inline-flex items-center gap-1.5 text-ink">
                        <span className="size-2.5 rounded-[3px]" style={{ background: REGION_COLOR[r] }} />
                        {r}
                      </span>
                      <span className="h-2 rounded-full bg-paper-2">
                        <motion.span className="block h-full rounded-full" style={{ background: REGION_COLOR[r] }} initial={{ width: 0 }} animate={{ width: `${(x / dayMt) * 100}%` }} transition={{ duration: 0.5 }} />
                      </span>
                      <span className="text-right text-ink t-num">{q(x)}</span>
                    </li>
                  );
                })}
              </ul>
              {dayIdx != null ? (
                <button type="button" onClick={() => setDayIdx(null)} className="mt-4 inline-flex items-center gap-1.5 t-small font-semibold text-ink-2 hover:text-ink">
                  <Icon name="reset" size={14} />
                  Go back to the sample day
                </button>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </Widget>

        {/* ------------------------------------------- routes + donut */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Plant to states"
          sub="Plant 1 to each state on the sample day, line width by quantity"
          covers="3.4:4"
          info="Each line runs from the plant to a state; the thicker the line, the more went there. Moving dots mark the states with trucks in the current filter. Pick a state or a region to filter the whole page."
        >
          <Routes rows={rows} filters={filters} onToggle={toggle} q={q} />
          <Hint>Try this: pick Maharashtra, then a customer in the toolbar.</Hint>
        </Widget>
        <Widget
          className="lg:col-span-4"
          title={`Share by ${donutBy}`}
          sub={day ? `${unitLabel}, sample day. Pick a slice` : `${unitLabel}, month to date, estimated by state`}
          covers="3.4:4"
          actions={
            <Segmented
              size="sm"
              label="Group by"
              value={donutBy}
              onChange={setDonutBy}
              options={[
                { value: "state", label: "State" },
                { value: "region", label: "Region" },
              ]}
            />
          }
          info={`Share of the quantity sent to each ${donutBy}. Picking a slice filters every widget to that ${donutBy}. For the month, states are estimated from each state's share of its region on the sample day.`}
          csv={{ name: `dispatch-by-${donutBy}`, headers: [donutBy === "state" ? "State" : "Region", unitLabel], rows: donutParts.map((p) => [p.name, p.value]) }}
        >
          <Donut
            parts={donutParts}
            unit={` ${unitLabel}`}
            format={(x) => num(x)}
            centerLabel={day ? "sample day" : "this month"}
            size={170}
            selected={filters[donutBy] ?? null}
            onSelect={(name) => setFilter(donutBy, name)}
          />
        </Widget>

        {/* ------------------------------- timeline, heatmap + the sale */}
        <div className="grid min-w-0 content-start gap-[clamp(12px,1.2vw,18px)] md:col-span-2 lg:col-span-8">
          <Widget
            title="Today's trucks"
            sub="Gate-out time on the sample day. Pick a truck to follow its sale"
            covers="3.4:8"
            info="Every truck on a line from 06:00 to 20:00, at the time it left the gate. Hover for its load; trucks outside the current filter fade. A clock badge marks a late truck."
          >
            <TruckTimeline rows={rows} picked={picked} onPick={setPicked} q={q} />
          </Widget>
          <Widget
            title="Region by day"
            sub={`${unitLabel} sent to each region each day. Darker is more. Pick a cell`}
            info="The same month as the chart above, laid out as a grid so a quiet region or a busy day stands out. Picking a cell opens that day and filters the trucks to that region."
            table={
              <DataTable
                caption="Region by day"
                rowKey={(r) => r.day}
                rows={dayRows}
                maxHeight={300}
                columns={[{ key: "day", label: "Day", sort: (r) => r.i, render: (r) => `${r.day} Nov` }, ...REGIONS.map((g) => ({ key: g, label: g, align: "right" as const, sort: (r: (typeof dayRows)[number]) => r[g], render: (r: (typeof dayRows)[number]) => qFmt(r[g]) }))]}
              />
            }
          >
            <Heatmap
              caption="Dispatch by region and day"
              rows={[...REGIONS]}
              cols={DAY_LABELS}
              values={REGIONS.map((r) => REGION_DAILY[r].map(scale))}
              format={(x) => num(x)}
              unit={` ${unitLabel}`}
              colEvery={2}
              selected={dayIdx != null && filters.region ? { r: REGIONS.indexOf(filters.region as Region), c: dayIdx } : null}
              onSelect={(cell) => {
                if (!cell) {
                  setDayIdx(null);
                  setFilter("region", null);
                } else {
                  setDayIdx(cell.c);
                  setFilter("region", REGIONS[cell.r]);
                }
              }}
            />
          </Widget>
          <Widget
            title="Freight per MT by transporter"
            sub={sees ? `Against the ₹${num(FREIGHT_AVG)} average. Pick to filter` : "Quantity by transporter. Pick to filter"}
            covers="3.4:9"
            info={`Each bar is a transporter's rate per MT; the black tick is the day's average of ₹${num(FREIGHT_AVG)}. Above the tick costs more than average, mostly the longer routes south and north. The day's freight is ₹3,80,000 for 190 MT.`}
            csv={
              sees
                ? { name: "freight-by-transporter", headers: ["Transporter", "Rate INR per MT", "MT", "Trucks", "Freight INR"], rows: transporters.map((t) => [t.label, t.rate, t.value, t.trucks, t.freight]) }
                : undefined
            }
          >
            {sees ? (
              <ul className="space-y-1">
                {transporters.map((t) => {
                  const on = filters.transporter === t.label;
                  const diff = t.rate - FREIGHT_AVG;
                  return (
                    <li key={t.label}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle("transporter", t.label)}
                        className={"block w-full rounded-[10px] px-2 py-1.5 text-left transition-colors " + (on ? "bg-[var(--color-pet-soft)]" : "hover:bg-paper")}
                      >
                        <Bullet
                          label={t.label}
                          value={t.rate}
                          target={FREIGHT_AVG}
                          max={3000}
                          higherIsBetter={false}
                          format={(x) => `₹${num(x)}`}
                          note={`${diff === 0 ? "At" : `₹${num(Math.abs(diff))} ${diff > 0 ? "above" : "under"}`} average, ${q(t.value)}, ${t.trucks} ${t.trucks === 1 ? "truck" : "trucks"}`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <>
                <BarList
                  ariaLabel="Dispatch by transporter"
                  unit={` ${unitLabel}`}
                  format={(x) => num(x)}
                  selected={filters.transporter ?? null}
                  onSelect={(l) => toggle("transporter", l)}
                  data={transporters.map((t) => ({ label: t.label, value: scale(t.value), sub: `${t.trucks} trucks` }))}
                />
                <p className="mt-3 t-small">
                  <Money>{inrFull(freight)}</Money>
                </p>
              </>
            )}
            {sees ? (
              <p className="mt-3 border-t border-line-2 pt-3 t-small text-ink-2">
                Freight{filtered ? ", filtered" : " on the day"}: <b className="text-ink t-num">{inrFull(freight)}</b> for <span className="t-num">{q(mt)}</span>
              </p>
            ) : null}
          </Widget>
          </div>
        <div className="grid min-w-0 content-start gap-[clamp(12px,1.2vw,18px)] md:col-span-2 lg:col-span-4">
          <Widget
            id="follow-sale"
            title="Follow this sale"
            sub={`${row.customer}, ${row.no}`}
            covers="3.4:11"
            info="The chain from the contract to the invoice for the picked truck: contract, sales order, dispatch and invoice, joined on their numbers."
          >
            <AnimatePresence mode="wait">
              <motion.div key={row.no} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                <Chain row={row} />
              </motion.div>
            </AnimatePresence>
          </Widget>
          <Widget
            title="Needs attention"
            sub={`Sample day${filtered ? ", filtered" : ""}`}
            info={`Trucks that left more than ${LATE_AFTER} minutes after the loading plan (Act now from 45 minutes), transporters charging more per MT than the ₹${num(FREIGHT_AVG)} average, and the checks that passed.`}
          >
            <AlarmList items={alarms} />
          </Widget>
        </div>

        {/* ------------------------------------------------- table */}
        <Widget
          className="md:col-span-2 lg:col-span-12"
          title="Trucks that left the plant"
          sub={`${rows.length} ${rows.length === 1 ? "dispatch" : "dispatches"} on the sample day. Pick a row to follow the sale`}
          covers="3.4:7 3.4:8 3.4:9"
          info="One row per truck, with its invoice from Dynamics 365. Search any word, sort by a column header, or download the rows you see. Freight and value are left out for roles that may not see money."
          csv={tableCsv}
        >
          <DataTable
            caption="Dispatches on the sample day"
            columns={sees ? columns : columns.filter((c) => c.key !== "freight")}
            rows={rows}
            rowKey={(r) => r.no}
            search={(r) => [r.no, r.customer, r.state, r.region, r.product, r.grade, r.truck, r.transporter, r.invoice].join(" ")}
            pageSize={6}
            onRowClick={(r) => openTruck(r.no)}
            selectedKey={picked}
          />
        </Widget>

        {/* ------------------------------------------- breakdowns */}
        <Widget
          className="lg:col-span-6"
          title="By customer"
          sub={`${unitLabel}, sample day. Pick to filter`}
          covers="3.4:2"
          info="Quantity sent to each customer. When a customer is picked, the others stay shown faded so you can switch."
          csv={{ name: "dispatch-by-customer", headers: ["Customer", unitLabel, "Trucks"], rows: group(rowsBut("customer"), (d) => d.customer).map((c) => [c.label, scale(c.value), c.trucks]) }}
        >
          <BarList
            ariaLabel="Dispatch by customer"
            unit={` ${unitLabel}`}
            format={(x) => num(x)}
            labelWidth="7.5em"
            selected={filters.customer ?? null}
            onSelect={(l) => toggle("customer", l)}
            data={group(rowsBut("customer"), (d) => d.customer).map((c) => ({ label: c.label, value: scale(c.value), sub: `${c.trucks} ${c.trucks === 1 ? "truck" : "trucks"}` }))}
          />
          {!rowsBut("customer").length ? <p className="t-small text-ink-3">No trucks match.</p> : null}
        </Widget>
        <Widget
          className="lg:col-span-6"
          title="By product and grade"
          sub={`${unitLabel}, sample day. Pick to filter`}
          covers="3.4:3"
          info="Quantity of each product, with its grade under the name. Pick a product to see who it went to."
          csv={{ name: "dispatch-by-product", headers: ["Product", "Grade", unitLabel], rows: group(rowsBut("product"), (d) => d.product, (d) => d.grade).map((p) => [p.label, p.sub ?? "", scale(p.value)]) }}
        >
          <BarList
            ariaLabel="Dispatch by product and grade"
            unit={` ${unitLabel}`}
            format={(x) => num(x)}
            labelWidth="9.5em"
            selected={filters.product ?? null}
            onSelect={(l) => toggle("product", l)}
            data={group(rowsBut("product"), (d) => d.product, (d) => d.grade).map((p) => ({ label: p.label, sub: p.sub, value: scale(p.value) }))}
          />
        </Widget>
      </WidgetGrid>
    </ConsolePage>
  );
}
