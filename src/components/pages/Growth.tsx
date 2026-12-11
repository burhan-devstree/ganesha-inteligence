"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PLANT, FG, DISPATCH } from "@/content/sample";
import { EASE_OUT } from "@/lib/motion";
import { Expansion } from "@/components/blocks/Expansion";
import { Phase2 } from "@/components/blocks/Phase2";
import { AppFrame, ScreenSection } from "@/components/page/AppFrame";
import { PageHero } from "@/components/page/PageHero";
import { StepCard, Storyboard, type Step } from "@/components/page/Storyboard";
import { Icon } from "@/components/ui/Icon";

const PLANTS = [
  { id: "p1", name: "Plant 1, PET Chips", live: true },
  { id: "p2", name: "PET Chips, second plant", live: false },
  { id: "wash", name: "Washing lines", live: false },
  { id: "gran", name: "rPET granules", live: false },
  { id: "nepal", name: "Nepal", live: false },
  { id: "nigeria", name: "Nigeria", live: false },
];

function PlantSwitcher() {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="inline-flex min-h-12 items-center gap-3 rounded-[12px] border border-line-2 bg-card px-4 font-semibold text-ink"
          >
            <Icon name="factory" size={18} />
            {all ? "All plants" : PLANTS[0].name}
            <Icon name="chevronDown" size={16} className="text-ink-3" />
          </button>
          <AnimatePresence>
            {open ? (
              <motion.ul
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="absolute top-full left-0 z-20 mt-2 w-[min(320px,80vw)] rounded-[14px] border border-line-2 bg-card p-1.5 shadow-[0_20px_40px_-20px_rgb(8_26_23/0.4)]"
              >
                {PLANTS.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      disabled={!p.live}
                      onClick={() => {
                        setAll(false);
                        setOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left text-ink hover:bg-paper disabled:cursor-not-allowed disabled:text-ink-3 disabled:hover:bg-transparent"
                    >
                      {p.name}
                      {!p.live ? <span className="t-micro">Coming later</span> : <Icon name="check" size={15} />}
                    </button>
                  </li>
                ))}
                <li className="mt-1 border-t border-line-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAll(true);
                      setOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left font-semibold text-ink hover:bg-paper"
                  >
                    All plants, preview
                    <Icon name="layers" size={15} />
                  </button>
                </li>
              </motion.ul>
            ) : null}
          </AnimatePresence>
        </div>
        <p className="t-small text-ink-3">Future plants are shown greyed out.</p>
      </div>

      <div className="mt-7">
        {all ? <Combined /> : <Single />}
      </div>
    </div>
  );
}

function Single() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[
        ["Net production", `${PLANT.net} MT`],
        ["Yield", `${PLANT.yield}%`],
        ["Finished goods", `${FG.total.toLocaleString("en-IN")} MT`],
        ["Dispatched", `${DISPATCH.mt} MT`],
      ].map(([k, v]) => (
        <li key={k} className="rounded-[18px] border border-line-2 p-5">
          <p className="t-small text-ink-3">{k}</p>
          <p className="mt-2 text-[1.8rem] leading-none font-semibold text-ink t-num">{v}</p>
        </li>
      ))}
    </ul>
  );
}

function Combined() {
  const cols = ["Plant 1, PET Chips", "Second plant", "Nepal", "Nigeria"];
  return (
    <div className="overflow-x-auto rounded-[18px] border border-line-2">
      <table className="w-full min-w-[640px] text-left">
        <thead>
          <tr className="border-b border-line-2 t-small text-ink-3">
            <th className="px-5 py-3.5 font-normal">Figure</th>
            {cols.map((c) => (
              <th key={c} className="px-5 py-3.5 font-normal">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            ["Net production", `${PLANT.net} MT`],
            ["Yield", `${PLANT.yield}%`],
            ["Capacity used", `${PLANT.util}%`],
            ["Cost per kg", "Phase 2"],
          ].map(([k, v]) => (
            <tr key={k} className="border-b border-line-2 last:border-b-0">
              <td className="px-5 py-3.5 text-ink-2">{k}</td>
              <td className="px-5 py-3.5 font-semibold text-ink t-num">{v}</td>
              {cols.slice(1).map((c) => (
                <td key={c} className="px-5 py-3.5 t-small text-ink-3">
                  Coming later
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const list = (rows: string[]) => (
  <StepCard>
    <ol className="space-y-3">
      {rows.map((r, i) => (
        <li key={r} className="flex items-start gap-3 text-ink">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-paper t-small font-semibold t-num">{i + 1}</span>
          <span className="pt-0.5">{r}</span>
        </li>
      ))}
    </ol>
  </StepCard>
);

const STEPS: Step[] = [
  {
    title: "Adding a plant",
    body: "Nepal or Nigeria, for example. It is set up the same way as Plant 1, and its dashboards appear by themselves.",
    visual: list(["Create the plant, time zone and currency", "Add its lines, machines, departments and users", "Connect its ERP data and machine gateway", "Load its history", "Its dashboards appear"]),
    covers: ["9:1"],
  },
  {
    title: "Adding a division",
    body: "Washing or rPET granules, for example. Only the figures that differ from PET Chips need defining.",
    visual: list(["Create the division and its lines", "Define the KPIs that differ", "Dashboards, reports, access and the breakdown workflow apply as they are"]),
    covers: ["9:2", "9:3"],
  },
  {
    title: "Adding a Phase 2 module",
    body: "Each module reuses what Phase 1 already collects, so it starts with history.",
    visual: list(["Quality and rejection reuses production and lots", "Procurement reuses the ERP connection", "Washing integration reuses the machine gateway", "Cost reuses production, consumption and purchases"]),
    covers: ["8:1"],
  },
  {
    title: "One view of the group",
    body: "People with access to several plants get a combined view, and can compare production and cost across locations.",
    visual: list(["Executive cards, one column per plant", "Compare production, yield and cost", "Same access rules: each person sees only their plants"]),
    covers: ["9:8", "9:9"],
  },
];

export function Growth() {
  return (
    <>
      <PageHero
        title="Built to grow"
        line="Phase 1 is the foundation for the whole group. New plants, divisions and modules are added by configuration, not by starting again."
        who="The system administrator and the project team."
        when="A new plant, division or module is brought on."
        why="One platform for every Ganesha Ecosphere business, at every location."
      />
      <Storyboard title="How the platform takes on more" steps={STEPS} />
      <ScreenSection
        title="The plant switcher"
        lede="One plant today. Open the selector to see the plants that follow, and a preview of the group view."
        tips={["Future plants are greyed out as Coming later.", "Pick All plants for the combined view."]}
      >
        <AppFrame title="Executive overview" icon="chart" roleSwitch={false}>
          <PlantSwitcher />
        </AppFrame>
      </ScreenSection>
      <Phase2 />
      <Expansion />
    </>
  );
}
