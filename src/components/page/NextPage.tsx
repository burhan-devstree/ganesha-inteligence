"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { prevNext } from "@/content/site";
import { Icon } from "@/components/ui/Icon";

/** The foot of every page: the next stop on the tour, and the one before. */
export function NextPage() {
  const pathname = usePathname();
  const { prev, next } = prevNext(pathname);
  if (!prev && !next) return null;
  return (
    <nav aria-label="Tour" data-field="paper" className="border-t border-[var(--rule)] py-[clamp(48px,6vw,96px)]">
      <div className="wrap grid gap-4 md:grid-cols-[1fr_1.6fr]">
        {prev ? (
          <Link
            href={prev.href}
            className="group flex min-h-28 flex-col justify-between rounded-[20px] border border-[var(--rule)] p-6 no-underline transition-colors hover:border-[var(--fg-3)]"
          >
            <span className="inline-flex items-center gap-1.5 t-small text-[var(--fg-3)]">
              <Icon name="arrowRight" size={15} className="rotate-180" />
              Back
            </span>
            <span className="mt-3 t-h3 text-[var(--fg)]">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={next.href}
            data-next
            className="group flex min-h-28 flex-col justify-between rounded-[20px] bg-[var(--color-bottle)] p-6 text-[#f2f8ee] no-underline transition-colors hover:bg-[var(--color-bottle-2)] md:p-8"
          >
            <span className="inline-flex items-center gap-1.5 t-small text-[#bfd9cf]">Next</span>
            <span className="mt-3 flex items-end justify-between gap-6">
              <span>
                <span className="block t-h2 leading-tight">{next.title}</span>
                <span className="mt-2 block max-w-[52ch] text-[#bfd9cf]">{next.line}</span>
              </span>
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-mint text-ink transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1">
                <Icon name="arrowRight" size={22} />
              </span>
            </span>
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
