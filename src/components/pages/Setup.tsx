"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LINES } from "@/content/sample";
import { EASE_OUT } from "@/lib/motion";
import { AppFrame, ScreenSection, ToConfirm } from "@/components/page/AppFrame";
import { PageHero } from "@/components/page/PageHero";
import { StepCard, Storyboard, type Step } from "@/components/page/Storyboard";
import { Icon, type IconName } from "@/components/ui/Icon";
import { StatusChip } from "@/components/ui/StatusChip";

type Area = "plant" | "lines" | "machines" | "departments" | "users" | "rules" | "connections";

const AREAS: { id: Area; label: string; icon: IconName; covers: string }[] = [
  { id: "plant", label: "Plant", icon: "factory", covers: "4.1:1" },
  { id: "lines", label: "Lines", icon: "layers", covers: "4.1:2" },
  { id: "machines", label: "Machines", icon: "cpu", covers: "4.1:3 4.1:4" },
  { id: "departments", label: "Departments", icon: "users", covers: "4.1:5 4.1:6" },
  { id: "users", label: "Users", icon: "user", covers: "" },
  { id: "rules", label: "Rules", icon: "bell", covers: "4.1:7 4.1:8" },
  { id: "connections", label: "Connections", icon: "database", covers: "" },
];

const MACHINES = [
  ["L1-EXT", "Line 1 Extruder", "Line 1", "Extruder"],
  ["L1-PEL", "Line 1 Pelletiser", "Line 1", "Pelletiser"],
  ["L3-PEL", "Line 3 Pelletiser", "Line 3", "Pelletiser"],
  ["L4-CRY", "Line 4 Crystalliser", "Line 4", "Crystalliser"],
  ["L5-EXT", "Line 5 Extruder", "Line 5", "Extruder"],
  ["L5-SSP", "Line 5 SSP reactor", "Line 5", "Reactor"],
];

const DEPTS = [
  ["Mechanical", "R. Verma", 6],
  ["Electrical", "S. Iyer", 5],
  ["Production", "A. Khan", 9],
  ["Quality", "P. Nair", 4],
];

