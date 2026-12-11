"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { StatusChip, type Status } from "@/components/ui/StatusChip";

/**
 * One figure on a dashboard: label, value, unit and one quiet line. With an
 * href it opens the dashboard behind it.
 */
export function Kpi({
  label,
  value,
  unit,
  sub,
  status,
  href,
  big = false,
  covers,
  className = "",
  children,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  sub?: ReactNode;
  status?: { status: Status; text: string };
  href?: string;
  big?: boolean;
  covers?: string[];
  className?: string;
  children?: ReactNode;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="t-small text-ink-2">{label}</p>
        {href ? (
          <Icon
            name="arrowUpRight"
            size={17}
            className="shrink-0 text-ink-3 transition-transform duration-300 group-hover/k:translate-x-0.5 group-hover/k:-translate-y-0.5 group-hover/k:text-ink"
          />
        ) : null}
      </div>
      <p
        className={
          "mt-3 flex flex-wrap items-baseline gap-x-1.5 font-semibold text-ink " +
          (big ? "text-[clamp(2.6rem,3.6vw,3.8rem)] leading-none tracking-[-0.025em]" : "text-[clamp(1.7rem,2vw,2.1rem)] leading-none tracking-[-0.015em]")
        }
      >
        <span>{value}</span>
        {unit ? <span className="text-[1rem] font-medium tracking-normal text-ink-3">{unit}</span> : null}
      </p>
      {sub ? <p className="mt-2.5 t-small text-ink-3">{sub}</p> : null}
      {status ? (
        <div className="mt-3">
          <StatusChip status={status.status}>{status.text}</StatusChip>
        </div>
      ) : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </>
  );
  const cls =
    "group/k block rounded-[18px] border border-line-2 bg-card p-5 transition-[border-color,box-shadow] duration-200 " +
    (href ? "no-underline hover:border-ink-3 hover:shadow-[0_12px_28px_-20px_rgb(8_26_23/0.45)] " : "") +
    className;
  const dc = covers?.length ? covers.join(" ") : undefined;
  return href ? (
    <Link href={href} className={cls} data-covers={dc}>
      {body}
    </Link>
  ) : (
    <div className={cls} data-covers={dc}>
      {body}
    </div>
  );
}

/** A titled block inside a dashboard screen. */
export function Panel({
  title,
  sub,
  right,
  children,
  className = "",
  covers,
}: {
  title: string;
  sub?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  covers?: string[];
}) {
  return (
    <section
      data-covers={covers?.length ? covers.join(" ") : undefined}
      className={"min-w-0 rounded-[18px] border border-line-2 bg-card p-[clamp(16px,2vw,28px)] " + className}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="t-h3 text-ink">{title}</h3>
          {sub ? <p className="mt-1 t-small text-ink-3">{sub}</p> : null}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}
