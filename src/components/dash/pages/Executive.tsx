"use client";

import { StepCard, Storyboard } from "@/components/page/Storyboard";
import { Icon } from "@/components/ui/Icon";
import { StatusChip } from "@/components/ui/StatusChip";
import { ExecutiveScreen } from "./ExecutiveScreen";

const STEPS = [
  {
    title: "Collect the key numbers",
    body: "Each morning the platform pulls the headline figures from production, stock, contracts, sales and dispatch into one summary.",
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Feeding the summary</p>
        <ul className="mt-5 grid grid-cols-2 gap-3">
          {[
            ["Production and yield", "231.5 MT, 95.4%"],
            ["Inventory", "1,000 MT finished goods"],
            ["Contracts", "4,600 MT outstanding"],
            ["Dispatch", "190 MT, 9 trucks"],
            ["Prices", "₹92.00 contract, ₹95.50 spot"],
            ["Breakdowns", "3 active"],
          ].map(([a, b]) => (
            <li key={a} className="rounded-[14px] border border-line-2 p-4">
              <p className="t-small text-ink-3">{a}</p>
              <p className="mt-1 font-semibold text-ink">{b}</p>
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
  {
    title: "Compare each number",
    body: "Every figure is set against the previous day, the previous month and the same period last year.",
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Net production, month to date</p>
        <p className="mt-2 text-[3.2rem] leading-none font-semibold text-ink">
          5,700 <span className="text-[1.1rem] font-medium text-ink-3">MT</span>
        </p>
        <ul className="mt-6 divide-y divide-line-2 border-y border-line-2">
          {[
            ["Same days last month", "5,560 MT", "+2.5%"],
            ["Same period last year", "5,120 MT", "+11.3%"],
          ].map(([a, b, c]) => (
            <li key={a} className="flex items-center justify-between py-3">
              <span className="text-ink-2">{a}</span>
              <span className="text-ink">
                {b} <span className="ml-2 font-semibold text-good-ink">{c}</span>
              </span>
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
  {
    title: "Give it a status",
    body: "Each number is marked good, watch or alert, so attention goes where it is needed.",
    visual: (
      <StepCard>
        <ul className="space-y-3">
          <li className="flex items-center justify-between rounded-[14px] border border-line-2 p-4">
            <span className="text-ink">Yield 95.4%</span>
            <StatusChip status="good">Good</StatusChip>
          </li>
          <li className="flex items-center justify-between rounded-[14px] border border-line-2 p-4">
            <span className="text-ink">Chips cover 6 days</span>
            <StatusChip status="warn">Watch</StatusChip>
          </li>
          <li className="flex items-center justify-between rounded-[14px] border border-line-2 p-4">
            <span className="text-ink">Grade 2 short by 30 MT</span>
            <StatusChip status="critical">Alert</StatusChip>
          </li>
        </ul>
      </StepCard>
    ),
  },
  {
    title: "Keep every day",
    body: "The summary is saved each day, so any past morning can be looked up exactly as it stood.",
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Daily MIS, saved</p>
        <ul className="mt-4 space-y-2">
          {["Wed 25 Nov 2026", "Tue 24 Nov 2026", "Mon 23 Nov 2026", "Sun 22 Nov 2026"].map((d, i) => (
            <li key={d} className={"flex items-center justify-between rounded-[12px] px-4 py-3 " + (i === 0 ? "bg-pet-soft" : "border border-line-2")}>
              <span className="flex items-center gap-2.5 text-ink">
                <Icon name="calendar" size={17} className="text-ink-3" />
                {d}
              </span>
              <Icon name="chevronRight" size={16} className="text-ink-3" />
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
  {
    title: "Send it in the morning",
    body: (
      <>
        A daily MIS email can reach management before the working day starts. Time and recipients
        are yours to choose.
      </>
    ),
    visual: (
      <StepCard>
        <div className="flex items-center gap-3 border-b border-line-2 pb-4">
          <span className="grid size-10 place-items-center rounded-full bg-pet-soft">
            <Icon name="file" size={18} className="text-[var(--color-pet)]" />
          </span>
          <div>
            <p className="font-semibold text-ink">Daily MIS, PET Chips, Wed 25 Nov</p>
            <p className="t-small text-ink-3">Sent 08:00 to the management list</p>
          </div>
        </div>
        <p className="mt-4 text-ink-2">
          Net production 231.5 MT (yield 95.4%). Dispatch 190 MT, ₹1.77 Cr. Free stock 250 MT.
          Three items need attention.
        </p>
      </StepCard>
    ),
  },
];

export function Executive() {
  return <ExecutiveScreen after={<Storyboard title="How the morning summary is made" steps={STEPS} />} />;
}
