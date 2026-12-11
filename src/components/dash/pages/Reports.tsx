"use client";

import { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { DAY } from "@/content/sample";
import { BarList, ColumnChart, num } from "@/components/charts";
import { AlarmList, Heatmap, StackedColumns } from "@/components/console/charts";
import { ConsolePage, DataTable, KpiTile, ToolbarGroup, Widget, WidgetGrid, type Column } from "@/components/console/Widget";
import { ToConfirm, useSeesValues } from "@/components/page/AppFrame";
import { Storyboard } from "@/components/page/Storyboard";
import { Icon } from "@/components/ui/Icon";
import {
  ACTIVITY,
  ALL_ENTRIES_CSV,
  Drill,
  EXPORTS_DAILY,
  FIRST_DAY,
  LINE_SWATCH,
  OPENS_DAILY,
  PreviewValue,
  REGISTER,
  REPORTS,
  RUNS,
  RUNS_DAILY,
  STEPS,
  Schedule,
  Select,
  StatusWord,
  USAGE,
  USAGE_ROLES,
  uniq,
  type Report,
  type Row,
} from "./reports-widgets";

function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex items-start gap-2 t-small text-ink-3">
      <Icon name="hand" size={15} className="mt-0.5 shrink-0" />
      {children}
    </p>
  );
}

const all = (label: string) => ({ value: "", label });
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const r1 = (v: number) => Math.round(v * 10) / 10;

