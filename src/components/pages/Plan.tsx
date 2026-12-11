"use client";

import { Approach } from "@/components/blocks/Approach";
import { Discovery } from "@/components/blocks/Discovery";
import { Outcomes } from "@/components/blocks/Outcomes";
import { Scope } from "@/components/blocks/Scope";
import { PageHero } from "@/components/page/PageHero";
import { Icon } from "@/components/ui/Icon";

/** Assumptions this demo makes, from the team's flow notes. Each is settled in discovery. */
const TO_CONFIRM = [
  "How often data refreshes. The demo assumes every 15 minutes.",
  "The exact yield formula, and how reprocessed material is treated.",
  "The rule for free quantity for sale, and how contracts are spread over months.",
  "Stock ageing bands, and the slow-moving and non-moving thresholds.",
  "Where the spot price comes from.",
  "Whether the 15-minute response is met on arrival or on acknowledgement, and who is alerted when it is missed.",
  "Which departments are alerted for which machines.",
  "How alerts are delivered: in the app, email, SMS or WhatsApp.",
  "Which machine signals are available for automatic detection.",
  "Excel and PDF export, and the daily MIS email.",
];

const NOT_INCLUDED = [
  "Replacing Microsoft Dynamics 365.",
  "Changing machine control logic.",
  "Buying additional hardware. This is assessed after the plant visit.",
  "Phase 2 modules, until Phase 1 is validated.",
];

export function Plan() {
  return (
    <>
      <PageHero
        title="How we get there"
        line="Seven stages, starting with discovery at your plant. Here is what we need from you, what this demo assumes, and what Phase 1 leaves out."
        who="Your leadership, IT and plant teams, with ours."
        when="After this demo, once you are ready to start."
        why="A clear plan, with nothing hidden in the assumptions."
      />
      <Approach />
      <Discovery />

      <section data-field="paper" className="section-pad">
        <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <h2 className="t-h2 max-w-[16ch]">What this demo assumes</h2>
            <p className="mt-5 max-w-[48ch] t-lede text-[var(--fg-2)]">
              Places marked &ldquo;To be confirmed with you&rdquo; across the site. Each is settled in discovery.
            </p>
            <ul className="mt-8 border-t border-[var(--rule)]">
              {TO_CONFIRM.map((t) => (
                <li key={t} className="flex items-start gap-3 border-b border-[var(--rule)] py-4 text-[var(--fg)]">
                  <Icon name="info" size={18} className="mt-1 shrink-0 text-[var(--fg-3)]" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="t-h2 max-w-[16ch]">Not in Phase 1</h2>
            <p className="mt-5 max-w-[48ch] t-lede text-[var(--fg-2)]">So the scope is clear from day one.</p>
            <ul className="mt-8 border-t border-[var(--rule)]">
              {NOT_INCLUDED.map((t) => (
                <li key={t} className="flex items-start gap-3 border-b border-[var(--rule)] py-4 text-[var(--fg)]">
                  <Icon name="x" size={18} className="mt-1 shrink-0 text-[var(--fg-3)]" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Scope />
      <Outcomes />
    </>
  );
}