const USERS = [
  ["Rakesh Sharma", "Plant head", "Plant 1", "All lines", "All"],
  ["Meena Joshi", "Shift supervisor", "Plant 1", "Line 3, Line 4", "Production"],
  ["Vikram Rao", "Sales manager", "All", "None", "Sales"],
  ["Anil Gupta", "Electrical HOD", "Plant 1", "All lines", "Electrical"],
];

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left">
        <thead>
          <tr className="border-b border-line-2 t-small text-ink-3">
            {head.map((h) => (
              <th key={h} className="py-3 pr-4 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={String(r[0])} className="border-b border-line-2 last:border-b-0">
              {r.map((c, i) => (
                <td key={i} className={"py-3.5 pr-4 " + (i === 0 ? "font-semibold text-ink" : "text-ink-2")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminScreen() {
  const [area, setArea] = useState<Area>("rules");
  const [limit, setLimit] = useState(15);
  const [checked, setChecked] = useState(false);
  const [gateway, setGateway] = useState(false);

  const missing = [
    !gateway ? "Machine gateway is not connected yet" : null,
    "2 machines on Line 2 have no category",
  ].filter(Boolean) as string[];

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Setup areas" className="flex gap-1 overflow-x-auto lg:flex-col">
        {AREAS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setArea(a.id)}
            aria-pressed={area === a.id}
            className={
              "flex min-h-11 shrink-0 items-center gap-2.5 rounded-[12px] px-3.5 text-left font-medium transition-colors " +
              (area === a.id ? "bg-ink text-white" : "text-ink-2 hover:bg-paper")
            }
          >
            <Icon name={a.icon} size={17} />
            {a.label}
          </button>
        ))}
      </nav>

      <div className="min-w-0">
        {/* every area stays in the DOM for the requirement list; only one shows */}
        {AREAS.map((a) => (
          <div key={a.id} hidden={area !== a.id} data-covers={a.covers || undefined}>
            {a.id === "plant" && (
              <dl className="grid gap-4 sm:grid-cols-2">
                {[
                  ["Plant", "Plant 1, PET Chips"],
                  ["Country", "India"],
                  ["Time zone", "India Standard Time"],
                  ["Currency", "Indian rupee"],
                  ["Production day starts", "06:00"],
                  ["Shifts", "A 06:00, B 14:00, C 22:00"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-[14px] border border-line-2 p-4">
                    <dt className="t-small text-ink-3">{k}</dt>
                    <dd className="mt-1 font-semibold text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {a.id === "lines" && (
              <Table head={["Line", "Installed capacity", "Shifts"]} rows={LINES.map((l) => [l.name, `${l.capacity} MT per day`, "3"])} />
            )}
            {a.id === "machines" && (
              <>
                <div className="mb-4 flex flex-wrap gap-2">
                  <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-line-2 px-3.5 t-small font-semibold text-ink">
                    <Icon name="plus" size={15} /> Add machine
                  </button>
                  <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-line-2 px-3.5 t-small font-semibold text-ink">
                    <Icon name="download" size={15} className="rotate-180" /> Import from a spreadsheet
                  </button>
                </div>
                <Table head={["Code", "Name", "Line", "Category"]} rows={MACHINES} />
              </>
            )}
            {a.id === "departments" && <Table head={["Department", "Head of department", "Members"]} rows={DEPTS} />}
            {a.id === "users" && <Table head={["Name", "Role", "Plant", "Lines", "Department"]} rows={USERS} />}
            {a.id === "rules" && (
              <div className="space-y-5">
                <div className="rounded-[16px] border border-line-2 p-5">
                  <p className="font-semibold text-ink">Response time limit</p>
                  <p className="mt-1 t-small text-ink-2">Each department must reach the machine within this time.</p>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <input
                      type="range"
                      min={5}
                      max={30}
                      step={5}
                      value={limit}
                      onChange={(e) => setLimit(+e.target.value)}
                      aria-label="Response time limit in minutes"
                      className="w-56 accent-[var(--color-pet)]"
                    />
                    <span className="text-[1.6rem] font-semibold text-ink t-num">{limit} min</span>
                  </div>
                  <p className="mt-3 t-small text-ink-2">
                    Applies to new breakdowns. With {limit} minutes, Electrical&rsquo;s 23-minute arrival on
                    the Line 5 story counts as{" "}
                    <strong className="text-ink">{23 <= limit ? "on time" : "late"}</strong>.
                  </p>
                </div>
                <div className="rounded-[16px] border border-line-2 p-5">
                  <p className="font-semibold text-ink">Who is alerted</p>
                  <ul className="mt-3 space-y-2 t-small">
                    {[
                      ["Extruders", "Mechanical, Electrical, Production"],
                      ["Pelletisers", "Mechanical, Production"],
                      ["Crystallisers and reactors", "Mechanical, Electrical, Production, Quality"],
                    ].map(([m, d]) => (
                      <li key={m} className="flex justify-between gap-4 border-b border-line-2 pb-2 last:border-b-0">
                        <span className="text-ink">{m}</span>
                        <span className="text-right text-ink-2">{d}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 flex flex-wrap items-center gap-2 t-small text-ink-2">
                    In the app and by email; SMS or WhatsApp if wanted. <ToConfirm />
                  </p>
                </div>
                <div className="rounded-[16px] border border-line-2 p-5">
                  <p className="font-semibold text-ink">Escalation</p>
                  <p className="mt-1 t-small text-ink-2">
                    Missed limit: the head of department. 30 minutes: the plant head. <ToConfirm />
                  </p>
                </div>
              </div>
            )}
            {a.id === "connections" && (
              <ul className="space-y-3">
                <li className="flex items-center justify-between rounded-[14px] border border-line-2 p-4">
                  <span className="font-semibold text-ink">Microsoft Dynamics 365</span>
                  <StatusChip status="good" icon="check">
                    Connected
                  </StatusChip>
                </li>
                <li className="flex items-center justify-between gap-3 rounded-[14px] border border-line-2 p-4">
                  <span className="font-semibold text-ink">Machine gateway</span>
                  {gateway ? (
                    <StatusChip status="good" icon="check">
                      Online
                    </StatusChip>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setGateway(true)}
                      className="inline-flex min-h-10 items-center gap-2 rounded-[10px] bg-[var(--color-pet)] px-3.5 t-small font-semibold text-white"
                    >
                      <Icon name="signal" size={15} /> Connect the gateway
                    </button>
                  )}
                </li>
              </ul>
            )}
          </div>
        ))}

        <div className="mt-8 border-t border-line-2 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="t-h4 text-ink">Readiness check</p>
            <button
              type="button"
              onClick={() => setChecked(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-ink px-4 font-semibold text-white"
            >
              <Icon name="check" size={16} /> Run the readiness check
            </button>
          </div>
          <AnimatePresence initial={false}>
            {checked ? (
              <motion.ul
                key={missing.length}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
                className="mt-4 space-y-2 overflow-hidden"
              >
                {["Plant, lines and shifts", "Departments and heads", "Users and roles", "Dynamics 365"].map((x) => (
                  <li key={x} className="flex items-center gap-2.5 text-ink">
                    <Icon name="check" size={16} className="text-[var(--color-pet)]" /> {x}
                  </li>
                ))}
                {missing.map((x) => (
                  <li key={x} className="flex items-center gap-2.5 text-warn-ink">
                    <Icon name="alert" size={16} /> {x}
                  </li>
                ))}
              </motion.ul>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

const card = (rows: [string, string][]) => (
  <StepCard>
    <ul className="divide-y divide-line-2">
      {rows.map(([a, b]) => (
        <li key={a} className="flex justify-between gap-4 py-3">
          <span className="text-ink-2">{a}</span>
          <span className="text-right font-semibold text-ink">{b}</span>
        </li>
      ))}
    </ul>
  </StepCard>
);

const STEPS: Step[] = [
  { title: "Create the plant", body: "Its time zone, currency and the hour the production day starts.", visual: card([["Plant", "Plant 1"], ["Time zone", "IST"], ["Day starts", "06:00"]]), covers: ["4.1:1"] },
  { title: "Add the lines", body: "Five lines and the installed capacity of each.", visual: card(LINES.map((l) => [l.name, `${l.capacity} MT per day`])), covers: ["4.1:2"] },
  { title: "Register the machines", body: "Each under its line, with a code and a category. A spreadsheet import saves typing.", visual: card(MACHINES.slice(0, 4).map((m) => [m[0], m[3]])), covers: ["4.1:3", "4.1:4"] },
  { title: "Add the departments", body: "Mechanical, Electrical, Production, Quality and others, each with its head.", visual: card(DEPTS.map((d) => [d[0] as string, d[1] as string])), covers: ["4.1:5", "4.1:6"] },
  { title: "Add the users", body: "Each with a role, limited to the right plant, lines and department.", visual: card(USERS.map((u) => [u[0], u[1]])) },
  { title: "Set the rules", body: "Who is alerted for which machines, the 15-minute response limit, escalation and stock ageing bands.", visual: card([["Response limit", "15 min"], ["Escalate after", "30 min"], ["Ageing bands", "0–30 … 180+ days"]]), covers: ["4.1:7", "4.1:8"] },
  { title: "Connect and check", body: "Connect Dynamics 365 and the machine gateway, then run the readiness check.", visual: card([["Dynamics 365", "Connected"], ["Machine gateway", "Online"], ["Readiness", "All done"]]) },
];

export function Setup() {
  return (
    <>
      <PageHero
        title="Setting up a plant"
        line="The plant is described to the platform once, through simple forms. A new line, machine, department or rule does not need a developer."
        who="The system administrator, with the plant head's input."
        when="A plant is brought onto the platform, or something in it changes."
        why="Everything is configuration, so the platform keeps up with the plant."
      />
      <Storyboard title="Seven steps to a plant that is ready" steps={STEPS} />
      <ScreenSection
        title="The admin screen"
        lede="Try it: change the response limit, connect the gateway, and run the readiness check."
        tips={["Pick an area on the left.", "The response limit applies to new breakdowns.", "The readiness check lists anything still missing."]}
      >
        <AppFrame title="Setup" icon="settings" roleSwitch={false}>
          <AdminScreen />
        </AppFrame>
      </ScreenSection>
    </>
  );
}
