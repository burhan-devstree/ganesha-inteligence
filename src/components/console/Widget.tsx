"use client";

/**
 * Building blocks for a console dashboard:
 * - ConsolePage: title, one line, the who / when / why facts, things to try, a sticky
 *   filter bar, then the widget grid. Wraps the grid in the role gate.
 * - Widget: a titled card with "what is this", table view, full screen and CSV download.
 * - KpiTile: a figure with its change, a sparkline, an optional target and a status word.
 * - DataTable: sortable, searchable, paged rows.
 */

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { DashGate } from "@/components/dash/DashTabs";
import { Sparkline } from "@/components/charts/Bars";
import { Icon, type IconName } from "@/components/ui/Icon";
import { EASE_OUT } from "@/lib/motion";

/* ------------------------------------------------------------------ page */

export function ConsolePage({
  title,
  line,
  who,
  when,
  why,
  tips,
  toolbar,
  children,
  after,
}: {
  title: string;
  line: ReactNode;
  who: ReactNode;
  when: ReactNode;
  why: ReactNode;
  /** short "try this" prompts */
  tips?: string[];
  /** filters, sticky under the console bar */
  toolbar?: ReactNode;
  /** the widget grid */
  children: ReactNode;
  /** sections under the dashboard, such as how it is made */
  after?: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <>
      <section data-field="paper" className="border-b border-line-2 px-[clamp(16px,2vw,28px)] pt-[clamp(20px,2.4vw,32px)] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
          <div className="min-w-0 max-w-[62rem]">
            <h1 className="font-[family-name:var(--font-heading)] text-[clamp(1.6rem,1.2vw+1.1rem,2.25rem)] leading-tight font-bold tracking-[-0.015em] text-ink">
              {title}
            </h1>
            <p className="mt-1.5 max-w-[70ch] text-ink-2">{line}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e8f1fb] px-3 py-1 t-small font-medium text-[#1c5fa8]">
            <Icon name="info" size={14} />
            Sample data
          </span>
        </div>
        <dl className="mt-4 grid gap-x-8 gap-y-2 t-small md:grid-cols-3">
          {[
            ["Who uses it", who],
            ["Starts when", when],
            ["Why it matters", why],
          ].map(([k, v]) => (
            <div key={String(k)} className="min-w-0">
              <dt className="t-micro font-semibold text-ink-3">{k}</dt>
              <dd className="text-ink-2">{v}</dd>
            </div>
          ))}
        </dl>
        {tips?.length ? (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Things to try">
            {tips.map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-pet-soft)] px-3 py-1 t-small text-ink">
                <Icon name="hand" size={14} className="shrink-0 text-[var(--color-pet)]" />
                {t}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      {toolbar ? (
        <div
          data-field="card"
          className="sticky top-[calc(var(--nav-h)+var(--sub-h))] z-30 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-[clamp(16px,2vw,28px)] py-2.5 shadow-[0_8px_16px_-14px_rgb(8_26_23/0.4)]"
        >
          {toolbar}
        </div>
      ) : null}
      <section data-field="paper-2" className="px-[clamp(12px,2vw,28px)] py-[clamp(16px,2vw,28px)]">
        <DashGate href={pathname}>{children}</DashGate>
      </section>
      {after}
    </>
  );
}

/** A 12-column grid for widgets. Give each Widget a span such as "lg:col-span-8". */
export function WidgetGrid({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={"grid grid-cols-1 gap-[clamp(12px,1.2vw,18px)] md:grid-cols-2 lg:grid-cols-12 " + className}>{children}</div>;
}

/** A label for a filter in the toolbar. */
export function ToolbarGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="t-micro font-semibold text-ink-3">{label}</span>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- widget */

export type Csv = { name: string; headers: string[]; rows: (string | number)[][] };

function downloadCsv(csv: Csv) {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const text = [csv.headers, ...csv.rows].map((r) => r.map(esc).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${csv.name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function IconButton({ icon, label, onClick, pressed }: { icon: IconName; label: string; onClick: () => void; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={
        "grid size-8 place-items-center rounded-[8px] transition-colors " +
        (pressed ? "bg-[var(--color-pet-soft)] text-[var(--color-pet)]" : "text-ink-3 hover:bg-paper-2 hover:text-ink")
      }
    >
      <Icon name={icon} size={16} />
    </button>
  );
}

export function Widget({
  title,
  sub,
  info,
  table,
  csv,
  actions,
  children,
  className = "",
  bodyClassName = "",
  covers,
  id,
}: {
  title: ReactNode;
  sub?: ReactNode;
  /** what the widget shows and how the figure is worked out */
  info?: ReactNode;
  /** the same data as a table, for the table view */
  table?: ReactNode;
  csv?: Csv;
  /** extra controls in the header, such as a small toggle */
  actions?: ReactNode;
  children: ReactNode;
  /** grid placement, e.g. "lg:col-span-8" */
  className?: string;
  bodyClassName?: string;
  /** requirement points this widget shows */
  covers?: string;
  id?: string;
}) {
  const [asTable, setAsTable] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [full, setFull] = useState(false);
  const infoId = useId();

  const header = (inModal: boolean) => (
    <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-2 sm:px-5">
      <div className="min-w-0">
        <h3 className="font-[family-name:var(--font-heading)] text-[1.02rem] leading-snug font-semibold text-ink">{title}</h3>
        {sub ? <p className="mt-0.5 t-micro text-ink-3">{sub}</p> : null}
      </div>
      <div className="-mr-1.5 flex shrink-0 items-center gap-0.5">
        {actions}
        {info ? (
          <IconButton icon="info" label="What this shows" onClick={() => setShowInfo((v) => !v)} pressed={showInfo} />
        ) : null}
        {table ? <IconButton icon="table" label={asTable ? "Show the chart" : "Show as a table"} onClick={() => setAsTable((v) => !v)} pressed={asTable} /> : null}
        {csv ? <IconButton icon="download" label="Download as CSV" onClick={() => downloadCsv(csv)} /> : null}
        {inModal ? (
          <IconButton icon="x" label="Close" onClick={() => setFull(false)} />
        ) : (
          <IconButton icon="maximize" label="Open full screen" onClick={() => setFull(true)} />
        )}
      </div>
    </div>
  );

  const body = (
    <>
      <AnimatePresence initial={false}>
        {showInfo && info ? (
          <motion.div
            id={infoId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="mx-4 mb-2 rounded-[10px] bg-[#eef5fc] px-3 py-2 t-small text-[#18406e] sm:mx-5">{info}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <div className={"min-w-0 px-4 pb-4 sm:px-5 " + bodyClassName}>{asTable && table ? table : children}</div>
    </>
  );

  return (
    <>
      <article
        id={id}
        data-covers={covers}
        data-field="card"
        className={"flex min-w-0 flex-col rounded-[16px] border border-line bg-card shadow-[0_1px_0_rgb(8_26_23/0.04)] " + className}
      >
        {header(false)}
        {body}
      </article>
      {full ? <FullScreen onClose={() => setFull(false)}>{
        <div data-field="card" className="flex max-h-full flex-col overflow-auto rounded-[18px] bg-card">
          {header(true)}
          {body}
        </div>
      }</FullScreen> : null}
    </>
  );
}

function FullScreen({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      data-lenis-prevent
      className="fixed inset-0 z-[200] grid place-items-center bg-[rgb(8_26_23/0.55)] p-[clamp(8px,3vw,40px)]"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="max-h-full w-full max-w-[1280px]">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ kpi */

export type Tone = "good" | "warn" | "bad" | "neutral";

const TONE: Record<Tone, { icon: IconName; cls: string }> = {
  good: { icon: "check", cls: "text-[var(--color-good-ink)]" },
  warn: { icon: "alert", cls: "text-[var(--color-warn-ink)]" },
  bad: { icon: "alert", cls: "text-[var(--color-critical-ink)]" },
  neutral: { icon: "dot", cls: "text-ink-3" },
};

export function KpiTile({
  label,
  value,
  unit,
  delta,
  spark,
  sparkColor = "var(--color-pet)",
  target,
  status,
  onClick,
  selected,
  covers,
  className = "",
}: {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  /** e.g. { text: "Up 1.1 MT on the day before", dir: "up", tone: "good" } */
  delta?: { text: ReactNode; dir: "up" | "down" | "flat"; tone: Tone };
  spark?: number[];
  sparkColor?: string;
  /** progress to a target, 0 to 100, with a label */
  target?: { pct: number; label: ReactNode };
  /** a status word with its icon, e.g. { tone: "warn", text: "Below plan" } */
  status?: { tone: Tone; text: ReactNode };
  onClick?: () => void;
  selected?: boolean;
  covers?: string;
  className?: string;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      aria-pressed={onClick ? !!selected : undefined}
      data-covers={covers}
      className={
        "flex min-w-0 flex-col rounded-[16px] border bg-card p-4 text-left transition-[border-color,box-shadow] sm:p-5 " +
        (selected ? "border-ink shadow-[0_0_0_1px_var(--color-ink)] " : "border-line ") +
        (onClick ? "cursor-pointer hover:border-ink-3 " : "") +
        className
      }
    >
      <span className="flex items-start justify-between gap-2">
        <span className="t-small text-ink-2">{label}</span>
        {status ? (
          <span className={"inline-flex shrink-0 items-center gap-1 t-micro font-semibold " + TONE[status.tone].cls}>
            <Icon name={TONE[status.tone].icon} size={13} />
            {status.text}
          </span>
        ) : null}
      </span>
      <span className="mt-2 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
        <span className="shrink-0 font-[family-name:var(--font-heading)] text-[clamp(1.6rem,1.4vw+1rem,2.3rem)] leading-none font-bold whitespace-nowrap text-ink t-num">
          {value}
          {unit ? <span className="ml-1 text-[0.45em] font-medium text-ink-3">{unit}</span> : null}
        </span>
        {spark?.length ? (
          <span className="ml-auto w-[min(120px,100%)] shrink-0 [&_svg]:h-auto [&_svg]:w-full">
            <Sparkline values={spark} color={sparkColor} width={120} height={34} label={`Trend of ${typeof label === "string" ? label : "this figure"}`} />
          </span>
        ) : null}
      </span>
      {delta ? (
        <span className={"mt-2 inline-flex items-center gap-1 t-micro font-semibold " + TONE[delta.tone].cls}>
          {delta.dir !== "flat" ? <Icon name="arrowRight" size={13} className={delta.dir === "up" ? "-rotate-90" : "rotate-90"} /> : null}
          {delta.text}
        </span>
      ) : null}
      {target ? (
        <span className="mt-3 block">
          <span className="block h-1.5 overflow-hidden rounded-full bg-paper-2">
            <motion.span
              className="block h-full rounded-full bg-[var(--color-pet)]"
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.min(100, target.pct)}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
            />
          </span>
          <span className="mt-1 block t-micro text-ink-3">{target.label}</span>
        </span>
      ) : null}
    </Tag>
  );
}

/* ---------------------------------------------------------------- table */

export type Column<R> = {
  key: string;
  label: string;
  align?: "left" | "right";
  /** cell content; defaults to the row's value at key */
  render?: (r: R) => ReactNode;
  /** the value to sort by; omit to make the column unsortable */
  sort?: (r: R) => number | string;
  className?: string;
};

export function DataTable<R>({
  columns,
  rows,
  rowKey,
  search,
  pageSize = 0,
  onRowClick,
  selectedKey,
  caption,
  empty = "Nothing matches this filter.",
  maxHeight,
}: {
  columns: Column<R>[];
  rows: R[];
  rowKey: (r: R) => string;
  /** text to search on; shows a search box when given */
  search?: (r: R) => string;
  /** rows per page; 0 shows all */
  pageSize?: number;
  onRowClick?: (r: R) => void;
  selectedKey?: string | null;
  caption: string;
  empty?: string;
  maxHeight?: number;
}) {
  const [sortBy, setSortBy] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);

  const shown = useMemo(() => {
    let out = rows;
    if (search && q.trim()) {
      const needle = q.trim().toLowerCase();
      out = out.filter((r) => search(r).toLowerCase().includes(needle));
    }
    if (sortBy) {
      const col = columns.find((c) => c.key === sortBy.key);
      if (col?.sort) {
        const f = col.sort;
        out = [...out].sort((a, b) => {
          const x = f(a);
          const y = f(b);
          return (x < y ? -1 : x > y ? 1 : 0) * sortBy.dir;
        });
      }
    }
    return out;
  }, [rows, q, sortBy, columns, search]);

  const pages = pageSize ? Math.max(1, Math.ceil(shown.length / pageSize)) : 1;
  const p = Math.min(page, pages - 1);
  const slice = pageSize ? shown.slice(p * pageSize, p * pageSize + pageSize) : shown;

  return (
    <div className="min-w-0">
      {search ? (
        <label className="mb-3 flex h-9 max-w-[320px] items-center gap-2 rounded-[8px] border border-line bg-card px-3 focus-within:border-ink-3">
          <Icon name="search" size={15} className="text-ink-3" />
          <span className="sr-only">Search {caption}</span>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent t-small outline-none"
          />
        </label>
      ) : null}
      <div className="overflow-auto scroll-thin" style={maxHeight ? { maxHeight } : undefined} data-lenis-prevent={maxHeight ? true : undefined}>
        <table className="w-full border-collapse t-small">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 z-[1] bg-card">
            <tr className="border-b border-line">
              {columns.map((c) => {
                const on = sortBy?.key === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={on ? (sortBy!.dir === 1 ? "ascending" : "descending") : undefined}
                    className={"px-2.5 py-2 font-semibold whitespace-nowrap text-ink-3 " + (c.align === "right" ? "text-right" : "text-left")}
                  >
                    {c.sort ? (
                      <button
                        type="button"
                        onClick={() => setSortBy(on ? { key: c.key, dir: sortBy!.dir === 1 ? -1 : 1 } : { key: c.key, dir: -1 })}
                        className={"inline-flex items-center gap-1 hover:text-ink " + (on ? "text-ink" : "")}
                      >
                        {c.label}
                        <Icon
                          name="chevronDown"
                          size={13}
                          className={"transition-transform " + (on ? (sortBy!.dir === 1 ? "rotate-180" : "") : "opacity-30")}
                        />
                      </button>
                    ) : (
                      c.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {slice.map((r) => {
              const k = rowKey(r);
              const sel = selectedKey === k;
              return (
                <tr
                  key={k}
                  onClick={onRowClick ? () => onRowClick(r) : undefined}
                  onKeyDown={onRowClick ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onRowClick(r)) : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-selected={onRowClick ? sel : undefined}
                  className={
                    "border-b border-line-2 " +
                    (onRowClick ? "cursor-pointer hover:bg-paper focus-visible:outline-2 focus-visible:outline-[var(--color-pet)] " : "") +
                    (sel ? "bg-[var(--color-pet-soft)]" : "")
                  }
                >
                  {columns.map((c) => (
                    <td key={c.key} className={"px-2.5 py-2 text-ink t-num " + (c.align === "right" ? "text-right whitespace-nowrap " : "") + (c.className ?? "")}>
                      {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "")}
                    </td>
                  ))}
                </tr>
              );
            })}
            {!slice.length ? (
              <tr>
                <td colSpan={columns.length} className="px-2.5 py-6 text-center text-ink-3">
                  {empty}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {pageSize && pages > 1 ? (
        <div className="mt-2 flex items-center justify-between gap-3 t-micro text-ink-3">
          <span>
            {p * pageSize + 1} to {Math.min(shown.length, (p + 1) * pageSize)} of {shown.length}
          </span>
          <span className="flex gap-1">
            <button type="button" disabled={p === 0} onClick={() => setPage(p - 1)} className="rounded-[6px] border border-line px-2 py-1 disabled:opacity-35">
              Previous
            </button>
            <button type="button" disabled={p >= pages - 1} onClick={() => setPage(p + 1)} className="rounded-[6px] border border-line px-2 py-1 disabled:opacity-35">
              Next
            </button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
