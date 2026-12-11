import Link from "next/link";
import { CLIENT } from "@/content/client";
import { PAGES } from "@/content/site";
import { Icon } from "@/components/ui/Icon";

export function Footer() {
  return (
    <footer data-field="floor" className="py-[clamp(48px,6vw,88px)]">
      <div className="wrap grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="t-h3">Ganesha Intelligence</p>
          <p className="mt-3 max-w-[48ch] text-[var(--fg-2)]">
            A proposal demo prepared for {CLIENT.name}. Every figure, customer, lot, truck and
            incident shown is sample data made for the demonstration.
          </p>
          <p className="mt-3 max-w-[48ch] t-small text-[var(--fg-3)]">
            Company facts are from {CLIENT.site}, read on {CLIENT.readOn}. Microsoft and Dynamics 365
            are trademarks of the Microsoft group of companies.
          </p>
        </div>
        <nav aria-label="All pages" className="md:col-span-7">
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {[...PAGES, { href: "/coverage", short: "Requirement checklist" }].map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className="inline-flex min-h-10 items-center text-[var(--fg-2)] no-underline transition-colors hover:text-[var(--fg)] hover:underline"
                >
                  {p.short}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="wrap mt-[clamp(40px,5vw,64px)] border-t border-[var(--rule)] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <a href="https://www.devstree.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 no-underline" aria-label="DevsTree (opens devstree.com in a new tab)">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/devstree-mark.png" alt="" width={40} height={40} className="size-10" />
              <span className="font-[family-name:var(--font-heading)] text-[1.9rem] leading-none font-semibold tracking-[-0.01em] text-[var(--fg)]">DevsTree</span>
            </a>
            <p className="mt-5 font-[family-name:var(--font-heading)] text-[1.05rem] font-bold tracking-[0.04em] text-[var(--fg)]">DEVSTREE IT SERVICES</p>
            <ul className="mt-3 space-y-1.5 t-small text-[var(--fg-2)]">
              <li>Prepared for {CLIENT.name}: proposed platform scope and a working demo built on sample data.</li>
              <li>Powered by DevsTree. Designed and built as a proposal demo, 2026.</li>
              <li>Next step: confirm scope, Dynamics 365 access, the machine signal survey and the Phase 1 plan.</li>
            </ul>
          </div>
          <a href="https://www.devstree.com/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[#ff4d6d] no-underline hover:underline">
            devstree.com
            <Icon name="arrowUpRight" size={16} />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
