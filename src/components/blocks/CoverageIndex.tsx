"use client";

import { useMemo, useState } from "react";
import { CLAUSES, POINT_COUNT, type Clause } from "@/content/requirement";
import Link from "next/link";
import coverageMap from "@/content/coverage-map.json";
import { PAGES } from "@/content/site";
import { Icon } from "@/components/ui/Icon";
import { SectionHead } from "@/components/ui/SectionHead";

const MAP = coverageMap as Record<string, string>;
const TITLE = Object.fromEntries(PAGES.map((p) => [p.href, p.title]));

const domId = (c: Clause) => `brief-${c.id.replace(".", "-")}`;

/**
 * The whole requirement, clause by clause, with a link to the page where each
 * point is shown. The page for each point comes from the coverage audit.
 */
export function CoverageIndex() {
  const [open, setOpen] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!q) return CLAUSES.map((c) => ({ c, points: c.groups.flatMap((g) => g.points) }));
    return CLAUSES.map((c) => ({
      c,
      points: c.groups
        .flatMap((g) => g.points)
        .filter((p) => p.text.toLowerCase().includes(q) || c.title.toLowerCase().includes(q)),
    })).filter((x) => x.points.length > 0);
  }, [q]);

  const matchCount = filtered.reduce((s, x) => s + x.points.length, 0);

  return (
    <section id="coverage" data-field="paper-2" className="pt-[calc(var(--nav-h)+clamp(48px,6vw,96px))] pb-[clamp(64px,8vw,128px)]">
      <div className="wrap">
        <div className="grid items-end gap-x-10 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHead as="h1" title="Every point of your requirement, and where to see it" wide>
              {POINT_COUNT} points across 14 sections. Open a section and press Show to go to the
              place on the site that answers the point.
            </SectionHead>
          </div>
          <div className="lg:col-span-5">
            <label className="block">
              <span className="t-small text-[var(--fg-2)]">Find a point</span>
              <span className="relative mt-1.5 block">
                <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="spot price, ageing, response timer"
                  className="h-12 w-full rounded-[10px] border border-[var(--rule)] bg-card pr-4 pl-11 text-ink placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-pet)]"
                />
              </span>
            </label>
            <p className="mt-2 t-small text-[var(--fg-3)] t-num" aria-live="polite">
              {q ? `${matchCount} ${matchCount === 1 ? "point matches" : "points match"}` : `${POINT_COUNT} points`}
            </p>
          </div>
        </div>

        <div className="mt-10 gap-x-8 lg:columns-2">
          {filtered.map(({ c, points }) => {
            const id = domId(c);
            const isOpen = q ? true : open.includes(id);
            return (
              <details
                key={c.id}
                id={id}
                open={isOpen}
                onToggle={(e) => {
                  if (q) return;
                  const now = (e.currentTarget as HTMLDetailsElement).open;
                  setOpen((prev) => (now ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((x) => x !== id)));
                }}
                className="group/cl mb-2 break-inside-avoid scroll-mt-24 overflow-hidden rounded-[12px] border border-[var(--rule)] bg-card"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[color-mix(in_oklab,var(--color-ink)_4%,transparent)] [&::-webkit-details-marker]:hidden">
                  <span className="w-9 shrink-0 font-semibold text-[var(--color-pet)] t-num">{c.id}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-medium text-ink">{c.title}</span>
                    <span className="block t-micro text-ink-3 t-num">
                      {points.length} {points.length === 1 ? "point" : "points"}
                    </span>
                  </span>
                  <Icon
                    name="chevronDown"
                    size={18}
                    className="shrink-0 text-ink-3 transition-transform duration-300 group-open/cl:rotate-180"
                  />
                </summary>
                <ul className="border-t border-line-2">
                  {points.map((p) => (
                    <li key={p.id} className="flex items-start gap-3 border-b border-line-2 px-4 py-2 last:border-b-0">
                      <Icon name="check" size={15} strokeWidth={2.4} className="mt-1 shrink-0 text-[var(--color-pet)]" />
                      <span className={"min-w-0 flex-1 t-small text-ink-2 " + (p.statement ? "italic" : "")}>{p.text}</span>
                      {MAP[p.id] ? (
                        <Link
                          href={`${MAP[p.id]}?point=${encodeURIComponent(p.id)}`}
                          className="shrink-0 rounded-md px-2 py-0.5 t-small font-semibold text-[var(--accent)] underline decoration-[color-mix(in_oklab,var(--accent)_35%,transparent)] underline-offset-4 hover:decoration-[var(--accent)]"
                          aria-label={`Show on ${TITLE[MAP[p.id]]}: ${p.text}`}
                          title={TITLE[MAP[p.id]]}
                        >
                          Show
                        </Link>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
          {filtered.length === 0 ? (
            <p className="rounded-[12px] border border-[var(--rule)] bg-card p-5 text-ink-2">
              No point of the brief contains “{query}”. Try a shorter word.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
