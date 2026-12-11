"use client";

import { motion } from "motion/react";
import { ROLES, ROLE_BY_ID } from "@/content/roles";
import { DISPATCH, FG, PRICE } from "@/content/sample";
import { OPENS, SEES_VALUES, DASH_PAGES } from "@/content/site";
import { useDemo } from "@/lib/demo";
import { EASE_OUT } from "@/lib/motion";
import { Access as Matrix } from "@/components/blocks/Access";
import { Security } from "@/components/blocks/Security";
import { AppFrame, ScreenSection, ToConfirm } from "@/components/page/AppFrame";
import { PageHero } from "@/components/page/PageHero";
import { StepCard, Storyboard, type Step } from "@/components/page/Storyboard";
import { Icon } from "@/components/ui/Icon";

const fmtCr = (n: number) => `₹${(n / 1e7).toFixed(2)} Cr`;

/* ---------------------------------------------------------- steps */

function SignIn() {
  return (
    <StepCard>
      <p className="t-h4 text-ink">Sign in</p>
      <div className="mt-5 space-y-3">
        <div className="rounded-[12px] border border-line-2 px-4 py-3 text-ink-2">r.sharma@company</div>
        <div className="rounded-[12px] border border-line-2 px-4 py-3 tracking-[0.3em] text-ink-2">••••••••</div>
        <div className="flex items-center gap-2 rounded-[12px] bg-paper px-4 py-3 t-small text-ink-2">
          <Icon name="lock" size={15} /> One-time code sent to the registered phone
        </div>
      </div>
    </StepCard>
  );
}

