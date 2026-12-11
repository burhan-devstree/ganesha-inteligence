"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/Icon";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/breakdowns", label: "Breakdown story", icon: "wrench" },
  { href: "/breakdowns/control-room", label: "Control room", icon: "chart" },
];

/** The breakdown pages' own menu, under the site header. */
export function BreakdownTabs() {
  const pathname = usePathname();
  return (
    <div data-field="card" className="sticky top-[var(--nav-h)] z-40 border-b border-line">
      <nav
        aria-label="Breakdown pages"
        className="mx-auto flex w-[min(100%-2*var(--gutter),1440px)] -mb-px overflow-x-auto scroll-thin"
      >
        {TABS.map((t) => {
          const on = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={on ? "page" : undefined}
              className={
                "flex h-14 shrink-0 items-center gap-2 border-b-[3px] px-3.5 font-medium whitespace-nowrap no-underline transition-colors " +
                (on ? "border-[var(--color-pet)] text-ink" : "border-transparent text-ink-3 hover:text-ink")
              }
            >
              <Icon name={t.icon} size={17} className={on ? "text-[var(--color-pet)]" : ""} />
              {t.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
