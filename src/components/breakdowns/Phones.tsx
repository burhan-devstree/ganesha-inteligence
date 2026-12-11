"use client";

import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { EvidenceTile } from "./EvidenceTile";
import { clock, hm, LIMIT, NOTIFY_T, type State } from "./story";

/** A phone, drawn: what a person on the shop floor holds. */
export function Phone({ title, who, time, children }: { title: string; who: string; time: string; children: ReactNode }) {
  return (
    <figure className="mx-auto w-full max-w-[300px]">
      <div className="rounded-[40px] bg-[#0b1714] p-2.5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]">
        <div data-field="card" className="relative flex h-[540px] flex-col overflow-hidden rounded-[32px]">
          <div className="flex items-center justify-between px-5 pt-3 pb-1 text-[0.72rem] font-semibold text-ink">
            <span className="t-num">{time}</span>
            <span className="h-5 w-20 rounded-full bg-[#0b1714]" aria-hidden />
            <span className="flex items-center gap-1">
              <Icon name="signal" size={12} />
            </span>
          </div>
          <div className="border-b border-line-2 px-4 pt-2 pb-3">
            <p className="font-semibold text-ink">{title}</p>
            <p className="t-micro text-ink-3">{who}</p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</div>
        </div>
      </div>
      <figcaption className="mt-3 text-center t-small text-[var(--fg-2)]">{who}</figcaption>
    </figure>
  );
}

function ActionList({ items }: { items: { label: string; icon: IconName; done: boolean; next: boolean }[] }) {
  return (
    <ol className="space-y-2">
      {items.map((it) => (
        <li
          key={it.label}
          className={
            "flex min-h-11 items-center gap-2.5 rounded-[12px] px-3 text-[0.92rem] font-semibold " +
            (it.next
              ? "bg-[var(--color-pet)] text-white"
              : it.done
                ? "bg-pet-soft text-[var(--color-good-ink)]"
                : "border border-line-2 text-ink-3")
          }
        >
          <Icon name={it.done ? "check" : it.icon} size={16} strokeWidth={it.done ? 2.6 : 1.9} />
          {it.label}
        </li>
      ))}
    </ol>
  );
}

