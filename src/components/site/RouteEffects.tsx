"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useLenis } from "lenis/react";
import { ScrollTrigger } from "@/lib/motion";
import { useDemo } from "@/lib/demo";

/**
 * On each page change: start at the top, measure scroll scenes again, and if
 * the address carries ?point=<id> (from the requirement checklist), bring the
 * block that shows that point into view and outline it for a moment.
 */
export function RouteEffects() {
  const pathname = usePathname();
  const lenis = useLenis();
  const { setFocusPoint } = useDemo();

  useEffect(() => {
    const point = new URLSearchParams(window.location.search).get("point");
    if (!point) lenis?.scrollTo(0, { immediate: true, force: true });
    const t1 = window.setTimeout(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
    }, 120);

    let t2: number | undefined;
    let t3: number | undefined;
    if (point) {
      t2 = window.setTimeout(() => {
        const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-covers~="${CSS.escape(point)}"]`));
        const el = all.find((x) => x.getClientRects().length > 0);
        if (!el) return;
        el.setAttribute("data-point-focus", "");
        const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.25;
        if (lenis) lenis.scrollTo(Math.max(0, y), { duration: 1.1 });
        else window.scrollTo({ top: y, behavior: "smooth" });
        setFocusPoint(point);
        t3 = window.setTimeout(() => {
          setFocusPoint(null);
          el.removeAttribute("data-point-focus");
        }, 3600);
      }, 700);
    }
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
    // lenis is stable after mount; re-run only on page change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
