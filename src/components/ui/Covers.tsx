"use client";

import { useCallback, useState, type ElementType, type ReactNode } from "react";
import { useLenis } from "lenis/react";
import { clause, pointsOf, type Point } from "@/content/requirement";
import { useDemo } from "@/lib/demo";
import { Icon } from "./Icon";

/**
 * Marks a block as the answer to one or more points of the brief.
 * `data-covers` is also what scripts/coverage-audit reads, so every point of
 * the brief that the page claims to show has to be wrapped in one of these.
 */
export function Covers({
  ids,
  children,
  className = "",
  as,
  dim = true,
}: {
  ids: string[];
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** fade when another point is being pointed at */
  dim?: boolean;
}) {
  const { focusPoint } = useDemo();
  const Tag: ElementType = as ?? "div";
  const on = focusPoint !== null && ids.includes(focusPoint);
  const off = dim && focusPoint !== null && !on;
  return (
    <Tag
      data-covers={ids.join(" ")}
      data-covered={on ? "on" : off ? "off" : undefined}
      className={
        "transition-[opacity,box-shadow,background-color] duration-200 " +
        "data-[covered=off]:opacity-35 " +
        "data-[covered=on]:shadow-[0_0_0_2px_var(--accent-fill),0_0_0_6px_color-mix(in_oklab,var(--accent-fill)_22%,transparent)] " +
        "data-[covered=on]:rounded-[10px] " +
        className
      }
    >
      {children}
    </Tag>
  );
}

/** The clause number as the brief writes it, linking to the coverage index. */
export function ClauseRef({ id, className = "" }: { id: string; className?: string }) {
  return (
    <a
      href={`#brief-${id.replace(".", "-")}`}
      className={`clause-ref no-underline hover:border-[var(--fg-3)] hover:text-[var(--fg)] transition-colors ${className}`}
      title={`Brief ${id}: ${clause(id).title}`}
    >
      <span className="opacity-70">Brief</span>
      {id}
    </a>
  );
}

function PointRow({
  p,
  active,
  onEnter,
  onLeave,
  onPick,
}: {
  p: Point;
  active: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onPick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onFocus={onEnter}
        onBlur={onLeave}
        onClick={onPick}
        aria-pressed={active}
        className={
          "group/pt flex w-full items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-left t-small transition-colors pointer-coarse:py-3 " +
          "hover:bg-[color-mix(in_oklab,var(--fg)_7%,transparent)] " +
          (active ? "bg-[color-mix(in_oklab,var(--accent-fill)_18%,transparent)] text-[var(--fg)]" : "text-[var(--fg-2)]")
        }
      >
        <span
          className={
            "mt-[3px] grid size-4 shrink-0 place-items-center rounded-full border transition-colors " +
            (active
              ? "border-[var(--accent-fill)] bg-[var(--accent-fill)] text-[var(--on-accent)]"
              : "border-[var(--rule)] text-[var(--fg-3)] group-hover/pt:border-[var(--fg-3)]")
          }
        >
          <Icon name="check" size={10} strokeWidth={2.6} />
        </span>
        <span className={p.statement ? "italic" : undefined}>{p.text}</span>
      </button>
    </li>
  );
}

/**
 * The brief's own bullets for one or more clauses. Pointing at a line lights
 * the part of the screen that answers it; picking it scrolls there and holds.
 */
export function CoverageList({
  clauses,
  title = "What this screen covers",
  className = "",
  columns = 1,
}: {
  clauses: string[];
  title?: string;
  className?: string;
  columns?: 1 | 2 | 3;
}) {
  const { focusPoint, setFocusPoint } = useDemo();
  const [pinned, setPinned] = useState<string | null>(null);
  const lenis = useLenis();
  const total = pointsOf(...clauses).length;

  const pick = useCallback(
    (id: string) => {
      if (pinned === id) {
        setPinned(null);
        setFocusPoint(null);
        return;
      }
      setPinned(id);
      setFocusPoint(id);
      const target = document.querySelector<HTMLElement>(`[data-covers~="${id}"]`);
      if (target) {
        const rect = target.getBoundingClientRect();
        const inView = rect.top > 90 && rect.bottom < window.innerHeight - 40;
        if (!inView) {
          if (lenis) lenis.scrollTo(target, { offset: -window.innerHeight * 0.3, duration: 0.9 });
          else target.scrollIntoView({ block: "center" });
        }
      }
    },
    [lenis, pinned, setFocusPoint],
  );

  const cols = columns === 3 ? "lg:columns-3 sm:columns-2" : columns === 2 ? "sm:columns-2" : "";

  return (
    <div className={className}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="t-h4 text-[var(--fg)]">{title}</h4>
        <p className="t-micro text-[var(--fg-3)] t-num">
          {total} {total === 1 ? "point" : "points"} from brief {clauses.join(", ")}
        </p>
      </div>
      <div className={`${cols} gap-x-6`}>
        {clauses.map((cid) =>
          clause(cid).groups.map((g, gi) => (
            <div key={`${cid}-${gi}`} className="mb-3 break-inside-avoid">
              {g.title ? (
                <p className="t-micro mb-1 px-2.5 text-[var(--fg-3)]">
                  {cid} {g.title}
                </p>
              ) : null}
              <ul>
                {g.points.map((p) => (
                  <PointRow
                    key={p.id}
                    p={p}
                    active={focusPoint === p.id}
                    onEnter={() => setFocusPoint(p.id)}
                    onLeave={() => setFocusPoint(pinned)}
                    onPick={() => pick(p.id)}
                  />
                ))}
              </ul>
            </div>
          )),
        )}
      </div>
    </div>
  );
}
