"use client";

import { PoweredBy } from "./PoweredBy";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NAV } from "@/content/site";
import { EASE_OUT } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";

/** Three pellets: the mark of the demo, not anyone's logo. */
function Mark() {
  return (
    <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden>
      <rect x="1" y="14" width="11" height="7" rx="3.5" fill="var(--color-mint)" />
      <rect x="14" y="14" width="11" height="7" rx="3.5" fill="var(--color-mint)" opacity=".7" />
      <rect x="7.5" y="5" width="11" height="7" rx="3.5" fill="var(--color-mint)" opacity=".45" />
    </svg>
  );
}

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close the sheet when the page changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isOn = (match: string[]) => match.some((m) => pathname === m || pathname.startsWith(m + "/"));

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <a
        href="#main"
        className="absolute top-3 left-4 z-10 -translate-y-20 rounded-lg bg-mint px-4 py-2.5 font-semibold text-ink transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <div
        data-field="floor"
        className={
          "transition-[box-shadow,background-color] duration-300 " +
          (scrolled ? "shadow-[0_12px_32px_-20px_rgb(0_0_0/0.7)]" : "")
        }
      >
        <div className="wrap flex h-[var(--nav-h)] items-center gap-3 sm:gap-6">
          <div className="flex shrink-0 items-center gap-3">
            <Link href="/" className="no-underline" aria-label="Overview" tabIndex={-1}>
              <Mark />
            </Link>
            <span className="flex flex-col gap-1 leading-tight">
              <Link href="/" className="block font-[family-name:var(--font-heading)] text-[1.05rem] font-semibold text-[var(--fg)] no-underline" aria-label="Ganesha Intelligence, overview">
                Ganesha Intelligence
              </Link>
              <PoweredBy />
            </span>
          </div>

          <nav aria-label="Main" className="ml-auto hidden items-center gap-1 lg:flex">
            {NAV.map((l) => {
              const on = isOn(l.match);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={on ? "page" : undefined}
                  className={
                    "relative rounded-lg px-3.5 py-2 text-[0.97rem] font-medium whitespace-nowrap no-underline transition-colors " +
                    (on ? "text-[var(--fg)]" : "text-[var(--fg-2)] hover:text-[var(--fg)]")
                  }
                >
                  {on ? (
                    <motion.span
                      layoutId="nav-on"
                      className="absolute inset-x-3.5 -bottom-[13px] h-[3px] rounded-full bg-mint"
                      transition={{ duration: 0.35, ease: EASE_OUT }}
                    />
                  ) : null}
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/plan"
            className="ml-auto hidden h-10 shrink-0 items-center gap-2 rounded-[10px] bg-mint sm:flex px-4 font-semibold text-ink no-underline transition-colors hover:bg-[#bdeb9f] lg:ml-2"
          >
            Next steps
            <Icon name="arrowRight" size={16} />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="nav-sheet"
            aria-label={open ? "Close menu" : "Open menu"}
            className="ml-auto grid size-11 shrink-0 place-items-center rounded-[10px] text-[var(--fg)] sm:ml-0 hover:bg-[rgb(255_255_255/0.09)] lg:hidden"
          >
            <Icon name={open ? "x" : "menu"} size={20} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="nav-sheet"
            aria-label="Main"
            data-field="floor"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="border-t border-[var(--rule)] pb-4 lg:hidden"
          >
            <ul className="wrap">
              {[{ href: "/", label: "Overview", match: ["/"] }, ...NAV, { href: "/plan", label: "Next steps", match: ["/plan"] }].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="flex min-h-14 items-center justify-between border-b border-[var(--rule)] text-[1.1rem] font-medium text-[var(--fg)] no-underline"
                  >
                    {l.label}
                    <Icon name="chevronRight" size={18} className="text-[var(--fg-3)]" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