function Limits() {
  return (
    <StepCard>
      <p className="t-small text-ink-3">Loaded for this user</p>
      <dl className="mt-4 divide-y divide-line-2">
        {[
          ["Role", "Plant head"],
          ["Plants", "Plant 1"],
          ["Lines", "Line 1 to Line 5"],
          ["Department", "All"],
          ["Prices and money values", "Not allowed"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-3">
            <dt className="text-ink-2">{k}</dt>
            <dd className="font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </StepCard>
  );
}

function Menu() {
  const open = new Set(OPENS.plantHead);
  return (
    <StepCard>
      <p className="t-small text-ink-3">Menu for a plant head</p>
      <ul className="mt-4 space-y-2">
        {DASH_PAGES.map((p) => {
          const ok = open.has(p.href);
          return (
            <li
              key={p.href}
              className={"flex items-center gap-3 rounded-[12px] px-4 py-2.5 " + (ok ? "bg-paper text-ink" : "text-ink-3 line-through")}
            >
              <Icon name={ok ? p.icon : "lock"} size={16} />
              {p.short}
            </li>
          );
        })}
      </ul>
    </StepCard>
  );
}

function ServerCheck() {
  return (
    <StepCard>
      <div className="flex items-start gap-3 rounded-[14px] bg-[#fdeeee] p-4 text-[var(--color-critical-ink)]">
        <Icon name="shield" size={20} className="mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold">Request refused</p>
          <p className="mt-1 t-small">Contract prices are not allowed for this role. The request was logged.</p>
        </div>
      </div>
      <p className="mt-5 t-small text-ink-2">
        Hiding a menu item is not the protection. Every request is checked again on the server.
      </p>
    </StepCard>
  );
}

function Log() {
  return (
    <StepCard>
      <p className="t-small text-ink-3">Activity log</p>
      <ul className="mt-4 divide-y divide-line-2 t-small">
        {[
          ["09:12", "CFO", "Viewed contract prices"],
          ["09:20", "Sales manager", "Exported sales by customer"],
          ["09:41", "Plant head", "Price request refused"],
          ["12:30", "Production manager", "Approved repair, Line 5 Extruder"],
        ].map(([t, w, a]) => (
          <li key={t} className="grid grid-cols-[3.5rem_8.5rem_1fr] gap-3 py-3">
            <span className="text-ink-3 t-num">{t}</span>
            <span className="font-medium text-ink">{w}</span>
            <span className="text-ink-2">{a}</span>
          </li>
        ))}
      </ul>
    </StepCard>
  );
}

const STEPS: Step[] = [
  { title: "The user signs in", body: "With a password and, where agreed, a one-time code.", visual: <SignIn />, covers: ["10:1"] },
  {
    title: "Their role and limits load",
    body: "Which plants, which lines, which department, and whether they may see prices and money values.",
    visual: <Limits />,
    covers: ["5:1", "10:3"],
  },
  { title: "The menu shows only what they may open", body: "A plant head has no sales or contract screens.", visual: <Menu />, covers: ["10:2"] },
  {
    title: "The server checks every request",
    body: "Even if someone types the address of a hidden page, the data does not come back.",
    visual: <ServerCheck />,
    covers: ["10:4"],
  },
  {
    title: "Sensitive actions are recorded",
    body: "Viewing prices, exporting a report and closing a breakdown are written to an activity log.",
    visual: <Log />,
    covers: ["10:6"],
  },
];

/* ------------------------------------------------- one screen, two roles */

const SIDE_ROWS: { label: string; value: string }[] = [
  { label: "Dispatch quantity", value: `${DISPATCH.mt} MT` },
  { label: "Dispatch value", value: fmtCr(DISPATCH.valueInr) },
  { label: "Contract price", value: `₹${PRICE.contract.toFixed(2)} per kg` },
  { label: "Finished goods stock", value: `${FG.total.toLocaleString("en-IN")} MT` },
  { label: "Stock value", value: "₹9.20 Cr" },
];
const MONEY_ROWS = new Set(["Dispatch value", "Contract price", "Stock value"]);

function Column({ title, sees }: { title: string; sees: boolean }) {
  return (
    <div className="rounded-[20px] border border-line-2 p-[clamp(18px,2vw,28px)]">
      <p className="t-h4 text-ink">{title}</p>
      <ul className="mt-4 divide-y divide-line-2">
        {SIDE_ROWS.map((r) => {
          const hidden = !sees && MONEY_ROWS.has(r.label);
          return (
            <li key={r.label} className="flex items-center justify-between gap-4 py-3.5">
              <span className="text-ink-2">{r.label}</span>
              {hidden ? (
                <span className="inline-flex items-center gap-1.5 t-small text-ink-3">
                  <Icon name="lock" size={14} /> Hidden
                </span>
              ) : (
                <span className="text-[1.1rem] font-semibold text-ink t-num">{r.value}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function YourView() {
  const { role } = useDemo();
  const r = ROLE_BY_ID[role];
  const opens = new Set(OPENS[role]);
  return (
    <motion.div
      key={role}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      className="rounded-[20px] bg-paper p-[clamp(18px,2vw,28px)]"
    >
      <p className="t-small text-ink-3">Viewing as</p>
      <p className="mt-1 t-h3 text-ink">{r.name}</p>
      <p className="mt-2 max-w-[56ch] text-ink-2">{r.access}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {DASH_PAGES.map((p) => {
          const ok = opens.has(p.href);
          return (
            <span
              key={p.href}
              className={
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 t-small " +
                (ok ? "bg-card font-medium text-ink" : "border border-dashed border-line text-ink-3")
              }
            >
              <Icon name={ok ? "check" : "lock"} size={14} />
              {p.short}
            </span>
          );
        })}
      </div>
      <p className="mt-4 flex items-center gap-2 t-small text-ink-2">
        <Icon name={SEES_VALUES[role] ? "eye" : "eyeOff"} size={15} />
        {SEES_VALUES[role] ? "Sees prices and money values" : "Prices and money values are hidden"}
      </p>
    </motion.div>
  );
}

/* --------------------------------------------------- role table (F2) */

const HOME: Record<string, string> = {
  leadership: "Executive MIS",
  finance: "Executive MIS",
  plantHead: "Production",
  production: "Their lines",
  sales: "Contracts",
  maintenance: "My breakdowns",
  admin: "Setup",
};

export function AccessPage() {
  return (
    <>
      <PageHero
        title="Who sees what"
        line="Each person sees only what their role allows. Prices and money values stay with the people cleared to see them."
        who="Every user, from the directors to the maintenance team."
        when="Someone opens the platform, on a desktop or a phone."
        why="Sensitive figures stay restricted, and each person gets a screen that fits their job."
      />

      <Storyboard title="What happens when someone opens the platform" steps={STEPS} />

      <ScreenSection
        title="The same screen, seen by two roles"
        lede="The CFO and the plant head open the same dispatch figures. Quantities match. Money values are only there for one of them."
        tips={["Use View as at the top of the frame to try any role.", "The same switch works on every dashboard page."]}
      >
        <AppFrame title="Dispatch summary" icon="truck">
          <div className="grid gap-5 lg:grid-cols-2" data-covers="5:3 5:4">
            <Column title="Seen by the CFO" sees />
            <Column title="Seen by a plant head" sees={false} />
          </div>
          <div className="mt-6">
            <YourView />
          </div>
        </AppFrame>
      </ScreenSection>

      <section data-field="paper" className="section-pad">
        <div className="wrap">
          <h2 className="t-h2 max-w-[18ch]">Every role, and its home screen</h2>
          <p className="mt-5 max-w-[60ch] t-lede text-[var(--fg-2)]">
            A starting point for discussion. <ToConfirm />
          </p>
          <div className="mt-[clamp(32px,4vw,56px)] overflow-x-auto rounded-[20px] border border-[var(--rule)] bg-card">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line-2 t-small text-ink-3">
                  <th className="px-5 py-4 font-normal">Role</th>
                  <th className="px-5 py-4 font-normal">Home screen</th>
                  <th className="px-5 py-4 font-normal">Can open</th>
                  <th className="px-5 py-4 font-normal">Prices and values</th>
                </tr>
              </thead>
              <tbody>
                {ROLES.map((r) => (
                  <tr key={r.id} data-covers={r.point} className="border-b border-line-2 align-top last:border-b-0">
                    <td className="px-5 py-4 font-semibold text-ink">{r.name}</td>
                    <td className="px-5 py-4 text-ink">{HOME[r.id]}</td>
                    <td className="max-w-[40ch] px-5 py-4 text-ink-2">{r.access}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 text-ink">
                        <Icon name={SEES_VALUES[r.id] ? "eye" : "eyeOff"} size={15} className="text-ink-3" />
                        {SEES_VALUES[r.id] ? (r.id === "sales" ? "Authorised users" : "Yes") : "No"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Matrix />
      <Security />
    </>
  );
}
