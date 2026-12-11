"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEPT_PERFORMANCE, MAINT_MONTH } from "@/content/sample";
import { ColumnChart, DEPT_COLOR, num } from "@/components/charts";
import { AppFrame, ScreenSection } from "@/components/page/AppFrame";
import { PageHero } from "@/components/page/PageHero";
import { StepCard, Storyboard } from "@/components/page/Storyboard";
import { Kpi, Panel } from "@/components/dash/Kpi";
import { Icon } from "@/components/ui/Icon";
import { StatusChip, type Status } from "@/components/ui/StatusChip";
import { byMachine, byWeek, INCIDENTS, LATE, machineName } from "./history";
import { hm, hms, INCIDENT_NO } from "./story";

/* ------------------------------------------------------------- live sample */

/** the live view opens at 10:19:00, during the Line 5 story */
const OPEN_AT = 10 * 3600 + 19 * 60;

type Resp = { kind: "arrived"; min: number } | { kind: "due"; at: number; ack: boolean };

type Active = {
  no: string;
  machine: string;
  since: number;
  stage: "Waiting for response" | "Under repair" | "Awaiting production's check";
  depts: Record<"Mechanical" | "Electrical" | "Production" | "Quality", Resp>;
  href?: string;
};

const t = (h: number, m: number) => h * 3600 + m * 60;

const ACTIVE: Active[] = [
  {
    no: "BD-2611-019",
    machine: "Line 3 Crystalliser",
    since: t(8, 40),
    stage: "Awaiting production's check",
    depts: {
      Mechanical: { kind: "arrived", min: 6 },
      Electrical: { kind: "arrived", min: 11 },
      Production: { kind: "arrived", min: 4 },
      Quality: { kind: "arrived", min: 9 },
    },
  },
  {
    no: INCIDENT_NO,
    machine: "Line 5 Extruder",
    since: t(10, 2),
    stage: "Under repair",
    href: "/breakdowns",
    depts: {
      Mechanical: { kind: "arrived", min: 8 },
      Electrical: { kind: "due", at: t(10, 18), ack: true },
      Production: { kind: "arrived", min: 2 },
      Quality: { kind: "arrived", min: 12 },
    },
  },
  {
    no: "BD-2611-021",
    machine: "Line 2 Pelletiser",
    since: t(10, 12),
    stage: "Waiting for response",
    depts: {
      Mechanical: { kind: "due", at: t(10, 28), ack: true },
      Electrical: { kind: "due", at: t(10, 28), ack: true },
      Production: { kind: "due", at: t(10, 28), ack: true },
      Quality: { kind: "due", at: t(10, 28), ack: false },
    },
  },
];

const DEPTS = ["Mechanical", "Electrical", "Production", "Quality"] as const;
const DOT: Record<(typeof DEPTS)[number], string> = {
  Mechanical: DEPT_COLOR.mechanical,
  Electrical: DEPT_COLOR.electrical,
  Production: DEPT_COLOR.production,
  Quality: DEPT_COLOR.quality,
};

const STAGE_STATUS: Record<Active["stage"], Status> = {
  "Waiting for response": "warn",
  "Under repair": "info",
  "Awaiting production's check": "neutral",
};

function respCell(r: Resp, now: number): { st: Status; text: string } {
  if (r.kind === "arrived") return { st: "good", text: `Arrived, ${r.min} min` };
  const diff = r.at - now;
  if (diff <= 0) return { st: "critical", text: `Late, ${Math.max(1, Math.floor(-diff / 60))} min over` };
  const left = Math.ceil(diff / 60);
  return r.ack ? { st: "info", text: `On the way, ${left} min left` } : { st: "warn", text: `Not acknowledged, ${left} min left` };
}

const clockText = (s: number) => hms(s).slice(0, 8);

/* ----------------------------------------------------------------- story */