export function Reports() {
  const sees = useSeesValues();
  const [report, setReport] = useState("dispatch");
  const [from, setFrom] = useState(String(FIRST_DAY));
  const [to, setTo] = useState(String(DAY.dayOfMonth));
  const [line, setLine] = useState("");
  const [product, setProduct] = useState("");
  const [grade, setGrade] = useState("");
  const [customer, setCustomer] = useState("");
  const [place, setPlace] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [usageCell, setUsageCell] = useState<{ r: number; c: number } | null>(null);

  const rows = useMemo(
    () =>
      REGISTER.filter(
        (r) =>
          r.date >= Number(from) &&
          r.date <= Number(to) &&
          (!line || r.line === line) &&
          (!product || r.product === product) &&
          (!grade || r.grade === grade) &&
          (!customer || r.customer === customer) &&
          (!place || r.state === place || r.region === place),
      ),
    [from, to, line, product, grade, customer, place],
  );
  const totalMt = sum(rows.map((r) => r.mt));
  const totalValue = sum(rows.map((r) => r.mt * 1000 * r.price));
  const picked = REPORTS.find((r) => r.id === report)!;
  const days = Array.from({ length: DAY.dayOfMonth - FIRST_DAY + 1 }, (_, i) => String(FIRST_DAY + i));

  const reset = () => {
    setFrom(String(FIRST_DAY));
    setTo(String(DAY.dayOfMonth));
    setLine("");
    setProduct("");
    setGrade("");
    setCustomer("");
    setPlace("");
  };

  const chips: { label: string; clear: () => void }[] = [
    ...(from !== String(FIRST_DAY) || to !== String(DAY.dayOfMonth)
      ? [
          {
            label: from === to ? `${from} Nov` : `${from} to ${to} Nov`,
            clear: () => {
              setFrom(String(FIRST_DAY));
              setTo(String(DAY.dayOfMonth));
            },
          },
        ]
      : []),
    ...(line ? [{ label: line, clear: () => setLine("") }] : []),
    ...(product ? [{ label: product, clear: () => setProduct("") }] : []),
    ...(grade ? [{ label: grade, clear: () => setGrade("") }] : []),
    ...(customer ? [{ label: customer, clear: () => setCustomer("") }] : []),
    ...(place ? [{ label: place, clear: () => setPlace("") }] : []),
  ];

  const exportCsv = () => {
    const head = ["Date", "Dispatch", "Customer", "Product", "Grade", "Line", "State", "Region", "Quantity MT"];
    if (sees) head.push("Price per kg INR", "Value INR");
    const body = rows.map((r) => {
      const cells = [`${r.date} Nov 2026`, r.no, r.customer, r.product, r.grade, r.line, r.state, r.region, r.mt.toFixed(1)];
      if (sees) cells.push(r.price.toFixed(2), String(Math.round(r.mt * 1000 * r.price)));
      return cells.map((c) => `"${c.replace(/"/g, '""')}"`).join(",");
    });
    const blob = new Blob(["Sample data\n" + [head.join(","), ...body].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dispatch-register-${from}-${to}-nov.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setNote(
      sees
        ? `Downloaded ${rows.length} rows. The export is recorded in the activity log.`
        : `Downloaded ${rows.length} rows without the price and value columns. The export is recorded in the activity log.`,
    );
  };

  const byDay = days
    .filter((d) => +d >= +from && +d <= +to)
    .map((d) => ({ label: d, value: r1(sum(rows.filter((r) => r.date === +d).map((r) => r.mt))), note: `${d} Nov` }));
  const sumBy = (k: "customer" | "line") =>
    uniq(k)
      .map((c) => ({ label: c, value: r1(sum(rows.filter((r) => r[k] === c).map((r) => r.mt))) }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);

  /* ------------------------------------------------------- tables */

  const catalogueCols: Column<Report>[] = [
    {
      key: "name",
      label: "Report",
      className: "min-w-[13rem]",
      sort: (r) => r.name,
      render: (r) => (
        <span className="flex items-start gap-2.5" data-covers={r.covers || undefined}>
          <Icon name={r.icon} size={16} className="mt-0.5 shrink-0 text-[var(--color-pet)]" />
          <span>
            <span className="block font-semibold">{r.name}</span>
            <span className="block t-micro text-ink-3">{r.holds}</span>
          </span>
        </span>
      ),
    },
    { key: "owner", label: "Owner", className: "min-w-[8rem]", sort: (r) => r.owner },
    { key: "schedule", label: "Schedule", className: "min-w-[8rem]", sort: (r) => r.schedule },
    {
      key: "lastRun",
      label: "Last run",
      sort: (r) => r.lastAt,
      render: (r) => (
        <span>
          <span className="block whitespace-nowrap">{r.lastRun}</span>
          <span className="t-micro">
            <StatusWord status={r.status} />
          </span>
        </span>
      ),
    },
    { key: "format", label: "Format", sort: (r) => r.format },
  ];

  const registerCols: Column<Row>[] = [
    { key: "date", label: "Date", sort: (r) => r.date, render: (r) => <span className="whitespace-nowrap">{r.date} Nov</span> },
    { key: "no", label: "Dispatch", sort: (r) => r.no, render: (r) => <span className="font-medium whitespace-nowrap">{r.no}</span> },
    { key: "customer", label: "Customer", sort: (r) => r.customer },
    {
      key: "product",
      label: "Product and grade",
      sort: (r) => r.product,
      render: (r) => (
        <span>
          <span className="block">{r.product}</span>
          <span className="block t-micro text-ink-3">{r.grade}</span>
        </span>
      ),
    },
    { key: "line", label: "Line", sort: (r) => r.line },
    {
      key: "state",
      label: "State",
      sort: (r) => r.state,
      render: (r) => (
        <span>
          <span className="block">{r.state}</span>
          <span className="block t-micro text-ink-3">{r.region}</span>
        </span>
      ),
    },
    { key: "mt", label: "MT", align: "right", sort: (r) => r.mt, render: (r) => num(r.mt, 1) },
    ...(sees
      ? [{ key: "value", label: "Value", align: "right" as const, sort: (r: Row) => r.mt * r.price, render: (r: Row) => `₹${num((r.mt * 1000 * r.price) / 1e5, 2)} L` }]
      : []),
  ];

  const usageTotal = sum(USAGE.flat());
  const failed = REPORTS.filter((r) => r.status === "failed").length;
  const waiting = REPORTS.filter((r) => r.status === "waiting").length;
  const sentToday = RUNS.filter((r) => r.tone === "ok").length;

  /* ------------------------------------------------------- toolbar */

  const toolbar = (
    <>
      <ToolbarGroup label="Report">
        <select
          aria-label="Pick a report"
          value={report}
          onChange={(e) => setReport(e.target.value)}
          className="h-9 max-w-[15rem] min-w-0 rounded-[8px] border border-line bg-card pr-7 pl-2.5 t-small text-ink"
        >
          {REPORTS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </ToolbarGroup>
      <span className="hidden h-6 w-px bg-line md:block" aria-hidden />
      <p className="t-small text-ink-2" aria-live="polite">
        Your report: <b className="text-ink t-num">{rows.length} rows</b>, <span className="t-num">{num(totalMt, 1)} MT</span>
        {sees ? <span className="t-num">, ₹{num(totalValue / 1e7, 2)} Cr</span> : null}
      </p>
      {chips.length ? (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={c.clear}
              aria-label={`Remove the filter ${c.label}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 t-small font-medium text-white hover:bg-ink-2"
            >
              <Icon name="filter" size={13} />
              {c.label}
              <Icon name="x" size={13} />
            </button>
          ))}
          <button type="button" onClick={reset} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 t-small font-semibold text-ink-2 hover:text-ink">
            <Icon name="x" size={13} />
            Clear all
          </button>
        </div>
      ) : (
        <span className="hidden t-small text-ink-3 md:inline">No filters set. Pick on a chart or set one in the builder.</span>
      )}
    </>
  );

  /* --------------------------------------------------------- page */

  return (
    <ConsolePage
      title="Reports and export"
      line="From any number, reach the records behind it and take them away as a file. The summary and the detail always agree, because they come from the same place."
      who="Everyone who uses the dashboards, within what their role allows."
      when="Someone wants the detail behind a figure, or a file to share."
      why="No more rebuilding a report in a spreadsheet to answer one question."
      tips={[
        "Open 231.5 MT and keep going down to the production entries.",
        "Pick a day, customer or line on a chart to filter the register.",
        "Switch View as to Plant head, then export: values stay out of the file.",
      ]}
      toolbar={toolbar}
      after={<Storyboard title="From a number to a file" steps={STEPS} />}
    >
      <WidgetGrid>
        {/* ------------------------------------------------ KPI tiles */}
        <KpiTile
          className="lg:col-span-3"
          label="Scheduled runs this morning"
          value={`${sentToday} of ${RUNS.length}`}
          unit="sent"
          spark={RUNS_DAILY}
          status={{ tone: failed ? "bad" : "good", text: failed ? `${failed} failed` : "All sent" }}
          delta={{ text: `${waiting} waiting for data`, dir: "flat", tone: waiting ? "warn" : "neutral" }}
        />
        <KpiTile
          className="lg:col-span-3"
          label="Ready reports"
          value={REPORTS.length}
          spark={RUNS_DAILY.map((x, i) => x + (i % 3))}
          delta={{ text: `${REPORTS.filter((r) => r.schedule.startsWith("Every day")).length} run every day`, dir: "flat", tone: "neutral" }}
          status={{ tone: "good", text: "Up to date" }}
        />
        <KpiTile
          className="lg:col-span-3"
          label="Files downloaded this month"
          value={sum(EXPORTS_DAILY)}
          spark={EXPORTS_DAILY}
          delta={{
            text: `${EXPORTS_DAILY[EXPORTS_DAILY.length - 1] >= EXPORTS_DAILY[EXPORTS_DAILY.length - 2] ? "Up" : "Down"} ${Math.abs(EXPORTS_DAILY[EXPORTS_DAILY.length - 1] - EXPORTS_DAILY[EXPORTS_DAILY.length - 2])} on the day before`,
            dir: EXPORTS_DAILY[EXPORTS_DAILY.length - 1] >= EXPORTS_DAILY[EXPORTS_DAILY.length - 2] ? "up" : "down",
            tone: "neutral",
          }}
          covers="3.6:13"
        />
        <KpiTile
          className="lg:col-span-3"
          label="Rows in your report"
          value={rows.length}
          unit="rows"
          spark={byDay.length > 1 ? byDay.map((d) => d.value) : undefined}
          delta={{ text: `${num(totalMt, 1)} MT from ${from} to ${to} Nov`, dir: "flat", tone: "neutral" }}
          target={{ pct: (rows.length / REGISTER.length) * 100, label: `${rows.length} of ${REGISTER.length} register rows` }}
        />

        {/* --------------------------------------- drill-down + runs */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Open the detail behind a number"
          sub={`Net production, ${DAY.production}. Use the path to go back up`}
          covers="3.6:12 3.6:2 3.6:3"
          info="Start from the executive card and go down: the plant figure splits into the five lines, a line into its three shifts, and a shift into the production entries typed in by the supervisors. Each level adds up to the one above it, because they come from the same entries."
          csv={ALL_ENTRIES_CSV}
        >
          <Drill />
        </Widget>

        <Widget
          className="lg:col-span-4"
          title="Report runs"
          sub={`This morning, ${DAY.today}`}
          info="Every scheduled report and what happened to it this morning: sent, failed, or waiting for its data. A failed run is retried, and its owner is told."
        >
          <AlarmList items={RUNS} />
        </Widget>

        {/* ------------------------------------ catalogue + the pick */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Report catalogue"
          sub="Ten ready reports. Pick a row to preview and schedule it"
          info="Every ready report, who owns it, when it runs and how it goes out. Search by any word, sort by a column, and pick a row to see its figures and change its schedule."
          csv={{
            name: "report-catalogue",
            headers: ["Report", "Holds", "Owner", "Schedule", "Last run", "Status", "Format"],
            rows: REPORTS.map((r) => [r.name, r.holds, r.owner, r.schedule, r.lastRun, r.status, r.format]),
          }}
        >
          <DataTable
            caption="Report catalogue"
            columns={catalogueCols}
            rows={REPORTS}
            rowKey={(r) => r.id}
            search={(r) => [r.name, r.holds, r.owner, r.schedule, r.format].join(" ")}
            onRowClick={(r) => setReport(r.id)}
            selectedKey={report}
          />
          <p className="mt-3">
            <ToConfirm>PDF and Excel formats to be confirmed</ToConfirm>
          </p>
        </Widget>

        <div className="grid min-w-0 content-start gap-[clamp(12px,1.2vw,18px)] md:col-span-2 lg:col-span-4">
          <Widget title={picked.name} sub={`${picked.holds}. ${DAY.production}`} info="The headline figures of the picked report, as they will appear in the next run.">
            <AnimatePresence mode="wait">
              <motion.dl
                key={picked.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="divide-y divide-line-2"
              >
                {picked.preview.map(([a, b, money]) => (
                  <div key={a} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2.5">
                    <dt className="t-small text-ink-2">{a}</dt>
                    <dd className="text-[1.15rem] font-semibold text-ink t-num">
                      <PreviewValue value={b} money={money} />
                    </dd>
                  </div>
                ))}
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 py-2.5 t-small">
                  <dt className="text-ink-2">Last run</dt>
                  <dd className="text-ink">
                    {picked.lastRun}, <StatusWord status={picked.status} />
                  </dd>
                </div>
              </motion.dl>
            </AnimatePresence>
          </Widget>
          <Widget title="Have it emailed" sub={`${picked.name}, on a schedule`} info="Pick how often, the time and who gets it. Each person only receives what their role may see.">
            <Schedule key={picked.id} report={picked.name} />
          </Widget>
        </div>

        {/* ------------------------------------------- the builder */}
        <Widget
          className="md:col-span-2 lg:col-span-12"
          title="Build your report"
          sub="Dispatch and sales register. Set filters, or pick on the charts, then download what you see"
          covers="3.6:5"
          info="The register holds every dispatch from 16 to 25 November. Each filter narrows it at once: the count, the charts and the preview table follow. The CSV holds exactly the rows you see; price and value are left out for roles that may not see money."
        >
          <div data-covers="3.6:8 3.6:9 3.6:10 3.6:11" className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
            <Select label="From" value={from} onChange={setFrom} options={days.filter((d) => +d <= +to).map((d) => ({ value: d, label: `${d} Nov` }))} />
            <Select label="To" value={to} onChange={setTo} options={days.filter((d) => +d >= +from).map((d) => ({ value: d, label: `${d} Nov` }))} />
            <Select label="Line" value={line} onChange={setLine} options={[all("All lines"), ...uniq("line").map((v) => ({ value: v, label: v }))]} />
            <Select label="Product" value={product} onChange={setProduct} options={[all("All products"), ...uniq("product").map((v) => ({ value: v, label: v }))]} />
            <Select label="Grade" value={grade} onChange={setGrade} options={[all("All grades"), ...uniq("grade").map((v) => ({ value: v, label: v }))]} />
            <Select label="Customer" value={customer} onChange={setCustomer} options={[all("All customers"), ...uniq("customer").map((v) => ({ value: v, label: v }))]} />
            <Select
              label="State or region"
              value={place}
              onChange={setPlace}
              options={[all("Everywhere"), ...uniq("region").map((v) => ({ value: v, label: `${v} region` })), ...uniq("state").map((v) => ({ value: v, label: v }))]}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line-2 pt-4">
            <p className="text-ink" aria-live="polite">
              <motion.span key={rows.length} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="font-semibold t-num">
                {rows.length} rows
              </motion.span>
              , <span className="t-num">{num(totalMt, 1)} MT</span>
              {sees ? <span className="t-num">, ₹{num(totalValue / 1e7, 2)} Cr</span> : null}
            </p>
            <div className="flex flex-wrap items-center gap-2" data-covers="3.6:13">
              <button type="button" onClick={reset} className="inline-flex min-h-10 items-center gap-1.5 px-2 t-small font-semibold text-ink-2 hover:text-ink">
                <Icon name="reset" size={15} />
                Clear filters
              </button>
              <button type="button" onClick={exportCsv} className="inline-flex min-h-10 items-center gap-2 rounded-[10px] bg-[var(--color-pet)] px-4 font-semibold text-white">
                <Icon name="download" size={17} />
                Download CSV
              </button>
              {["Excel", "PDF"].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setNote(`${f} export is subject to final confirmation with you. CSV works today.`)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-line px-3.5 font-semibold text-ink-2"
                >
                  <Icon name="file" size={16} />
                  Download {f}
                </button>
              ))}
              <ToConfirm>Excel and PDF to be confirmed</ToConfirm>
            </div>
          </div>
          {note ? (
            <p className="mt-3 flex items-start gap-2 rounded-[12px] bg-paper p-3 t-small text-ink-2" role="status">
              <Icon name="info" size={16} className="mt-0.5 shrink-0" />
              {note}
            </p>
          ) : null}
          {!sees ? (
            <p className="mt-3 flex items-start gap-2 t-small text-ink-3">
              <Icon name="lock" size={15} className="mt-0.5 shrink-0" />
              Price and value columns are hidden for this role, on screen and in the file.
            </p>
          ) : null}

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <div className="min-w-0">
              <p className="mb-4 t-small font-semibold text-ink">By day, MT</p>
              <ColumnChart
                ariaLabel="Filtered dispatch quantity by day"
                unit="MT"
                height={170}
                showValues={false}
                format={(x) => num(x, 1)}
                selected={from === to ? byDay.findIndex((d) => d.label === from) : null}
                onSelect={(i) => {
                  const d = byDay[i].label;
                  if (from === to && from === d) {
                    setFrom(String(FIRST_DAY));
                    setTo(String(DAY.dayOfMonth));
                  } else {
                    setFrom(d);
                    setTo(d);
                  }
                }}
                data={byDay}
              />
              <Hint>Pick a day to keep only that day. Pick it again to undo.</Hint>
            </div>
            <div className="min-w-0">
              <p className="mb-4 t-small font-semibold text-ink">By customer, MT</p>
              <BarList
                ariaLabel="Filtered dispatch quantity by customer"
                unit=" MT"
                format={(x) => num(x, 1)}
                labelWidth="7.5em"
                selected={customer || null}
                onSelect={(c) => setCustomer(customer === c ? "" : c)}
                data={sumBy("customer")}
              />
            </div>
            <div className="min-w-0">
              <p className="mb-4 t-small font-semibold text-ink">By producing line, MT</p>
              <BarList
                ariaLabel="Filtered dispatch quantity by producing line"
                unit=" MT"
                format={(x) => num(x, 1)}
                labelWidth="5em"
                selected={line || null}
                onSelect={(l) => setLine(line === l ? "" : l)}
                data={sumBy("line")
                  .sort((a, b) => a.label.localeCompare(b.label))
                  .map((d) => ({ ...d, color: LINE_SWATCH(d.label) }))}
              />
            </div>
          </div>

          <div className="mt-5 border-t border-line-2 pt-4">
            <p className="mb-2 t-small font-semibold text-ink">Preview of the file</p>
            <DataTable
              caption="Rows in your report"
              columns={registerCols}
              rows={rows}
              rowKey={(r) => r.no}
              search={(r) => [r.no, r.customer, r.product, r.grade, r.line, r.state, r.region].join(" ")}
              pageSize={8}
              empty="No dispatches match these filters. Clear one filter to widen the search."
            />
          </div>
        </Widget>

        {/* ------------------------------------------------ usage */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Who opened which report"
          sub={`Opens this week by role, ${num(usageTotal)} in all. Darker is more`}
          info="How often each role opened each report this week, from the activity log. It shows which reports earn their place and who leans on them. Sample data."
          table={
            <DataTable
              caption="Report opens by role"
              rowKey={(r) => r.name}
              rows={REPORTS.map((r, i) => ({ name: r.name, opens: USAGE[i], total: sum(USAGE[i]) }))}
              columns={[
                { key: "name", label: "Report", sort: (r) => r.name },
                ...USAGE_ROLES.map((role, c) => ({ key: role, label: role, align: "right" as const, sort: (r: { opens: number[] }) => r.opens[c], render: (r: { opens: number[] }) => r.opens[c] })),
                { key: "total", label: "Total", align: "right", sort: (r) => r.total },
              ]}
            />
          }
          csv={{ name: "report-opens-this-week", headers: ["Report", ...USAGE_ROLES], rows: REPORTS.map((r, i) => [r.name, ...USAGE[i]]) }}
        >
          <Heatmap
            caption="Report opens by role this week"
            rows={REPORTS.map((r) => r.name)}
            cols={USAGE_ROLES}
            values={USAGE}
            format={(x) => String(x)}
            unit=" opens"
            selected={usageCell}
            onSelect={(cell) => {
              setUsageCell(cell);
              if (cell) setReport(REPORTS[cell.r].id);
            }}
          />
          <Hint>Pick a cell to open that report in the catalogue preview.</Hint>
          <div className="mt-4 border-t border-line-2 pt-4">
            <p className="mb-3 t-small font-semibold text-ink">Report opens per day this month, all roles</p>
            <StackedColumns
              caption="Report opens per day this month"
              labels={OPENS_DAILY.map((_, i) => String(i + 1))}
              unit=" opens"
              height={130}
              tickEvery={3}
              series={[{ name: "Opens", color: "var(--color-pet)", values: OPENS_DAILY }]}
            />
          </div>
        </Widget>

        <Widget
          className="md:col-span-2 lg:col-span-4"
          title="Latest activity"
          sub="Opens and downloads this morning"
          info="The most recent entries of the activity log for reports. Every open and every download is recorded with who did it and when."
        >
          <ul className="divide-y divide-line-2">
            {ACTIVITY.map((a) => (
              <li key={a.time + a.what} className="flex gap-3 py-2.5">
                <span className="w-11 shrink-0 t-small text-ink-3 t-num">{a.time}</span>
                <span className="min-w-0 t-small">
                  <span className="block font-medium text-ink">{a.what}</span>
                  <span className="block text-ink-3">
                    {a.how}, {a.who}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Widget>
      </WidgetGrid>
    </ConsolePage>
  );
}

