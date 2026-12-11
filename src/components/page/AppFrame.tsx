"use client";

import { type ReactNode } from "react";
import { ROLES, type RoleId } from "@/content/roles";
import { DAY } from "@/content/sample";
import { SEES_VALUES } from "@/content/site";
import { useDemo } from "@/lib/demo";
import { Icon, type IconName } from "@/components/ui/Icon";

function Mark() {
  return (
    <svg width="22" height="18" viewBox="0 0 26 22" aria-hidden>
      <rect x="1" y="14" width="11" height="7" rx="3.5" fill="var(--color-pet)" />
      <rect x="14" y="14" width="11" height="7" rx="3.5" fill="var(--color-pet)" opacity=".7" />
      <rect x="7.5" y="5" width="11" height="7" rx="3.5" fill="var(--color-pet)" opacity=".45" />
    </svg>
  );
}

/** "View as" control. Changing it changes what every screen shows. */
export function RoleSwitch({ className = "" }: { className?: string }) {
  const { role, setRole } = useDemo();
  return (
    <label className={"flex min-w-0 max-w-full items-center gap-2.5 " + className}>
      <span className="t-small whitespace-nowrap text-[var(--fg-3)]">View as</span>
      <span className="relative min-w-0">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as RoleId)}
          className="h-10 w-full max-w-full min-w-0 appearance-none truncate rounded-[10px] border border-[var(--rule)] bg-[var(--bg)] pr-9 pl-3 font-medium text-[var(--fg)] focus-visible:outline-2 focus-visible:outline-[var(--accent-fill)]"
        >
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.short}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          size={16}
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--fg-3)]"
        />
      </span>
    </label>
  );
}

export function useSeesValues(): boolean {
  const { role } = useDemo();
  return SEES_VALUES[role];
}

/**
 * Shows a price or money value only to roles allowed to see it; everyone else
 * sees a lock in its place.
 */
export function Money({ children, className = "" }: { children: ReactNode; className?: string }) {
  const sees = useSeesValues();
  if (sees) return <>{children}</>;
  return (
    <span className={"inline-flex items-center gap-1.5 text-[var(--fg-3)] " + className}>
      <Icon name="lock" size={15} />
      <span className="text-[0.85em] font-medium">Hidden for this role</span>
    </span>
  );
}

/**
 * The product itself, drawn as an app window: header with plant and data time,
 * an optional toolbar, then the screen. Always white, whatever the section.
 */
export function AppFrame({
  title,
  icon,
  toolbar,
  children,
  roleSwitch = true,
  className = "",
  bodyClassName = "",
}: {
  title: string;
  icon?: IconName;
  toolbar?: ReactNode;
  children: ReactNode;
  roleSwitch?: boolean;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div
      data-field="card"
      className={
        "overflow-hidden rounded-[28px] border border-line shadow-[0_40px_80px_-48px_rgb(8_26_23/0.55),0_2px_0_rgb(8_26_23/0.04)] " +
        className
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line-2 bg-[#fbfdf9] px-[clamp(16px,2.4vw,32px)] py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-pet-soft">
            {icon ? <Icon name={icon} size={20} className="text-[var(--color-pet)]" /> : <Mark />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[1.15rem] leading-tight font-semibold text-ink">{title}</p>
            <p className="t-small text-ink-3">
              PET Chips, Plant 1. Data as of {DAY.dataAsOf}, {DAY.today}
            </p>
          </div>
        </div>
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fb] px-3 py-1 t-small font-medium text-[#1c5fa8]">
            <Icon name="info" size={14} />
            Sample data
          </span>
          {roleSwitch ? <RoleSwitch className="[.in-dash_&]:md:hidden" /> : null}
        </div>
      </div>
      {toolbar ? (
        <div className="flex flex-wrap items-center gap-3 border-b border-line-2 px-[clamp(16px,2.4vw,32px)] py-3">
          {toolbar}
        </div>
      ) : null}
      <div className={"p-[clamp(16px,2.4vw,36px)] " + bodyClassName}>{children}</div>
    </div>
  );
}

/** A screen section: heading, what to try, then the frame. */
export function ScreenSection({
  title = "The screen",
  lede,
  tips,
  children,
  field = "paper-2",
  id,
}: {
  title?: string;
  lede?: ReactNode;
  tips?: string[];
  children: ReactNode;
  field?: "paper" | "paper-2" | "bottle" | "floor";
  id?: string;
}) {
  return (
    <section id={id} data-field={field} className="py-[var(--screen-pad,clamp(72px,9vw,148px))]">
      <div className="mx-auto w-[min(100%-2*var(--gutter),1440px)]">
        <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="t-h2 max-w-[20ch] text-[var(--fg)]">{title}</h2>
            {lede ? <p className="mt-5 max-w-[56ch] t-lede text-[var(--fg-2)]">{lede}</p> : null}
          </div>
          {tips?.length ? (
            <ul className="lg:col-span-5">
              {tips.map((t) => (
                <li key={t} className="flex items-start gap-3 border-t border-[var(--rule)] py-3 text-[var(--fg-2)]">
                  <Icon name="hand" size={18} className="mt-0.5 shrink-0 text-[var(--accent-fill)]" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="mt-[clamp(24px,3vw,48px)]">{children}</div>
      </div>
    </section>
  );
}

/** Marks a working default that the client still has to confirm. */
export function ToConfirm({ children = "To be confirmed with you" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[var(--fg-3)] px-2.5 py-0.5 t-micro font-medium text-[var(--fg-2)]">
      <Icon name="info" size={13} />
      {children}
    </span>
  );
}
