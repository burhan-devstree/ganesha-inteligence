"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  DAY,
  DAY_LABELS,
  DISPATCHES,
  PRICE,
  PRICE_CONTRACT,
  PRICE_MONTHS,
  PRICE_SPOT,
  SALES,
  SALES_BY_CUSTOMER,
  SALES_BY_PRODUCT,
  SALES_DAILY,
} from "@/content/sample";
import { BarList, ColumnChart, LineChart, num } from "@/components/charts";
import { Money, ToConfirm, useSeesValues } from "@/components/page/AppFrame";
import { StepCard, Storyboard } from "@/components/page/Storyboard";
import { ConsolePage, DataTable, KpiTile, ToolbarGroup, Widget, WidgetGrid, type Column } from "@/components/console/Widget";
import { Bullet, Donut, StackedColumns } from "@/components/console/charts";
import { EASE_OUT } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { AnimatedNumber, Delta } from "./contracts-sales-kit";
import { FilterChip } from "./interactive";
import {
  Badge,
  CONTRACT_PRICE,
  DAYS_IN_MONTH,
  HISTORY,
  HISTORY_MONTHS,
  MIX,
  PRODUCTS,
  PRODUCT_COLOR,
  PriceScale,
  TARGET_MT,
} from "./sales-widgets";

type Period = "day" | "mtd";

