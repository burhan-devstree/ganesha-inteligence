"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { ROLE_BY_ID } from "@/content/roles";
import { DASH_PAGES, OPENS } from "@/content/site";
import { useDemo } from "@/lib/demo";
import { RoleSwitch } from "@/components/page/AppFrame";
import { Icon } from "@/components/ui/Icon";

export function useCanOpen(href: string): boolean {
  const { role } = useDemo();
  return OPENS[role].includes(href);
}

/**
 * The dashboards' own menu, under the site header. It follows the "view as"
 * role: a page the role cannot open shows a lock, as the real menu would.
 */
export function DashTabs() {
  const pathname = usePathname();
  const { role } = useDemo();
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    strip.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  return (
    <div data-field="card" className="sticky top-[var(--nav-h)] z-40 border-b border-line">
      <div className="mx-auto flex w-[min(100%-2*var(--gutter),1440px)] items-center gap-4">
        <div ref={strip} className="-mb-px flex min-w-0 flex-1 overflow-x-auto scroll-thin">
          {DASH_PAGES.map((d) => {
            const on = pathname === d.href;
            const open = OPENS[role].includes(d.href);
            return (
              <Link
                key={d.href}
                href={d.href}
                aria-current={on ? "page" : undefined}
                className={
                  "flex h-14 shrink-0 items-center gap-2 border-b-[3px] px-3.5 font-medium whitespace-nowrap no-underline transition-colors " +
                  (on ? "border-[var(--color-pet)] text-ink" : "border-transparent text-ink-3 hover:text-ink")
                }
              >
                <Icon name={open ? d.icon : "lock"} size={17} className={on ? "text-[var(--color-pet)]" : ""} />
                {d.short}
              </Link>
            );
          })}
        </div>
        <RoleSwitch className="hidden shrink-0 md:flex" />
      </div>
      <p className="sr-only" aria-live="polite">
        Viewing as {ROLE_BY_ID[role].short}
      </p>
    </div>
  );
}

/**
 * Wraps a dashboard's working screen. If the chosen role cannot open this
 * dashboard, it says so, the way the product would.
 */
export function DashGate({ href, children }: { href: string; children: ReactNode }) {
  const { role, setRole } = useDemo();
  const open = OPENS[role].includes(href);
  if (open) return <>{children}</>;
  return (
    <div className="grid min-h-[420px] place-items-center rounded-[20px] border border-dashed border-line p-10 text-center">
      <div className="max-w-[44ch]">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-paper-2 text-ink-2">
          <Icon name="lock" size={24} />
        </span>
        <p className="mt-5 t-h3 text-ink">Not in the menu for {ROLE_BY_ID[role].short}</p>
        <p className="mt-3 text-ink-2">
          In the product this dashboard would not appear for this role at all. The final access
          rules are agreed with you in discovery.
        </p>
        <button
          type="button"
          onClick={() => setRole("leadership")}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-line px-4 font-semibold text-ink hover:border-ink-3"
        >
          <Icon name="eye" size={17} />
          View as Director or CEO
        </button>
      </div>
    </div>
  );
}
