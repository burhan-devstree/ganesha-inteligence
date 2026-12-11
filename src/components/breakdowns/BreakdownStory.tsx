"use client";

import { ScreenSection } from "@/components/page/AppFrame";
import { PageHero } from "@/components/page/PageHero";
import { StepCard, Storyboard } from "@/components/page/Storyboard";
import { DEPT_COLOR } from "@/components/charts";
import { Icon } from "@/components/ui/Icon";
import { StatusChip } from "@/components/ui/StatusChip";
import { EvidenceTile } from "./EvidenceTile";
import { SevenSegment } from "./SevenSegment";
import { Simulator } from "./Simulator";
import { STAGES } from "./story";

const DEPT_ROWS = [
  { d: "Mechanical", c: DEPT_COLOR.mechanical, st: "good" as const, t: "Arrived, 8 min" },
  { d: "Electrical", c: DEPT_COLOR.electrical, st: "critical" as const, t: "Late, 1 min over" },
  { d: "Production", c: DEPT_COLOR.production, st: "good" as const, t: "Arrived, 2 min" },
  { d: "Quality", c: DEPT_COLOR.quality, st: "good" as const, t: "Arrived, 12 min" },
];

const STEPS = [
  {
    title: "A machine stops",
    body: "The machine's own fault signal opens an incident by itself. Where a machine has no signal, the operator reports it from a phone. Either way, the incident records the machine, the line and the exact time.",
    covers: "4:1 4.2:1 4.2:2 4.2:3 4.2:4 4.2:5".split(" "),
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">New incident</p>
        <p className="mt-2 t-h3 text-ink">Line 5 Extruder</p>
        <dl className="mt-5 grid grid-cols-2 gap-4">
          {[
            ["Line", "Line 5"],
            ["Machine", "Extruder, L5-EX-01"],
            ["Started", "Thu 26 Nov, 10:02"],
            ["Reported by", "Machine fault signal"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[14px] border border-line-2 p-4">
              <dt className="t-small text-ink-3">{k}</dt>
              <dd className="mt-1 font-semibold text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 flex items-center gap-2 text-ink-2">
          <Icon name="hand" size={17} />
          No signal? Report breakdown, from any phone.
        </p>
      </StepCard>
    ),
  },
  {
    title: "The downtime clock starts",
    body: "Downtime is counted from the moment of the breakdown, not from when someone writes it down. Every open incident appears on the plant head's control room at once.",
    covers: "4.2:6 4.2:8 4:2".split(" "),
    visual: (
      <StepCard>
        <div data-field="floor" className="rounded-[18px] p-5">
          <p className="font-semibold">Downtime, Line 5 Extruder</p>
          <SevenSegment seconds={60} tone="down" className="mt-4" />
          <p className="mt-4 flex items-center gap-2 text-[var(--fg-2)]">
            <Icon name="clock" size={16} />
            Running since 10:02
          </p>
        </div>
      </StepCard>
    ),
  },
  {
    title: "Four departments are alerted",
    body: "Mechanical, Electrical, Production and Quality get an alert on their phones, plus any other maintenance staff set up for that machine. Each has 15 minutes to reach the machine.",
    covers: "4.2:7 4.3:1 4.3:2 4.3:3 4.3:4 4.3:5 4.3:6".split(" "),
    visual: (
      <StepCard>
        <div className="rounded-[16px] bg-[#fff1cf] p-4 font-semibold text-[var(--color-warn-ink)]">
          <span className="flex items-center gap-2">
            <Icon name="bell" size={18} />
            Breakdown: Line 5 Extruder. Arrive by 10:18.
          </span>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3">
          {DEPT_ROWS.map((r) => (
            <li key={r.d} className="flex items-center gap-2.5 rounded-[14px] border border-line-2 p-4 font-semibold text-ink">
              <span className="size-2.5 rounded-full" style={{ background: r.c }} aria-hidden />
              {r.d}
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
  {
    title: "Each team proves it arrived",
    body: "A team acknowledges the alert, then taps I have arrived. The phone camera opens: the arrival photo records the time. A team that misses the 15 minutes is marked late and its head of department is alerted.",
    covers: "4.3:7 4.3:8 4.3:9 4.3:10 4.3:11 4.3:12 4.3:13".split(" "),
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Response at 10:19</p>
        <ul className="mt-4 divide-y divide-line-2">
          {DEPT_ROWS.map((r) => (
            <li key={r.d} className="flex items-center justify-between gap-3 py-3">
              <span className="flex items-center gap-2.5 font-semibold text-ink">
                <span className="size-2.5 rounded-full" style={{ background: r.c }} aria-hidden />
                {r.d}
              </span>
              <StatusChip status={r.st}>{r.t}</StatusChip>
            </li>
          ))}
        </ul>
        <div data-field="floor" className="mt-4 flex gap-3 rounded-[14px] p-3">
          <EvidenceTile kind="photo" label="Mechanical arrival" time="10:11" />
          <EvidenceTile kind="photo" label="Quality arrival" time="10:15" />
        </div>
      </StepCard>
    ),
  },
  {
    title: "The repair is recorded as it happens",
    body: "Each department notes what it found and what it did, with photos and videos. When the work is done they mark it complete. The clock keeps running: the machine is not proven yet.",
    covers: "4.4:1 4.4:2 4.4:3 4.4:4 4.4:5 4.4:6 4.4:7 4.4:8 4.4:9".split(" "),
    visual: (
      <StepCard>
        <ul className="space-y-3">
          {[
            ["10:25", "Mechanical", "Gearbox coupling worn"],
            ["10:40", "Electrical", "Motor overload relay tripped, reset"],
            ["11:30", "Mechanical", "Coupling replaced"],
          ].map(([t, who, what]) => (
            <li key={t} className="flex gap-3">
              <span className="w-12 shrink-0 font-semibold text-ink t-num">{t}</span>
              <span className="text-ink-2">
                <span className="font-semibold text-ink">{who}:</span> {what}
              </span>
            </li>
          ))}
        </ul>
        <div data-field="floor" className="mt-5 flex gap-3 rounded-[14px] p-3">
          <EvidenceTile kind="photo" label="Worn coupling" time="10:25" />
          <EvidenceTile kind="video" label="Test run" time="11:30" />
        </div>
        <p className="mt-5 flex items-center gap-2 font-semibold text-ink">
          <Icon name="clock" size={17} />
          Marked complete 11:45. Clock still running.
        </p>
      </StepCard>
    ),
  },
  {
    title: "Production checks, then closes it",
    body: "Production runs the machine. If it is not right, they reject it with a reason and it goes back for more work. Only their approval closes the incident, stops the clock and records the total downtime, with the full history kept.",
    covers: "4.5:1 4.5:2 4.5:3 4.5:4 4.5:5 4.5:6 4.5:7 4.5:8 4.5:9".split(" "),
    visual: (
      <StepCard>
        <ul className="space-y-3">
          <li className="flex flex-wrap items-center gap-3">
            <span className="w-12 font-semibold text-ink t-num">11:55</span>
            <StatusChip status="critical">Rejected</StatusChip>
            <span className="text-ink-2">Vibration still high</span>
          </li>
          <li className="flex flex-wrap items-center gap-3">
            <span className="w-12 font-semibold text-ink t-num">12:30</span>
            <StatusChip status="good">Approved</StatusChip>
            <span className="text-ink-2">Incident closed</span>
          </li>
        </ul>
        <div data-field="floor" className="mt-5 rounded-[18px] p-5">
          <p className="font-semibold">Total downtime</p>
          <SevenSegment seconds={148 * 60} tone="closed" className="mt-4" />
        </div>
      </StepCard>
    ),
  },
];

export function BreakdownStory() {
  return (
    <>
      <PageHero
        field="floor"
        title="A breakdown, start to finish"
        line="From the moment a machine stops to the moment production confirms it runs, every minute and every person is on record."
        who="Operators, the Mechanical, Electrical, Production and Quality teams, their heads, and the plant head."
        when="A machine signal reports a fault, or someone reports a breakdown on their phone."
        why="Faster response, clear accountability and a true downtime figure."
      />

      <Storyboard title="What happens, step by step" steps={STEPS} />

      <section className="section-pad">
        <div className="wrap">
          <h2 className="t-h2 text-[var(--fg)]">Four stages, one clock</h2>
          <p className="mt-3 max-w-[60ch] t-lede text-[var(--fg-2)]">
            The clock runs through the first three stages. Only the last one stops it.
          </p>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STAGES.map((s, i) => (
              <li key={s.id} className="rounded-[20px] border border-[var(--rule)] p-6">
                <p className="t-num text-[var(--fg-3)]">{i + 1}</p>
                <p className="mt-3 t-h4 text-[var(--fg)]">{s.name}</p>
                <p className="mt-2 text-[var(--fg-2)]">{s.meaning}</p>
                <p className="mt-5 flex items-center gap-2 font-semibold text-[var(--fg)]">
                  <Icon name={s.id === "closed" ? "check" : "clock"} size={17} />
                  Clock {s.clock.toLowerCase()}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ScreenSection
        title="Play the Line 5 story"
        lede="A real breakdown, minute by minute, on the screens the plant would use. Change what happens and watch the downtime change."
        tips={[
          "It plays by itself. Press Pause or any choice to take over.",
          "Pick Electrical on time to see the response board stay clean.",
          "Approve from the verifier's phone to close the incident sooner.",
        ]}
      >
        <Simulator />
      </ScreenSection>
    </>
  );
}