const STEPS = [
  {
    title: "Total sales by day and month",
    body: "Invoices are added up each day and for the month so far, in tonnes and in rupees.",
    covers: ["3.3:9"],
    visual: (
      <StepCard>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[14px] border border-line-2 p-4">
            <p className="t-small text-ink-3">Sold on {DAY.productionShort}</p>
            <p className="mt-1 text-[1.8rem] font-semibold text-ink">190 MT</p>
            <p className="t-small text-ink-2">₹1.77 Cr</p>
          </div>
          <div className="rounded-[14px] border border-line-2 p-4">
            <p className="t-small text-ink-3">Month to date</p>
            <p className="mt-1 text-[1.8rem] font-semibold text-ink">4,750 MT</p>
            <p className="t-small text-ink-2">₹44.18 Cr</p>
          </div>
        </div>
      </StepCard>
    ),
  },
  {
    title: "Split by product and customer",
    body: "Each sale carries its product, grade and customer, so both views come from the same records.",
    covers: ["3.3:10", "3.3:11"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Month to date, by product</p>
        <ul className="mt-4 space-y-3">
          {SALES_BY_PRODUCT.map((p) => (
            <li key={p.product}>
              <div className="flex justify-between t-small">
                <span className="text-ink">{p.product}</span>
                <span className="text-ink-2 t-num">{num(p.mt)} MT</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-paper-2">
                <div className="h-2 rounded-full bg-[var(--color-pet)]" style={{ width: `${(p.mt / 1900) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
  {
    title: "Rank the customers",
    body: "Customers who buy regularly and those who bring the most value are marked, by rules you agree.",
    covers: ["3.3:12"],
    visual: (
      <StepCard>
        <ul className="space-y-3">
          {SALES_BY_CUSTOMER.slice(0, 4).map((c, i) => (
            <li key={c.customer} className="flex items-center gap-3 rounded-[14px] border border-line-2 p-4">
              <span className="grid size-8 place-items-center rounded-full bg-paper font-semibold text-ink t-num">{i + 1}</span>
              <span className="flex-1 text-ink">{c.customer}</span>
              {c.highValue ? <Badge kind="high" /> : null}
              {c.regular ? <Badge kind="regular" /> : null}
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
  {
    title: "Keep the history",
    body: "Month after month is kept, so a customer's buying pattern and the price trend can be read at a glance.",
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Customer A, MT per month</p>
        <div className="mt-4">
          <ColumnChart
            ariaLabel="Customer A sales by month"
            unit="MT"
            height={200}
            data={HISTORY_MONTHS.map((m, i) => ({ label: m, value: HISTORY["Customer A"][i] }))}
          />
        </div>
      </StepCard>
    ),
  },
];

/* ------------------------------------------------------------ fixed series */

/** Daily MT by product. Days 1 to 24 follow each product's month share; day 25 is the trucks of the sample day. */
const DAY_BY_PRODUCT: Record<string, number> = Object.fromEntries(PRODUCTS.map((p) => [p, DISPATCHES.filter((d) => d.product === p).reduce((a, d) => a + d.mt, 0)]));
const DAILY_BY_PRODUCT: Record<string, number[]> = Object.fromEntries(
  SALES_BY_PRODUCT.map((p) => [
    p.product,
    SALES_DAILY.map((v, i) => (i === DAY.dayOfMonth - 1 ? DAY_BY_PRODUCT[p.product] : Math.round(((v * p.mt) / SALES.mtdMt) * 10) / 10)),
  ]),
);
/** Average price realised by month, ₹ per kg: contract plus two sevenths of the gap to spot, ending on the month's 93.00. */
const PRICE_REALISED = PRICE_CONTRACT.map((c, i) => Math.round((c + ((PRICE_SPOT[i] - c) * 2) / 7) * 100) / 100);
const PACE_DAY = TARGET_MT / DAYS_IN_MONTH;

/* -------------------------------------------------------------------- page */

export function Sales() {
  const [period, setPeriod] = useState<Period>("mtd");
  const [product, setProduct] = useState<string | null>(null);
  const [open, setOpen] = useState<string>("Customer A");
  const [histMonth, setHistMonth] = useState<number | null>(null);
  const [dayPick, setDayPick] = useState<number | null>(null);
  const sees = useSeesValues();
  const day = period === "day";

  // figures for the period, optionally narrowed to one product
  const view = useMemo(() => {
    const byCustomer = new Map<string, { mt: number; cr: number }>();
    const byProduct = new Map<string, { mt: number; cr: number }>();
    if (day) {
      for (const d of DISPATCHES) {
        const cr = (d.mt * 1000 * d.price) / 1e7;
        const p = byProduct.get(d.product) ?? { mt: 0, cr: 0 };
        byProduct.set(d.product, { mt: p.mt + d.mt, cr: p.cr + cr });
        if (product && d.product !== product) continue;
        const c = byCustomer.get(d.customer) ?? { mt: 0, cr: 0 };
        byCustomer.set(d.customer, { mt: c.mt + d.mt, cr: c.cr + cr });
      }
    } else {
      for (const p of SALES_BY_PRODUCT) byProduct.set(p.product, { mt: p.mt, cr: p.cr });
      const pi = product ? PRODUCTS.indexOf(product) : -1;
      for (const c of SALES_BY_CUSTOMER) {
        if (pi < 0) byCustomer.set(c.customer, { mt: c.mt, cr: c.cr });
        else {
          const mt = MIX[c.customer][pi];
          if (mt) byCustomer.set(c.customer, { mt, cr: (mt * 1000 * SALES_BY_PRODUCT[pi].price) / 1e7 });
        }
      }
    }
    return { byCustomer, byProduct };
  }, [day, product]);

  const totalMt = day ? SALES.dayMt : SALES.mtdMt;
  const totalCr = day ? SALES.dayCr : SALES.mtdCr;
  const shownMt = product ? (view.byProduct.get(product)?.mt ?? 0) : totalMt;
  const shownCr = product ? (view.byProduct.get(product)?.cr ?? 0) : totalCr;
  const shownPrice = shownMt ? (shownCr * 1e7) / (shownMt * 1000) : 0;

  const customers = SALES_BY_CUSTOMER.filter((c) => view.byCustomer.has(c.customer))
    .map((c) => ({ ...c, qty: view.byCustomer.get(c.customer)!.mt, crore: view.byCustomer.get(c.customer)!.cr }))
    .sort((a, b) => b.qty - a.qty);

  const series = (product ? [product] : PRODUCTS).map((p) => ({ name: p, color: PRODUCT_COLOR[p], values: DAILY_BY_PRODUCT[p] }));
  const dailyMt = SALES_DAILY.map((_, i) => series.reduce((a, s) => a + s.values[i], 0));
  const last = DAY.dayOfMonth - 1;
  const dayDiff = dailyMt[last] - dailyMt[last - 1];

  const projected = Math.round((SALES.mtdMt / DAY.dayOfMonth) * DAYS_IN_MONTH);
  const paceToDate = Math.round(PACE_DAY * DAY.dayOfMonth);
  const reached = Math.round((SALES.mtdMt / TARGET_MT) * 100);
  const openC = SALES_BY_CUSTOMER.find((c) => c.customer === open)!;
  const realised = (openC.cr * 1e7) / (openC.mt * 1000);
  const periodName = day ? `previous day, ${DAY.productionShort}` : "month to date";
  const sel = dayPick ?? (day ? last : null);

  type CRow = (typeof customers)[number];
  const custColumns: Column<CRow>[] = [
    { key: "customer", label: "Customer", sort: (r) => r.customer, render: (r) => <span className="font-semibold">{r.customer}</span> },
    { key: "qty", label: "MT", align: "right", sort: (r) => r.qty, render: (r) => num(r.qty) },
    { key: "share", label: "Share", align: "right", sort: (r) => r.qty, render: (r) => `${num((r.qty / shownMt) * 100, 1)}%` },
    { key: "crore", label: "₹ Cr", align: "right", sort: (r) => r.crore, render: (r) => <Money>₹{num(r.crore, 2)}</Money> },
    { key: "price", label: "Realised ₹/kg", align: "right", sort: (r) => r.crore / r.qty, render: (r) => <Money>₹{num((r.crore * 1e7) / (r.qty * 1000), 2)}</Money> },
    {
      key: "contract",
      label: "Contract ₹/kg",
      align: "right",
      sort: (r) => CONTRACT_PRICE[r.customer] ?? 0,
      render: (r) => (CONTRACT_PRICE[r.customer] ? <Money>₹{num(CONTRACT_PRICE[r.customer]!, 2)}</Money> : "No contract"),
    },
    {
      key: "pace",
      label: "Against October",
      sort: (r) => {
        const oct = HISTORY[r.customer][4];
        return oct ? (((r.mt / DAY.dayOfMonth) * DAYS_IN_MONTH) / oct - 1) * 100 : 999;
      },
      render: (r) => {
        const oct = HISTORY[r.customer][4];
        return <Delta pct={oct ? (((r.mt / DAY.dayOfMonth) * DAYS_IN_MONTH) / oct - 1) * 100 : 0} isNew={!oct} />;
      },
    },
    {
      key: "tags",
      label: "Marked as",
      render: (r) => (
        <span className="flex flex-wrap gap-1.5">
          {r.highValue ? <Badge kind="high" /> : null}
          {r.regular ? <Badge kind="regular" /> : null}
        </span>
      ),
    },
  ];

  return (
    <ConsolePage
      title="Sales performance"
      line="What was sold, to whom, and which customers carry the business."
      who="Sales, management and finance."
      when="Invoice data arrives from Dynamics 365."
      why="Management sees which customers and products carry the business."
      tips={["Pick Fibre grade in the product donut.", "Switch to the previous day and watch the figures move.", "Click a customer for its history and prices.", "View as Plant head: rupee values lock."]}
      toolbar={
        <>
          <ToolbarGroup label="Period">
            <Segmented
              label="Period"
              size="sm"
              value={period}
              onChange={(v) => {
                setPeriod(v);
                setDayPick(null);
              }}
              audit
              options={[
                { value: "day", label: `Previous day, ${DAY.productionShort}` },
                { value: "mtd", label: "Month to date" },
              ]}
            />
          </ToolbarGroup>
          <ToolbarGroup label="Product">
            <select
              value={product ?? ""}
              onChange={(e) => setProduct(e.target.value || null)}
              aria-label="Product"
              className="h-8 max-w-[14rem] rounded-[8px] border border-line bg-card px-2 t-small font-medium text-ink"
            >
              <option value="">All products</option>
              {PRODUCTS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </ToolbarGroup>
          <FilterChip label={product ? `Showing ${product}` : "Showing all products"} onClear={product ? () => setProduct(null) : undefined} clearLabel="Clear filter" />
        </>
      }
      after={<Storyboard title="How sales are read" lede="How the screen above is put together." steps={STEPS} />}
    >
      <WidgetGrid>
        {/* row 1: headline figures */}
        <div className="grid gap-[clamp(12px,1.2vw,18px)] sm:grid-cols-2 md:col-span-2 lg:col-span-12 lg:grid-cols-4" data-covers="3.3:9">
          <KpiTile
            label={product ? `${product}, ${periodName}` : `Sales, ${periodName}`}
            value={<AnimatedNumber value={shownMt} />}
            unit="MT"
            spark={dailyMt}
            delta={
              day
                ? { text: `${dayDiff >= 0 ? "Up" : "Down"} ${num(Math.abs(dayDiff), 1)} MT on the day before`, dir: dayDiff >= 0 ? "up" : "down", tone: dayDiff >= 0 ? "good" : "warn" }
                : { text: `Day ${DAY.dayOfMonth} of ${DAYS_IN_MONTH}`, dir: "flat", tone: "neutral" }
            }
          />
          <KpiTile
            label="Sales value"
            value={
              <Money>
                ₹<AnimatedNumber value={shownCr} digits={2} />
              </Money>
            }
            unit={<Money>Cr</Money>}
            delta={{ text: "Invoiced, before tax", dir: "flat", tone: "neutral" }}
          />
          <KpiTile
            label="Average price realised"
            value={
              <Money>
                ₹<AnimatedNumber value={shownPrice} digits={2} />
              </Money>
            }
            unit={<Money>/kg</Money>}
            spark={sees ? PRICE_REALISED : undefined}
            delta={{ text: <Money>Spot today ₹{num(PRICE.spot, 2)}</Money>, dir: "flat", tone: "neutral" }}
          />
          <KpiTile
            label="Month target"
            value={<AnimatedNumber value={reached} />}
            unit="% reached"
            status={projected >= TARGET_MT ? { tone: "good", text: "On pace" } : { tone: "warn", text: "Just behind pace" }}
            target={{ pct: reached, label: `${num(SALES.mtdMt)} of ${num(TARGET_MT)} MT, day ${DAY.dayOfMonth} of ${DAYS_IN_MONTH}` }}
          />
        </div>

        {/* row 2: daily trend and product split */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title={product ? `Sales by day, ${product}` : "Sales by day, by product"}
          sub={`MT invoiced per day, 1 to ${DAY.dayOfMonth} ${DAY.month}.${product ? "" : " Dashed: the daily pace the month target needs."} Click a day.`}
          covers="3.3:9"
          info={`Each column is one day's invoiced quantity, split by product. The dashed line is the month target of ${num(TARGET_MT)} MT spread over ${DAYS_IN_MONTH} days. Legend entries switch a product on and off.`}
          table={
            <DataTable
              caption="Sales by day"
              rowKey={(r) => r.day}
              maxHeight={300}
              columns={[
                { key: "day", label: "Day" },
                ...series.map((s) => ({ key: s.name, label: s.name, align: "right" as const, render: (r: { i: number }) => num(s.values[r.i], 1) })),
                { key: "total", label: "Total", align: "right", render: (r) => <b>{num(dailyMt[r.i], 1)}</b> },
              ]}
              rows={DAY_LABELS.map((d, i) => ({ day: `${d} ${DAY.month}`, i }))}
            />
          }
          csv={{ name: "sales-by-day", headers: ["Day", ...series.map((s) => `${s.name} MT`)], rows: DAY_LABELS.map((d, i) => [d, ...series.map((s) => s.values[i])]) }}
        >
          <StackedColumns
            caption="Sales by day and product"
            labels={DAY_LABELS}
            series={series}
            unit=" MT"
            format={(v) => num(v)}
            height={250}
            tickEvery={4}
            target={product ? undefined : { value: PACE_DAY, label: `Target pace ${num(PACE_DAY)} MT a day` }}
            selected={sel}
            onSelect={setDayPick}
          />
          <p className="mt-3 min-h-6 t-small text-ink-2" aria-live="polite">
            {sel !== null
              ? `${sel + 1} ${DAY.month}: ${num(dailyMt[sel], 1)} MT${product ? ` of ${product}` : ""}${product ? "" : `, ${dailyMt[sel] >= PACE_DAY ? "above" : "below"} the target pace`}.`
              : `Month to date: ${num(dailyMt.reduce((a, b) => a + b, 0))} MT.`}
          </p>
        </Widget>

        <Widget
          className="lg:col-span-4"
          title="By product and grade"
          sub={`${day ? `Previous day, ${DAY.productionShort}` : "Month to date"}. Click one to narrow the screen.`}
          covers="3.3:10"
          info="Quantity sold of each of your chip grades. Clicking a product narrows the daily chart, the customer list and the headline figures to it."
          csv={{ name: "sales-by-product", headers: ["Product", "Grade", "MT"], rows: SALES_BY_PRODUCT.map((p) => [p.product, p.grade, view.byProduct.get(p.product)?.mt ?? 0]) }}
        >
          <Donut
            centerLabel={day ? "Previous day" : "Month to date"}
            unit=" MT"
            format={(v) => num(v)}
            size={160}
            selected={product}
            onSelect={setProduct}
            parts={SALES_BY_PRODUCT.map((p) => ({ name: p.product, value: view.byProduct.get(p.product)?.mt ?? 0, color: PRODUCT_COLOR[p.product] }))}
          />
          <p className="mt-3 t-micro text-ink-3">Fibre grade is Grade 2; the other four are Grade 1.</p>
        </Widget>

        {/* row 3: customers and the open customer */}
        <Widget
          className="md:col-span-2 lg:col-span-5"
          title="By customer"
          sub={product ? `Buyers of ${product}, ${periodName}. Click one for its history.` : `${periodName[0].toUpperCase() + periodName.slice(1)}. Click a customer for its history and prices.`}
          covers="3.3:11 3.3:12"
          info="Quantity sold to each customer in the period. Regular and high-value badges follow rules you agree with us."
          actions={<ToConfirm>Badge rules to confirm</ToConfirm>}
        >
          {customers.length ? (
            <BarList
              ariaLabel="Sales by customer"
              unit="MT"
              format={(v) => num(v)}
              labelWidth="7.5em"
              data={customers.map((c) => ({ label: c.customer, value: c.qty, sub: sees ? `₹${num(c.crore, 2)} Cr` : undefined }))}
              selected={customers.some((c) => c.customer === open) ? open : null}
              onSelect={(l) => {
                setOpen(l);
                setHistMonth(null);
              }}
            />
          ) : (
            <p className="rounded-[12px] bg-paper p-4 text-ink-2">No sales of {product} on this day. Switch to month to date.</p>
          )}
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {customers
              .filter((c) => c.highValue || c.regular)
              .map((c) => (
                <li key={c.customer} className="flex flex-wrap items-center gap-1.5 t-small text-ink-2">
                  {c.customer}: {c.highValue ? <Badge kind="high" /> : null}
                  {c.regular ? <Badge kind="regular" /> : null}
                </li>
              ))}
          </ul>
        </Widget>

        <Widget
          className="md:col-span-2 lg:col-span-7"
          title={`Customer, ${open}`}
          sub="MT per month, last six months. Click a month."
          info="One customer's buying over six months, what it buys this month, and the price it pays against its contract and the spot price."
          actions={
            <span className="flex flex-wrap gap-1.5">
              {openC.highValue ? <Badge kind="high" /> : null}
              {openC.regular ? <Badge kind="regular" /> : null}
            </span>
          }
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={open} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE_OUT }}>
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                <div className="pt-3">
                  <ColumnChart
                    ariaLabel={`${open} sales by month`}
                    unit="MT"
                    height={170}
                    data={HISTORY_MONTHS.map((m, i) => ({ label: m, value: HISTORY[open][i] }))}
                    selected={histMonth}
                    onSelect={(i) => setHistMonth((p) => (p === i ? null : i))}
                  />
                  <p className="mt-3 min-h-6 t-small text-ink-2" aria-live="polite">
                    {histMonth !== null
                      ? `${HISTORY_MONTHS[histMonth]}${histMonth === 5 ? ", to date" : ""}: ${num(HISTORY[open][histMonth])} MT${HISTORY[open][histMonth] ? "" : ", no orders"}.`
                      : `Six months: ${num(HISTORY[open].reduce((a, b) => a + b, 0))} MT.`}
                  </p>
                </div>
                <div>
                  <p className="t-small text-ink-3">What it buys, month to date</p>
                  <ul className="mt-2 space-y-1.5">
                    {PRODUCTS.map((p, i) =>
                      MIX[open][i] ? (
                        <li key={p} className="flex justify-between gap-3 t-small">
                          <button type="button" onClick={() => setProduct(p)} className="text-left text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                            {p}
                          </button>
                          <span className="text-ink t-num">{num(MIX[open][i])} MT</span>
                        </li>
                      ) : null,
                    )}
                  </ul>
                  <p className="mt-4 t-small text-ink-3">Price realised, ₹ per kg</p>
                  {sees ? (
                    <PriceScale realised={realised} contract={CONTRACT_PRICE[open]} spot={PRICE.spot} />
                  ) : (
                    <p className="mt-2 flex items-center gap-2 t-small text-ink-2">
                      <Icon name="lock" size={15} /> Hidden for this role
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </Widget>

        {/* row 4: price trend and target pace */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Price realised, last twelve months"
          sub="Average price realised against the average contract price and spot, ₹ per kg. Hover for any month."
          info="Price realised is invoice value divided by quantity, across all sales in the month. Contract and spot are the same figures as on the contracts page. Shown only to roles allowed to see prices."
          table={
            sees ? (
              <DataTable
                caption="Prices by month"
                rowKey={(r) => r.m}
                columns={[
                  { key: "m", label: "Month" },
                  { key: "r", label: "Realised", align: "right", render: (r) => num(r.r, 2) },
                  { key: "c", label: "Contract", align: "right", render: (r) => num(r.c, 2) },
                  { key: "s", label: "Spot", align: "right", render: (r) => num(r.s, 2) },
                ]}
                rows={PRICE_MONTHS.map((m, i) => ({ m, r: PRICE_REALISED[i], c: PRICE_CONTRACT[i], s: PRICE_SPOT[i] }))}
              />
            ) : undefined
          }
          csv={sees ? { name: "price-realised", headers: ["Month", "Realised", "Contract", "Spot"], rows: PRICE_MONTHS.map((m, i) => [m, PRICE_REALISED[i], PRICE_CONTRACT[i], PRICE_SPOT[i]]) } : undefined}
        >
          {sees ? (
            <LineChart
              ariaLabel="Average price realised, contract price and spot price by month"
              unit="₹/kg"
              height={250}
              min={84}
              format={(v) => num(v, 2)}
              labels={PRICE_MONTHS}
              tickEvery={2}
              series={[
                { name: "Realised", color: "var(--color-pet)", values: PRICE_REALISED, area: true },
                { name: "Contract", color: "#6a4ce2", values: PRICE_CONTRACT },
                { name: "Spot", color: "#257de0", values: PRICE_SPOT, dashed: true },
              ]}
            />
          ) : (
            <div className="grid min-h-[200px] place-items-center rounded-[14px] border border-dashed border-line p-8 text-center">
              <div>
                <Icon name="lock" size={26} className="mx-auto text-ink-3" />
                <p className="mt-3 font-semibold text-ink">Prices are hidden for this role</p>
              </div>
            </div>
          )}
        </Widget>

        <Widget
          className="md:col-span-2 lg:col-span-4"
          title="Against the month target"
          sub={`Target ${num(TARGET_MT)} MT for ${DAY.month}`}
          info={`The target spread evenly over ${DAYS_IN_MONTH} days gives where sales should be by day ${DAY.dayOfMonth}. The month is projected from the daily average so far.`}
        >
          <div className="space-y-5">
            <Bullet label="Sold so far" value={SALES.mtdMt} target={paceToDate} unit=" MT" format={(v) => num(v)} note={SALES.mtdMt >= paceToDate ? "Ahead of pace" : `${num(paceToDate - SALES.mtdMt)} MT behind pace`} />
            <Bullet
              label="Projected for the month"
              value={projected}
              target={TARGET_MT}
              unit=" MT"
              format={(v) => num(v)}
              note={projected >= TARGET_MT ? "On pace for the target" : `On pace for ${num(projected)} MT, ${num((projected / TARGET_MT) * 100)}% of target`}
            />
          </div>
          <div className="mt-5">
            <ToConfirm>Target to be confirmed with you</ToConfirm>
          </div>
        </Widget>

        {/* row 5: the customer table */}
        <Widget
          className="md:col-span-2 lg:col-span-12"
          title="Customers"
          sub={`${customers.length} customers, ${product ? `${product}, ` : ""}${periodName}. Click a row to open the customer.`}
          covers="3.3:11 3.3:12"
          info="Every customer with sales in the period: quantity, share, value, price realised and contract price, and whether this month is on pace against October. Search, sort or download."
          csv={{
            name: "sales-by-customer",
            headers: ["Customer", "MT", ...(sees ? ["₹ Cr", "Realised ₹/kg", "Contract ₹/kg"] : []), "Regular", "High value"],
            rows: customers.map((c) => [
              c.customer,
              c.qty,
              ...(sees ? [Math.round(c.crore * 100) / 100, Math.round(((c.crore * 1e7) / (c.qty * 1000)) * 100) / 100, CONTRACT_PRICE[c.customer] ?? ""] : []),
              c.regular ? "Yes" : "No",
              c.highValue ? "Yes" : "No",
            ]),
          }}
        >
          <DataTable
            caption="Sales by customer"
            columns={custColumns}
            rows={customers}
            rowKey={(r) => r.customer}
            search={(r) => r.customer}
            onRowClick={(r) => {
              setOpen(r.customer);
              setHistMonth(null);
            }}
            selectedKey={open}
          />
        </Widget>
      </WidgetGrid>
    </ConsolePage>
  );
}