function Alert({ tone, children }: { tone: "warn" | "good" | "info"; children: ReactNode }) {
  const cls =
    tone === "warn"
      ? "bg-[#fff1cf] text-[var(--color-warn-ink)]"
      : tone === "good"
        ? "bg-[#e3f5e6] text-[var(--color-good-ink)]"
        : "bg-paper-2 text-ink-2";
  return (
    <div className={"mb-4 flex items-start gap-2 rounded-[12px] p-3 text-[0.88rem] font-medium " + cls}>
      <Icon name={tone === "good" ? "check" : "bell"} size={16} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

/** The Mechanical technician's phone through the incident. */
export function TechPhone({ s, now }: { s: State; now: number }) {
  const m = s.depts.Mechanical;
  const notified = s.stage !== "none";
  const left = Math.max(0, LIMIT - (now - NOTIFY_T));
  const updates = s.events.filter((e) => e.dept === "Mechanical" && (e.kind === "issue" || e.kind === "repair"));
  const steps = [
    { label: "Acknowledge", icon: "check" as IconName, done: m.ack !== undefined },
    { label: "I have arrived (camera)", icon: "camera" as IconName, done: m.arrived !== undefined },
    { label: "Add update", icon: "plus" as IconName, done: m.issueAt !== undefined },
    { label: "Add photo or video", icon: "video" as IconName, done: s.evidence.some((x) => x.dept === "Mechanical" && x.label !== "Mechanical arrival") },
    { label: "Mark complete", icon: "check" as IconName, done: m.complete !== undefined && !m.reopened },
  ];
  const nextIdx = steps.findIndex((x) => !x.done);
  return (
    <Phone title="My breakdowns" who="Mechanical technician" time={clock(now)}>
      {!notified ? (
        <p className="pt-10 text-center text-ink-3">No breakdowns assigned. Alerts arrive here.</p>
      ) : (
        <>
          {s.stage === "closed" ? (
            <Alert tone="good">Incident closed at {clock(s.closedAt!)}. Downtime {hm(s.closedAt!)}.</Alert>
          ) : m.reopened ? (
            <Alert tone="warn">Sent back by Production: vibration still high.</Alert>
          ) : m.arrived === undefined ? (
            <Alert tone="warn">
              Breakdown: Line 5 Extruder. Arrive by 10:18. {Math.ceil(left)} min left.
            </Alert>
          ) : (
            <Alert tone="info">Line 5 Extruder. Downtime so far {hm(s.closedAt ?? now)}.</Alert>
          )}
          <ActionList items={steps.map((x, i) => ({ ...x, next: s.stage !== "closed" && i === nextIdx }))} />
          {updates.length ? (
            <ul className="mt-4 space-y-2 border-t border-line-2 pt-3 text-[0.85rem] text-ink-2">
              {updates.map((u) => (
                <li key={u.t}>
                  <span className="font-semibold text-ink t-num">{clock(u.t)}</span> {u.text}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </Phone>
  );
}

/** The production verifier's phone: asked to check, then approve or reject. */
export function VerifierPhone({
  s,
  now,
  onDecide,
  pending,
}: {
  s: State;
  now: number;
  onDecide: (approve: boolean) => void;
  /** true while the simulator waits for the viewer's decision */
  pending: boolean;
}) {
  const asked = s.stage === "awaiting";
  const findings = s.events.filter((e) => e.kind === "issue" || e.kind === "repair" || e.kind === "redo");
  return (
    <Phone title="Ready for your check" who="Production verifier" time={clock(now)}>
      {s.stage === "closed" ? (
        <Alert tone="good">You approved Line 5 Extruder at {clock(s.closedAt!)}. Incident closed.</Alert>
      ) : asked ? (
        <Alert tone="warn">Line 5 Extruder is ready for your check.</Alert>
      ) : (
        <p className="pb-4 text-ink-3">Nothing to check yet. You are asked once every department marks its work complete.</p>
      )}
      {findings.length ? (
        <div className="mb-4">
          <p className="t-small font-semibold text-ink">What the teams found and did</p>
          <ul className="mt-2 space-y-1.5 text-[0.85rem] text-ink-2">
            {findings.map((f) => (
              <li key={f.t}>
                <span className="font-semibold text-ink">{f.who}:</span> {f.text}
              </li>
            ))}
          </ul>
          <div data-field="floor" className="mt-3 flex gap-2 overflow-x-auto rounded-[10px] p-2">
            {s.evidence
              .filter((e) => !e.label.endsWith("arrival"))
              .map((e) => (
                <EvidenceTile key={e.label} kind={e.kind} label={e.label} time={clock(e.t)} className="!w-[80px]" />
              ))}
          </div>
        </div>
      ) : null}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={!asked}
          onClick={() => onDecide(true)}
          className={
            "flex min-h-12 items-center justify-center gap-1.5 rounded-[12px] font-semibold transition-colors " +
            (asked ? "bg-[var(--color-pet)] text-white hover:bg-[#016330]" : "bg-paper-2 text-ink-3")
          }
        >
          <Icon name="check" size={16} strokeWidth={2.4} />
          Approve
        </button>
        <button
          type="button"
          disabled={!asked}
          onClick={() => onDecide(false)}
          className={
            "flex min-h-12 items-center justify-center gap-1.5 rounded-[12px] border font-semibold transition-colors " +
            (asked ? "border-[var(--color-critical-ink)] text-[var(--color-critical-ink)] hover:bg-[#fbe0e0]" : "border-line-2 text-ink-3")
          }
        >
          <Icon name="x" size={16} strokeWidth={2.4} />
          Reject
        </button>
      </div>
      {pending ? <p className="mt-3 text-center t-small font-medium text-ink-2">Your call: approve or reject.</p> : null}
    </Phone>
  );
}