const STEPS = [
  {
    title: "Every open breakdown, live",
    body: "The plant head sees how many machines are down right now and where each incident stands: waiting for a team, under repair, or waiting for production's check.",
    covers: ["4:2", "4.6:1", "4.6:2", "4.6:6", "4.6:7"],
    visual: (
      <StepCard>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Active breakdowns", "3"],
            ["Waiting for response", "1"],
            ["Under repair", "1"],
            ["Awaiting production's check", "1"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[14px] border border-line-2 p-4">
              <p className="t-small text-ink-3">{k}</p>
              <p className="mt-1 text-[2.2rem] leading-none font-semibold text-ink t-num">{v}</p>
            </div>
          ))}
        </div>
      </StepCard>
    ),
  },
  {
    title: "Who has turned up, and who has not",
    body: "One row per breakdown, one column per department. A team that misses its 15 minutes shows as late, in minutes over, the moment it happens.",
    covers: ["4.6:3", "4.6:5"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Line 5 Extruder at 10:19</p>
        <ul className="mt-4 divide-y divide-line-2">
          {[
            ["Mechanical", "good", "Arrived, 8 min"],
            ["Electrical", "critical", "Late, 1 min over"],
            ["Production", "good", "Arrived, 2 min"],
            ["Quality", "good", "Arrived, 12 min"],
          ].map(([d, st, txt]) => (
            <li key={d} className="flex items-center justify-between gap-3 py-3">
              <span className="flex items-center gap-2.5 font-semibold text-ink">
                <span className="size-2.5 rounded-full" style={{ background: DOT[d as (typeof DEPTS)[number]] }} aria-hidden />
                {d}
              </span>
              <StatusChip status={st as Status}>{txt}</StatusChip>
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
  {
    title: "The month in numbers",
    body: "Resolved incidents, total and average downtime, and how often each department arrived on time. Any machine opens its full breakdown history.",
    covers: ["4.6:4", "4.6:8", "4.6:9", "4.6:10", "4.6:11", "4.6:12"],
    visual: (
      <StepCard>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Resolved this month", "18"],
            ["Total downtime", "31 h 30 min"],
            ["Average downtime", "1 h 45 min"],
            ["Response on time", "87.5%"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[14px] border border-line-2 p-4">
              <p className="t-small text-ink-3">{k}</p>
              <p className="mt-1 text-[1.6rem] leading-tight font-semibold text-ink t-num">{v}</p>
            </div>
          ))}
        </div>
      </StepCard>
    ),
  },
];

/* ------------------------------------------------------------------ screen */

function LiveView() {
  const [now, setNow] = useState(OPEN_AT);
  useEffect(() => {
    const id = window.setInterval(() => setNow((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <AppFrame
      title="Maintenance control room"
      icon="wrench"
      roleSwitch={false}
      toolbar={
        <p className="flex items-center gap-2 font-medium text-ink-2">
          <span className="size-2 rounded-full bg-[var(--color-good)]" aria-hidden />
          Live. Plant time <span className="font-semibold text-ink t-num">{clockText(now)}</span>
        </p>
      }
    >
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi big label="Active breakdowns" value={MAINT_MONTH.active} sub="Machines down now" covers={["4.6:1"]} />
        <Kpi
          label="Waiting for response"
          value={MAINT_MONTH.waitingResponse}
          sub="No team at the machine yet"
          status={{ status: "warn", text: "1 machine" }}
        />
        <Kpi label="Under repair" value={MAINT_MONTH.underRepair} sub="Teams working" covers={["4.6:6"]} />
        <Kpi label="Awaiting production's check" value={MAINT_MONTH.awaitingCheck} sub="Repair done, clock running" covers={["4.6:7"]} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        <Panel title="Machines down" sub="Downtime keeps counting until production approves" className="xl:col-span-5" covers={["4.6:2"]}>
          <ul className="divide-y divide-line-2">
            {ACTIVE.map((a) => {
              const row = (
                <>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{a.machine}</p>
                    <p className="mt-0.5 t-micro text-ink-3">
                      {a.no}, since {clockText(a.since).slice(0, 5)}
                    </p>
                    <div className="mt-2">
                      <StatusChip status={STAGE_STATUS[a.stage]}>{a.stage}</StatusChip>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[1.6rem] leading-none font-semibold text-ink t-num">{clockText(now - a.since)}</p>
                    <p className="mt-1 t-micro text-ink-3">downtime</p>
                    {a.href ? (
                      <p className="mt-2 inline-flex items-center gap-1 t-small font-semibold text-[var(--color-pet)]">
                        Open incident
                        <Icon name="arrowRight" size={14} />
                      </p>
                    ) : null}
                  </div>
                </>
              );
              return (
                <li key={a.no}>
                  {a.href ? (
                    <Link href={a.href} className="flex items-start justify-between gap-4 py-4 no-underline hover:bg-paper/60">
                      {row}
                    </Link>
                  ) : (
                    <div className="flex items-start justify-between gap-4 py-4">{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel
          title="Response board"
          sub="Each department has 15 minutes from the alert to reach the machine"
          className="xl:col-span-7"
          covers={["4.6:3", "4.6:5"]}
        >
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="py-3 pr-3 t-small font-medium text-ink-3">
                    Breakdown
                  </th>
                  {DEPTS.map((d) => (
                    <th key={d} scope="col" className="px-2 py-3 t-small font-medium text-ink-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-2 rounded-full" style={{ background: DOT[d] }} aria-hidden />
                        {d}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ACTIVE.map((a) => (
                  <tr key={a.no} className="border-b border-line-2 last:border-b-0">
                    <th scope="row" className="py-4 pr-3 font-semibold text-ink">
                      {a.machine}
                    </th>
                    {DEPTS.map((d) => {
                      const c = respCell(a.depts[d], now);
                      return (
                        <td key={d} className="px-2 py-4">
                          <StatusChip status={c.st}>{c.text}</StatusChip>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 flex items-start gap-2 t-small text-ink-3">
            <Icon name="bell" size={15} className="mt-0.5 shrink-0" />
            Late teams are flagged here and their head of department is alerted at the same moment.
          </p>
        </Panel>
      </div>
    </AppFrame>
  );
}

function History() {
  const [dept, setDept] = useState<string>("Electrical");
  const machines = byMachine();
  const [machine, setMachine] = useState<string>(machines[0].name);
  const weeks = byWeek();
  const maxDown = machines[0].downtime;
  const machineIncidents = INCIDENTS.filter((i) => machineName(i) === machine);
  const late = LATE.filter((l) => l.dept === dept);
  const perDept = MAINT_MONTH.required / DEPT_PERFORMANCE.length;

  return (
    <AppFrame title="History and performance" icon="history" roleSwitch={false} toolbar={<p className="font-medium text-ink-2">November 2026, to date</p>}>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Kpi label="Resolved this month" value={MAINT_MONTH.resolved} sub="Incidents closed" covers={["4.6:8"]} />
        <Kpi label="Total downtime" value={MAINT_MONTH.totalDowntime} sub="All machines" covers={["4.6:10"]} />
        <Kpi label="Average downtime" value={MAINT_MONTH.avgDowntime} sub="Per breakdown" />
        <Kpi
          label="Response on time"
          value={`${num(MAINT_MONTH.compliance, 1)}%`}
          sub={`${MAINT_MONTH.onTime} of ${MAINT_MONTH.required} responses`}
          covers={["4.6:4"]}
        />
        <Kpi
          label="Late responses"
          value={MAINT_MONTH.late}
          sub="Teams over 15 minutes"
          covers={["4.6:5"]}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        <Panel title="Department performance" sub="Select a department to see its late responses" className="xl:col-span-7" covers={["4.6:11"]}>
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[520px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line">
                  {["Department", "Average response", "On time", "Late"].map((h) => (
                    <th key={h} scope="col" className="py-3 pr-3 t-small font-medium text-ink-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DEPT_PERFORMANCE.map((d) => {
                  const on = dept === d.dept;
                  const onTime = ((perDept - d.late) / perDept) * 100;
                  return (
                    <tr
                      key={d.dept}
                      className={"border-b border-line-2 last:border-b-0 " + (on ? "bg-pet-soft" : "")}
                    >
                      <th scope="row" className="py-0 pr-3">
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => setDept(d.dept)}
                          className="flex min-h-12 w-full items-center gap-2.5 text-left font-semibold text-ink"
                        >
                          <span className="size-2.5 rounded-full" style={{ background: DOT[d.dept as (typeof DEPTS)[number]] }} aria-hidden />
                          {d.dept}
                          <Icon name="chevronRight" size={15} className="text-ink-3" />
                        </button>
                      </th>
                      <td className="py-3 pr-3 text-ink t-num">{d.avg} min</td>
                      <td className="py-3 pr-3 text-ink t-num">{num(onTime, 1)}%</td>
                      <td className="py-3 pr-3">
                        {d.late ? (
                          <StatusChip status="critical">{d.late} late</StatusChip>
                        ) : (
                          <StatusChip status="good">None late</StatusChip>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title={`Late responses: ${dept}`} sub="Each one, with how long the team took" className="xl:col-span-5" covers={["4.6:5"]}>
          {late.length === 0 ? (
            <p className="flex items-center gap-2 text-ink-2">
              <Icon name="check" size={17} className="text-[var(--color-good-ink)]" />
              No late responses this month.
            </p>
          ) : (
            <ul className="divide-y divide-line-2">
              {late.map((l) => (
                <li key={l.no + l.dept} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold text-ink">{l.machine}</p>
                    <p className="t-micro text-ink-3">
                      {l.date}, {l.no}
                    </p>
                  </div>
                  <StatusChip status="critical">
                    {l.took} min, {l.took - 15} over
                  </StatusChip>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        <Panel title="Machines with most downtime" sub="Select a machine to see its history" className="xl:col-span-5" covers={["4.6:9"]}>
          <ul className="space-y-1">
            {machines.map((m) => {
              const on = m.name === machine;
              return (
                <li key={m.name}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setMachine(m.name)}
                    className={"w-full rounded-[12px] px-3 py-2.5 text-left transition-colors " + (on ? "bg-pet-soft" : "hover:bg-paper")}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-ink">{m.name}</span>
                      <span className="t-small text-ink-2 t-num">
                        {hm(m.downtime)}, {m.count} {m.count === 1 ? "breakdown" : "breakdowns"}
                      </span>
                    </span>
                    <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-paper-2" aria-hidden>
                      <span
                        className="block h-full rounded-full bg-[var(--color-pet)]"
                        style={{ width: `${(m.downtime / maxDown) * 100}%`, opacity: on ? 1 : 0.55 }}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title={`Machine history: ${machine}`} sub="Every breakdown this month" className="xl:col-span-7" covers={["4.6:9"]}>
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[520px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line">
                  {["Date", "Incident", "Cause", "Downtime"].map((h) => (
                    <th key={h} scope="col" className="py-3 pr-3 t-small font-medium text-ink-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {machineIncidents.map((i) => (
                  <tr key={i.no} className="border-b border-line-2 last:border-b-0">
                    <td className="py-3 pr-3 text-ink t-num">{i.date}</td>
                    <td className="py-3 pr-3 text-ink-2 t-num">{i.no}</td>
                    <td className="py-3 pr-3 text-ink">{i.cause}</td>
                    <td className="py-3 pr-3 font-semibold text-ink t-num">{hm(i.downtime)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 t-small text-ink-3">
            Total {hm(machineIncidents.reduce((a, i) => a + i.downtime, 0))} across {machineIncidents.length}{" "}
            {machineIncidents.length === 1 ? "breakdown" : "breakdowns"}.
          </p>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2" data-covers="4.6:12">
        <Panel title="Breakdowns by week" sub="Number of incidents">
          <ColumnChart
            data={weeks.map((w) => ({ label: w.label, value: w.count }))}
            height={240}
            format={(v) => num(v, 0)}
            showValues
            ariaLabel="Breakdowns by week: 6, 4, 5 and 3"
          />
        </Panel>
        <Panel title="Downtime by week" sub="Hours">
          <ColumnChart
            data={weeks.map((w) => ({ label: w.label, value: Math.round((w.downtime / 60) * 10) / 10 }))}
            height={240}
            unit="h"
            format={(v) => num(v, 1)}
            showValues
            color="var(--color-dept-elec)"
            ariaLabel="Downtime by week in hours"
          />
        </Panel>
      </div>
    </AppFrame>
  );
}

export function ControlRoom() {
  return (
    <>
      <PageHero
        field="floor"
        title="Maintenance control room"
        line="The plant head's live view of breakdowns: which machines are down, who has responded, and which departments are slow."
        who="The plant head and heads of department."
        when="Always live."
        why="See at a glance where downtime is coming from and who needs a push."
      />
      <Storyboard title="What the plant head sees" steps={STEPS} />
      <ScreenSection
        title="Right now"
        lede="Shown at 10:19, while the Line 5 extruder breakdown is under way. The counters run live."
        tips={["Watch Electrical's minutes over grow on the response board.", "Open the Line 5 Extruder to replay its incident."]}
      >
        <LiveView />
      </ScreenSection>
      <ScreenSection
        field="paper"
        title="This month"
        lede="How breakdowns and responses have gone so far in November."
        tips={["Select a department to list its late responses.", "Select a machine to see every breakdown it had."]}
      >
        <History />
      </ScreenSection>
    </>
  );
}
