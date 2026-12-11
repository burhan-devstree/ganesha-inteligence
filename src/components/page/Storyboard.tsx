"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EASE_OUT, MQ } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";

export type Step = {
  title: string;
  body: ReactNode;
  /** what the picture panel shows while this step is open */
  visual?: ReactNode;
  /** requirement points this step answers (invisible; read by the coverage audit) */
  covers?: string[];
};

const STEP_MS = 6000;

/**
 * A compact step player. Every step title is listed; the open step shows its
 * text and, beside it, its picture. It plays through on its own once in view
 * (unless reduced motion is on), and stops as soon as the visitor picks a step.
 */
export function Storyboard({
  title = "Step by step",
  lede,
  steps,
  field = "paper",
}: {
  title?: string;
  lede?: ReactNode;
  steps: Step[];
  field?: "paper" | "paper-2" | "bottle" | "floor";
}) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  // null: the player runs itself; true or false once the visitor takes over
  const [manual, setManual] = useState<boolean | null>(null);
  const [ended, setEnded] = useState(false);
  const [inView, setInView] = useState(false);
  const motionOk = useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(MQ.motion);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(MQ.motion).matches,
    () => false,
  );
  const playing = manual ?? (inView && motionOk && !ended);
  const touched = manual !== null;
  const hasVisuals = steps.some((s) => s.visual);
  const last = steps.length - 1;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // advance; stop at the end
  useEffect(() => {
    if (!playing || !inView) return;
    const t = window.setTimeout(() => {
      if (active >= last) {
        setEnded(true);
        if (manual !== null) setManual(false);
      } else setActive((a) => a + 1);
    }, STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, inView, active, last, manual]);

  const pick = useCallback((i: number) => {
    setManual(false);
    setActive(i);
  }, []);

  const toggle = () => {
    if (playing) setManual(false);
    else {
      if (active >= last) setActive(0);
      setEnded(false);
      setManual(true);
    }
  };

  const visual = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={active}
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.985 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
      >
        {steps[active]?.visual ?? null}
      </motion.div>
    </AnimatePresence>
  );

  return (
    <section ref={ref} data-field={field} className="py-[clamp(64px,7vw,112px)]">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <h2 className="t-h2 max-w-[22ch] text-[var(--fg)]">{title}</h2>
            {lede ? <p className="mt-4 max-w-[60ch] t-lede text-[var(--fg-2)]">{lede}</p> : null}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-[var(--rule)] px-4 font-semibold text-[var(--fg)] transition-colors hover:border-[var(--fg-3)]"
            >
              <Icon name={playing ? "pause" : "play"} size={16} />
              {playing ? "Pause" : active >= last && touched ? "Play again" : "Play the steps"}
            </button>
            <button
              type="button"
              onClick={() => pick(Math.max(0, active - 1))}
              disabled={active === 0}
              aria-label="Previous step"
              className="grid size-11 place-items-center rounded-[10px] border border-[var(--rule)] text-[var(--fg)] disabled:opacity-35"
            >
              <Icon name="chevronRight" size={18} className="rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => pick(Math.min(last, active + 1))}
              disabled={active === last}
              aria-label="Next step"
              className="grid size-11 place-items-center rounded-[10px] border border-[var(--rule)] text-[var(--fg)] disabled:opacity-35"
            >
              <Icon name="chevronRight" size={18} />
            </button>
          </div>
        </div>

        <div className={"mt-[clamp(32px,4vw,56px)] grid items-start gap-x-12 gap-y-8 " + (hasVisuals ? "lg:grid-cols-12" : "")}>
          <ol className={hasVisuals ? "lg:col-span-5" : "max-w-[820px]"}>
            {steps.map((s, i) => {
              const on = active === i;
              return (
                <li
                  key={s.title}
                  data-covers={s.covers?.length ? s.covers.join(" ") : undefined}
                  className="relative border-t border-[var(--rule)] last:border-b"
                >
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    aria-expanded={on}
                    className="flex w-full items-center gap-4 py-4 text-left"
                  >
                    <span
                      className={
                        "grid size-9 shrink-0 place-items-center rounded-full border-2 t-small font-semibold t-num transition-colors duration-300 " +
                        (on
                          ? "border-[var(--accent-fill)] bg-[var(--accent-fill)] text-[var(--on-accent)]"
                          : "border-[var(--rule)] text-[var(--fg-3)]")
                      }
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    <span
                      className={
                        "font-[family-name:var(--font-heading)] text-[1.15rem] leading-snug font-semibold transition-colors " +
                        (on ? "text-[var(--fg)]" : "text-[var(--fg-2)] hover:text-[var(--fg)]")
                      }
                    >
                      {s.title}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on ? (
                      <motion.div
                        key="body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <div className="pb-5 pl-[3.25rem] text-[1.05rem] leading-relaxed text-[var(--fg-2)]">{s.body}</div>
                        {s.visual ? <div className="pb-6 lg:hidden">{s.visual}</div> : null}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                  {on && playing ? (
                    <motion.span
                      key={`bar-${i}`}
                      className="absolute -top-px left-0 h-[2px] bg-[var(--accent-fill)]"
                      initial={{ width: "0%" }}
                      animate={{ width: inView ? "100%" : "0%" }}
                      transition={{ duration: STEP_MS / 1000, ease: "linear" }}
                    />
                  ) : null}
                </li>
              );
            })}
          </ol>

          {hasVisuals ? (
            <div className="hidden lg:sticky lg:top-[calc(var(--nav-h)+var(--sub-h,0px)+32px)] lg:col-span-7 lg:block">{visual}</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** A plain picture card for a step: a white panel with a soft frame. */
export function StepCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-field="card"
      className={
        "rounded-[24px] border border-line p-[clamp(20px,2.6vw,36px)] shadow-[var(--shadow-frame)] " +
        className
      }
    >
      {children}
    </div>
  );
}
