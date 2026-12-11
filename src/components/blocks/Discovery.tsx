"use client";

import { useEffect, useState } from "react";
import { pointsOf } from "@/content/requirement";
import { Meter } from "@/components/charts";
import { Button } from "@/components/ui/Button";
import { Covers } from "@/components/ui/Covers";
import { Icon } from "@/components/ui/Icon";
import { SectionHead } from "@/components/ui/SectionHead";

const GROUPS: { title: string; ids: string[] }[] = [
  { title: "Reports you already run", ids: ["12:1", "12:2", "12:3", "12:4", "12:5"] },
  { title: "Systems and machines", ids: ["12:6", "12:7", "12:8", "12:9"] },
  { title: "Rules and definitions", ids: ["12:10", "12:11", "12:12"] },
  { title: "How the plant works today", ids: ["12:13", "12:14"] },
  { title: "Your preferences", ids: ["12:15", "12:16"] },
];

const KEY = "discovery-ready-v1";

export function Discovery() {
  const points = pointsOf("12");
  const text = Object.fromEntries(points.map((p) => [p.id, p.text.replace(/\.$/, "")]));
  const [ready, setReady] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
      // restoring a saved checklist after hydration is the point of this effect
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (Array.isArray(saved)) setReady(saved.filter((id) => typeof id === "string" && id in text));
    } catch {
      /* a blocked or empty store just means an unticked list */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (id: string) => {
    setReady((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* the list still works for this visit */
      }
      return next;
    });
  };

  const copy = async () => {
    const lines = GROUPS.flatMap((g) => [
      "",
      g.title,
      ...g.ids.map((id) => `${ready.includes(id) ? "[x]" : "[ ]"} ${text[id]}`),
    ]);
    const body = ["Information for technical discovery", ...lines].join("\n");
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="discovery" data-field="paper-2" className="section-pad">
      <div className="wrap grid gap-x-10 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+40px)]">
            <SectionHead title="Sixteen things discovery needs from you" clauses={["12"]}>
              Stage 1 starts with what already exists. Tick what your teams can share today and
              send the list to whoever is collecting it.
            </SectionHead>

            <div className="mt-8 rounded-[20px] border border-[var(--rule)] bg-card p-5">
              <p className="flex items-baseline justify-between gap-3">
                <span className="t-small text-ink-2">Ready to share</span>
                <span className="text-[1.7rem] leading-none font-semibold text-ink t-num" aria-live="polite">
                  {ready.length}
                  <span className="text-[0.95rem] font-medium text-ink-3"> of {points.length}</span>
                </span>
              </p>
              <Meter
                className="mt-3"
                value={ready.length}
                max={points.length}
                label={`${ready.length} of ${points.length} discovery items ready`}
              />
              <Button className="mt-5 w-full" variant="outline" icon={copied ? "check" : "file"} iconSide="start" onClick={copy}>
                {copied ? "Checklist copied" : "Copy the checklist"}
              </Button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          {GROUPS.map((g) => (
            <fieldset key={g.title} className="mb-9 last:mb-0">
              <legend className="t-h4 text-[var(--fg-3)]">{g.title}</legend>
              <ul className="mt-3 border-t border-[var(--rule)]">
                {g.ids.map((id) => {
                  const on = ready.includes(id);
                  return (
                    <Covers key={id} ids={[id]} as="li" dim={false} className="border-b border-[var(--rule)]">
                      <label className="group/ck flex min-h-14 cursor-pointer items-center gap-4 px-2 py-3 transition-colors hover:bg-[color-mix(in_oklab,var(--color-ink)_4%,transparent)]">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => toggle(id)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden
                          className={
                            "grid size-6 shrink-0 place-items-center rounded-md border-2 transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--color-pet)] " +
                            (on ? "border-[var(--color-pet)] bg-[var(--color-pet)] text-white" : "border-ink-3 bg-card text-transparent")
                          }
                        >
                          <Icon name="check" size={15} strokeWidth={2.8} />
                        </span>
                        <span className={"text-[1.1rem] leading-snug " + (on ? "text-ink-3 line-through decoration-1" : "text-ink")}>
                          {text[id]}
                        </span>
                      </label>
                    </Covers>
                  );
                })}
              </ul>
            </fieldset>
          ))}
        </div>
      </div>
    </section>
  );
}
