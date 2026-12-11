"use client";

/**
 * The dashboards' console: a left menu grouped by job, a bar with where you are
 * and how fresh the data is, and the dashboard beside them. On phones the menu
 * becomes a strip of tabs under the bar.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ROLE_BY_ID } from "@/content/roles";
import { DAY } from "@/content/sample";
import { DASH_PAGES, OPENS } from "@/content/site";
import { useDemo } from "@/lib/demo";
import { RoleSwitch } from "@/components/page/AppFrame";
import { Icon, type IconName } from "@/components/ui/Icon";

const GROUPS: { name: string; hrefs: string[] }[] = [
  { name: "Overview", hrefs: ["/dashboards"] },
  { name: "Operations", hrefs: ["/dashboards/production", "/dashboards/inventory", "/dashboards/dispatch"] },
  { name: "Commercial", hrefs: ["/dashboards/contracts", "/dashboards/sales"] },
  { name: "Reports", hrefs: ["/dashboards/reports"] },
];

const PAGE = Object.fromEntries(DASH_PAGES.map((d) => [d.href, d]));

const SOURCES: { name: string; state: string; tone: "good" | "warn"; icon: IconName; href: string }[] = [
  { name: "Dynamics 365", state: `Updated ${DAY.dataAsOf}`, tone: "good", icon: "database", href: "/how-it-works" },
  { name: "Machines", state: "Live, 5 of 5 lines", tone: "good", icon: "cpu", href: "/how-it-works" },
  { name: "Set aside for review", state: "1 entry", tone: "warn", icon: "alert", href: "/how-it-works" },
];

function NavItem({ href, collapsed }: { href: string; collapsed: boolean }) {
  const pathname = usePathname();
  const { role } = useDemo();
  const d = PAGE[href];
  const on = pathname === href;
  const open = OPENS[role].includes(href);
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      title={collapsed ? d.short : undefined}
      className={
        "relative flex h-9 items-center gap-3 rounded-[10px] px-3 font-medium no-underline transition-colors " +
        (on ? "bg-[var(--color-pet-soft)] text-ink" : "text-ink-2 hover:bg-[#edf4ea] hover:text-ink")
      }
    >
      {on ? <motion.span layoutId="console-nav" className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-[var(--color-pet)]" /> : null}
      <Icon name={open ? d.icon : "lock"} size={18} className={"shrink-0 " + (on ? "text-[var(--color-pet)]" : "")} />
      {collapsed ? <span className="sr-only">{d.short}</span> : <span className="min-w-0">{d.short}</span>}
    </Link>
  );
}

function Sidebar({ collapsed }: { collapsed: boolean }) {
  return (
    <nav aria-label="Dashboards" className="flex min-h-full flex-col gap-4 p-3">
      <div className={"rounded-[12px] border border-line bg-card p-3 " + (collapsed ? "hidden" : "")}>
        <p className="t-micro text-ink-3">Plant</p>
        <p className="mt-0.5 font-semibold text-ink">PET Chips, Plant 1</p>
        <p className="mt-1 t-micro text-ink-3">More plants join in later phases</p>
      </div>
      {GROUPS.map((g) => (
        <div key={g.name}>
          {collapsed ? <span className="mx-3 block h-px bg-line" /> : <p className="px-3 pb-1.5 t-micro font-semibold text-ink-3">{g.name}</p>}
          <div className="space-y-0.5">
            {g.hrefs.map((h) => (
              <NavItem key={h} href={h} collapsed={collapsed} />
            ))}
          </div>
        </div>
      ))}
      <div>
        {collapsed ? <span className="mx-3 block h-px bg-line" /> : <p className="px-3 pb-1.5 t-micro font-semibold text-ink-3">Maintenance</p>}
        <Link
          href="/breakdowns/control-room"
          title={collapsed ? "Breakdown control room" : undefined}
          className="flex h-10 items-center gap-3 rounded-[10px] px-3 font-medium text-ink-2 no-underline hover:bg-[#edf4ea] hover:text-ink"
        >
          <Icon name="wrench" size={18} className="shrink-0" />
          {collapsed ? <span className="sr-only">Breakdown control room</span> : "Breakdowns, live"}
        </Link>
      </div>

      <div className={"mt-auto rounded-[12px] border border-line bg-card p-3 " + (collapsed ? "hidden" : "")}>
        <p className="t-micro font-semibold text-ink-3">Data sources</p>
        <ul className="mt-2 space-y-2">
          {SOURCES.map((s) => (
            <li key={s.name}>
              <Link href={s.href} className="flex items-start gap-2 no-underline">
                <Icon
                  name={s.tone === "good" ? "check" : "alert"}
                  size={15}
                  className={"mt-0.5 shrink-0 " + (s.tone === "good" ? "text-[var(--color-good-ink)]" : "text-[var(--color-warn-ink)]")}
                />
                <span className="min-w-0">
                  <span className="block t-small font-medium text-ink">{s.name}</span>
                  <span className="block t-micro text-ink-3">{s.state}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function Bar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname();
  const { role } = useDemo();
  const d = PAGE[pathname];
  const group = GROUPS.find((g) => g.hrefs.includes(pathname));
  const [asOf, setAsOf] = useState<string>(DAY.dataAsOf);
  const [spin, setSpin] = useState(0);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    strip.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  return (
    <div data-field="card" className="sticky top-[var(--nav-h)] z-40 border-b border-line">
      <div className="flex h-14 items-center gap-3 px-[clamp(16px,2vw,28px)]">
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Show the dashboard menu" : "Hide the dashboard menu"}
          aria-pressed={!collapsed}
          className="hidden size-9 shrink-0 place-items-center rounded-[8px] text-ink-2 hover:bg-paper-2 lg:grid"
        >
          <Icon name="sidebar" size={18} />
        </button>
        <ol className="flex min-w-0 flex-1 items-center gap-1.5 t-small text-ink-3" aria-label="You are here">
          <li className="hidden sm:block">Plant 1</li>
          <li aria-hidden className="hidden sm:block">
            <Icon name="chevronRight" size={14} />
          </li>
          <li className="hidden md:block">{group?.name ?? "Dashboards"}</li>
          <li aria-hidden className="hidden md:block">
            <Icon name="chevronRight" size={14} />
          </li>
          <li className="min-w-0 font-semibold text-ink">{d?.short ?? "Dashboards"}</li>
        </ol>
        <button
          type="button"
          onClick={() => {
            setSpin((s) => s + 1);
            setAsOf("just now");
          }}
          className="hidden h-9 shrink-0 items-center gap-2 rounded-[8px] border border-line px-3 t-small text-ink-2 hover:border-ink-3 sm:inline-flex"
          aria-label={`Data as of ${asOf}. Check for new data`}
        >
          <motion.span animate={{ rotate: spin * 360 }} transition={{ duration: 0.8 }} className="grid">
            <Icon name="refresh" size={15} />
          </motion.span>
          Data as of {asOf}
        </button>
        <RoleSwitch className="hidden shrink-0 md:flex" />
      </div>
      <div ref={strip} className="-mb-px flex overflow-x-auto border-t border-line-2 px-2 scroll-thin lg:hidden">
        {DASH_PAGES.map((p) => {
          const on = pathname === p.href;
          const open = OPENS[role].includes(p.href);
          return (
            <Link
              key={p.href}
              href={p.href}
              aria-current={on ? "page" : undefined}
              className={
                "flex h-12 shrink-0 items-center gap-2 border-b-[3px] px-3 t-small font-medium whitespace-nowrap no-underline " +
                (on ? "border-[var(--color-pet)] text-ink" : "border-transparent text-ink-3")
              }
            >
              <Icon name={open ? p.icon : "lock"} size={16} className={on ? "text-[var(--color-pet)]" : ""} />
              {p.short}
            </Link>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        Viewing as {ROLE_BY_ID[role].short}
      </p>
    </div>
  );
}

export function ConsoleShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex">
      <aside
        className="sticky top-[var(--nav-h)] hidden h-[calc(100dvh-var(--nav-h))] shrink-0 overflow-y-auto border-r border-line bg-[#f6faf3] transition-[width] duration-300 scroll-thin lg:block"
        style={{ width: collapsed ? 68 : 252 }}
        data-lenis-prevent
      >
        <Sidebar collapsed={collapsed} />
      </aside>
      <div className="min-w-0 flex-1">
        <Bar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
        {children}
      </div>
    </div>
  );
}
