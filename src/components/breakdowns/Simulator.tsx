"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DEPT_COLOR } from "@/components/charts";
import { AppFrame, ToConfirm } from "@/components/page/AppFrame";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { StatusChip } from "@/components/ui/StatusChip";
import { usePrefersReducedMotion } from "@/lib/motion";
import { EvidenceTile } from "./EvidenceTile";
import { TechPhone, VerifierPhone } from "./Phones";
import { SevenSegment } from "./SevenSegment";
import {
  buildStory,
  clock,
  DEFAULT_CHOICES,
  DEPTS,
  derive,
  ELEC_PIVOT,
  firstCheckAt,
  hm,
  INCIDENT_NO,
  LIMIT,
  NOTIFY_T,
  STAGES,
  type Choices,
  type Dept,
  type State,
} from "./story";

const DOT: Record<Dept, string> = {
  Mechanical: DEPT_COLOR.mechanical,
  Electrical: DEPT_COLOR.electrical,
  Production: DEPT_COLOR.production,
  Quality: DEPT_COLOR.quality,
};

/** simulated minutes per real second */
const RATE = { "1": 2, "4": 8 } as const;
type Speed = keyof typeof RATE;

function DeptRow({ d, s, now }: { d: Dept; s: State; now: number }) {
  const ds = s.depts[d];
  const notified = s.stage !== "none";
  const elapsed = now - NOTIFY_T;
  const left = LIMIT - elapsed;
  const resp = ds.arrived !== undefined ? ds.arrived - NOTIFY_T : undefined;

  let status: { st: "good" | "warn" | "critical" | "neutral" | "info"; text: string };
  if (!notified) status = { st: "neutral", text: "Waiting for an incident" };
  else if (ds.arrived !== undefined)
    status = ds.late ? { st: "critical", text: `Arrived late, ${resp} min` } : { st: "good", text: `Arrived, ${resp} min` };
  else if (left <= 0) status = { st: "critical", text: `Late, ${Math.ceil(-left)} min over` };
  else if (ds.ack !== undefined) status = { st: left <= 5 ? "warn" : "info", text: `On the way, ${Math.ceil(left)} min left` };
  else status = { st: "warn", text: "Notified, not acknowledged" };

  const work =
    ds.complete !== undefined && !ds.reopened
      ? `Work complete ${clock(ds.complete)}`
      : ds.reopened
        ? "Sent back for more work"
        : ds.issueAt !== undefined
          ? "Repairing"
          : ds.arrived !== undefined
            ? "At the machine"
            : "";

  const bar = !notified ? 0 : Math.min(1, (resp ?? elapsed) / LIMIT);

  return (
    <li className="grid gap-x-5 gap-y-3 border-b border-line-2 py-4 last:border-b-0 sm:grid-cols-[10rem_minmax(0,1fr)_88px]">
      <div className="flex items-center gap-2.5">
        <span className="size-2.5 shrink-0 rounded-full" style={{ background: DOT[d] }} aria-hidden />
        <div>
          <p className="font-semibold text-ink">{d}</p>
          <p className="t-micro text-ink-3">{d} HOD and team</p>
        </div>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip status={status.st}>{status.text}</StatusChip>
          {ds.reminded && ds.arrived === undefined ? (
            <span className="t-micro text-ink-3">Reminder sent {clock(11)}</span>
          ) : null}
          {ds.late && notified ? <span className="t-micro text-ink-3">HOD alerted {clock(16)}</span> : null}
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-paper-2" aria-hidden>
          <div
            className={"h-full rounded-full transition-[width] duration-300 " + (ds.late || (left <= 0 && ds.arrived === undefined) ? "bg-[var(--color-critical)]" : "bg-[var(--color-pet)]")}
            style={{ width: `${bar * 100}%` }}
          />
        </div>
        <p className="mt-2 t-micro text-ink-3 t-num">
          Acknowledged {ds.ack !== undefined ? clock(ds.ack) : "–"}
          <span className="mx-2 text-line">|</span>
          Arrived {ds.arrived !== undefined ? clock(ds.arrived) : "–"}
          {work ? (
            <>
              <span className="mx-2 text-line">|</span>
              {work}
            </>
          ) : null}
        </p>
      </div>
      <div data-field="floor" className="w-fit rounded-lg">
        <EvidenceTile
          kind="photo"
          label="Arrival photo"
          time={ds.arrived !== undefined ? clock(ds.arrived) : null}
          className="!w-[88px]"
        />
      </div>
    </li>
  );
}

export function Simulator() {
  const reduced = usePrefersReducedMotion();
  const [choices, setChoices] = useState<Choices>(DEFAULT_CHOICES);
  const [started, setStarted] = useState(false);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>("4");
  const [decided, setDecided] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const story = useMemo(() => buildStory(choices), [choices]);
  const end = story[story.length - 1].t;
  const s = useMemo(() => derive(story, now, started), [story, now, started]);
  const log = useRef<HTMLOListElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // Plays by itself the first time it comes into view, until the viewer takes over.
  const [touched, setTouched] = useState(false);

  const checkAt = firstCheckAt(choices);
  const requestAt = checkAt - 10;

  const nowRef = useRef(0);
  useEffect(() => {
    nowRef.current = now;
  }, [now]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.25, (t - last) / 1000);
      last = t;
      const n = nowRef.current;
      let next = n + dt * RATE[speed];
      let stop = false;
      // pause when production is first asked to check, so the viewer can decide
      if (!decided && n < requestAt + 0.5 && next >= requestAt + 0.5) {
        next = requestAt + 0.5;
        stop = true;
        setWaiting(true);
      }
      if (next >= end) {
        next = end;
        stop = true;
      }
      nowRef.current = next;
      setNow(next);
      if (stop) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, end, decided, requestAt]);

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [s.events.length]);

  useEffect(() => {
    const el = root.current;
    if (!el || reduced || touched || started) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setStarted(true);
        setWaiting(false);
        setPlaying(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, touched, started]);

  // On its own, the story does not wait at the production check for long: it carries on as told.
  useEffect(() => {
    if (!waiting || touched || reduced) return;
    const id = window.setTimeout(() => {
      setDecided(true);
      setWaiting(false);
      setPlaying(true);
    }, 5000);
    return () => window.clearTimeout(id);
  }, [waiting, touched, reduced]);

  const reset = () => {
    setPlaying(false);
    setStarted(false);
    setNow(0);
    setDecided(false);
    setWaiting(false);
  };

  const play = () => {
    if (!started) setStarted(true);
    if (now >= end) {
      setNow(0);
      setDecided(false);
    }
    setWaiting(false);
    setPlaying(true);
  };

  const nextEvent = () => {
    setPlaying(false);
    if (!started) {
      setStarted(true);
      setNow(0);
      return;
    }
    const nxt = story.find((e) => e.t > now + 0.001);
    if (!nxt) return;
    if (!decided && now < requestAt + 0.5 && nxt.t > requestAt) {
      setNow(requestAt + 0.5);
      setWaiting(true);
      return;
    }
    setNow(nxt.t);
  };

  const setElec = (late: boolean) => {
    setChoices((c) => ({ ...c, elecLate: late }));
    if (started && now >= ELEC_PIVOT) reset();
  };
  const setFirst = (reject: boolean, fromPhone = false) => {
    setChoices((c) => ({ ...c, rejectFirst: reject }));
    if (fromPhone) {
      setDecided(true);
      setWaiting(false);
      setPlaying(true);
      return;
    }
    if (started && now >= checkAt) reset();
  };

  const downtimeMin = started ? (s.closedAt ?? now) : 0;
  const tone = !started ? "idle" : s.stage === "closed" ? "closed" : "down";
  const stageIdx = STAGES.findIndex((x) => x.id === s.stage);
  const doneDepts = DEPTS.filter((d) => s.depts[d].complete !== undefined && !s.depts[d].reopened).length;

  return (
    <div ref={root} onPointerDownCapture={() => setTouched(true)} onKeyDownCapture={() => setTouched(true)}>
      <AppFrame
        title={`Incident ${INCIDENT_NO}`}
        icon="wrench"
        roleSwitch={false}
        toolbar={
          <div className="flex w-full flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {playing ? (
                <button
                  type="button"
                  onClick={() => setPlaying(false)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-ink px-4 font-semibold text-paper"
                >
                  <Icon name="pause" size={17} />
                  Pause
                </button>
              ) : (
                <button
                  type="button"
                  onClick={play}
                  className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[var(--color-pet)] px-4 font-semibold text-white hover:bg-[#016330]"
                >
                  <Icon name="play" size={17} />
                  {!started ? "Play the story" : now >= end ? "Play again" : waiting ? "Continue" : "Resume"}
                </button>
              )}
              <button
                type="button"
                onClick={nextEvent}
                disabled={started && now >= end}
                className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-line px-4 font-semibold text-ink hover:border-ink-3 disabled:opacity-40"
              >
                <Icon name="chevronRight" size={17} />
                Next step
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 items-center gap-2 rounded-[10px] px-3 font-semibold text-ink-2 hover:text-ink"
              >
                <Icon name="reset" size={17} />
                Reset
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="t-small text-ink-3">Speed</span>
              <Segmented
                label="Speed"
                value={speed}
                onChange={setSpeed}
                options={[
                  { value: "1", label: "1 min a second" },
                  { value: "4", label: "8 min a second" },
                ]}
              />
            </div>
          </div>
        }
      >
        {/* choices */}
        <div className="mb-6 grid gap-4 rounded-[18px] bg-paper p-4 md:grid-cols-2">
          <div>
            <p className="t-small font-medium text-ink">Electrical arrives</p>
            <Segmented
              className="mt-2"
              label="Electrical arrives"
              value={choices.elecLate ? "late" : "ontime"}
              onChange={(v) => setElec(v === "late")}
              options={[
                { value: "late", label: "Late, as in the story" },
                { value: "ontime", label: "On time" },
              ]}
            />
          </div>
          <div>
            <p className="t-small font-medium text-ink">Production&apos;s first check</p>
            <Segmented
              className="mt-2"
              label="Production's first check"
              value={choices.rejectFirst ? "reject" : "approve"}
              onChange={(v) => setFirst(v === "reject")}
              options={[
                { value: "reject", label: "Rejects, as in the story" },
                { value: "approve", label: "Approves" },
              ]}
            />
          </div>
        </div>

        {/* header: incident facts, stages, clock */}
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <dl
              data-covers="4.2:3 4.2:4 4.2:5 4.2:1"
              className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4"
            >
              {[
                ["Incident", INCIDENT_NO],
                ["Machine and line", "Line 5 Extruder, L5-EX-01"],
                ["Occurred", "Thu 26 Nov 2026, 10:02"],
                ["Detected by", "Machine fault signal"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="t-micro text-ink-3">{k}</dt>
                  <dd className="mt-1 font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Incident stages">
              {STAGES.map((st, i) => {
                const on = i === stageIdx;
                const done = stageIdx > i;
                return (
                  <li
                    key={st.id}
                    aria-current={on ? "step" : undefined}
                    className={
                      "rounded-[14px] border p-3 transition-colors duration-300 " +
                      (on ? "border-[var(--color-pet)] bg-pet-soft" : done ? "border-line-2 bg-card" : "border-dashed border-line bg-card")
                    }
                  >
                    <p className="flex items-center gap-1.5 font-semibold text-ink">
                      {done ? <Icon name="check" size={15} strokeWidth={2.4} className="text-[var(--color-good-ink)]" /> : null}
                      {st.name}
                    </p>
                    <p className="mt-1 t-micro text-ink-3">{st.meaning}</p>
                    <p className="mt-2 t-micro font-semibold text-ink-2">Clock {st.clock.toLowerCase()}</p>
                  </li>
                );
              })}
            </ol>
          </div>

          <div
            data-field="floor"
            data-covers="4.2:6 4.4:8 4.4:9 4.5:7 4.5:8"
            className="flex flex-col justify-between rounded-[20px] p-5 xl:col-span-5"
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">Downtime</p>
              <p className="t-micro text-[var(--fg-3)]">hours : minutes : seconds</p>
            </div>
            <SevenSegment seconds={downtimeMin * 60} tone={tone} className="my-4" />
            <p className="flex items-start gap-2 text-[var(--fg-2)]" aria-live="polite">
              <Icon
                name={s.stage === "closed" ? "check" : "clock"}
                size={17}
                className={"mt-0.5 shrink-0 " + (s.stage === "closed" ? "text-mint" : "")}
              />
              {!started
                ? "Starts by itself the moment the incident is created."
                : s.stage === "closed"
                  ? `Stopped at ${clock(s.closedAt!)}. Total downtime recorded: ${hm(s.closedAt!)}.`
                  : s.stage === "awaiting"
                    ? "Repair is marked complete and the clock is still running. Only production's approval stops it."
                    : `Running since 10:02. Plant time ${clock(now)}.`}
            </p>
          </div>
        </div>

        {/* response and repair */}
        <div className="mt-8 grid gap-6 xl:grid-cols-12">
          <section
            data-covers="4.2:7 4.3:6 4.3:7 4.3:8 4.3:9 4.3:10 4.3:11 4.3:12 4.3:13"
            className="rounded-[18px] border border-line-2 p-5 xl:col-span-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="t-h3 text-ink">Department response</h3>
                <p className="mt-1 t-small text-ink-3">
                  Each department has {LIMIT} minutes from the alert to reach the machine and take an arrival photo.
                </p>
              </div>
              <ToConfirm>Late escalation: HOD at 15 min, plant head at 30 min. To be confirmed with you</ToConfirm>
            </div>
            <ul className="mt-2">
              {DEPTS.map((d) => (
                <span key={d} data-covers={d === "Mechanical" ? "4.3:1" : d === "Electrical" ? "4.3:2" : d === "Production" ? "4.3:3" : "4.3:4"} className="contents">
                  <DeptRow d={d} s={s} now={now} />
                </span>
              ))}
            </ul>
            <p data-covers="4.3:5" className="mt-2 flex items-start gap-2 t-small text-ink-3">
              <Icon name="users" size={16} className="mt-0.5 shrink-0" />
              Other maintenance staff, such as utilities, are added for machines that need them. Who is alerted for which machine is set on the setup page.
            </p>
          </section>

          <section className="flex flex-col rounded-[18px] border border-line-2 p-5 xl:col-span-5" data-covers="4.5:9">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="t-h3 text-ink">Incident history</h3>
              <span className="t-small text-ink-3 t-num">{s.events.length} entries</span>
            </div>
            <p className="mt-1 t-small text-ink-3">Every step, person and time. Nothing can be edited afterwards.</p>
            <ol ref={log} className="mt-4 max-h-[440px] min-h-[200px] flex-1 space-y-1 overflow-y-auto pr-1 scroll-thin">
              {s.events.length === 0 ? (
                <li className="py-10 text-center text-ink-3">Press Play the story to begin at 10:02.</li>
              ) : (
                s.events.map((e, i) => (
                  <li key={i} className={"grid grid-cols-[3.2rem_minmax(0,1fr)] gap-3 rounded-[10px] px-2 py-2 " + (i === s.events.length - 1 && !reduced ? "bg-pet-soft" : "")}>
                    <span className="font-semibold text-ink t-num">{clock(e.t)}</span>
                    <span className="text-[0.93rem] text-ink-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                        {e.dept && e.who !== "Platform" ? (
                          <span className="size-2 rounded-full" style={{ background: DOT[e.dept] }} aria-hidden />
                        ) : null}
                        {e.who}
                      </span>{" "}
                      {e.text}
                    </span>
                  </li>
                ))
              )}
            </ol>
          </section>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-12">
          <section
            data-covers="4.4:1 4.4:2 4.4:3 4.4:4 4.4:5 4.4:6 4.4:7"
            className="rounded-[18px] border border-line-2 p-5 xl:col-span-7"
          >
            <h3 className="t-h3 text-ink">Repair work</h3>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <dt className="t-micro text-ink-3">Maintenance started</dt>
                <dd className="mt-1 font-semibold text-ink">
                  {s.maintStartedAt !== undefined ? `${clock(s.maintStartedAt)}, first team at the machine` : "Not yet"}
                </dd>
              </div>
              <div>
                <dt className="t-micro text-ink-3">Departments complete</dt>
                <dd className="mt-1 font-semibold text-ink t-num">{doneDepts} of 4</dd>
              </div>
              <div>
                <dt className="t-micro text-ink-3">Marked complete</dt>
                <dd className="mt-1 font-semibold text-ink">
                  {s.checkRequestedAt !== undefined ? clock(s.checkRequestedAt) : "Not yet"}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex gap-1.5" aria-hidden>
              {DEPTS.map((d) => (
                <span
                  key={d}
                  className={
                    "h-2 flex-1 rounded-full transition-colors duration-300 " +
                    (s.depts[d].complete !== undefined && !s.depts[d].reopened ? "bg-[var(--color-pet)]" : "bg-paper-2")
                  }
                />
              ))}
            </div>
            <p className="mt-5 t-small font-medium text-ink">Updates by department</p>
            <ul className="mt-2 space-y-2">
              {s.events.filter((e) => ["issue", "repair", "complete", "redo"].includes(e.kind)).length === 0 ? (
                <li className="text-ink-3">Issues found and repairs made appear here, each with its time and department.</li>
              ) : (
                s.events
                  .filter((e) => ["issue", "repair", "complete", "redo"].includes(e.kind))
                  .map((e, i) => (
                    <li key={i} className="flex gap-3 text-[0.95rem]">
                      <span className="w-12 shrink-0 font-semibold text-ink t-num">{clock(e.t)}</span>
                      <span className="text-ink-2">
                        <span className="font-semibold text-ink">{e.who}:</span> {e.text}
                      </span>
                    </li>
                  ))
              )}
            </ul>
            <p className="mt-5 t-small font-medium text-ink">Evidence</p>
            <div data-field="floor" className="mt-2 flex min-h-[96px] flex-wrap gap-3 rounded-[14px] p-3">
              {s.evidence.length === 0 ? (
                <p className="self-center t-small text-[var(--fg-3)]">Arrival photos, repair photos and videos collect here.</p>
              ) : (
                s.evidence.map((e) => <EvidenceTile key={e.label} kind={e.kind} label={e.label} time={clock(e.t)} />)
              )}
            </div>
          </section>

          <section
            data-covers="4.5:1 4.5:2 4.5:3 4.5:4 4.5:5 4.5:6"
            className="rounded-[18px] border border-line-2 p-5 xl:col-span-5"
          >
            <h3 className="t-h3 text-ink">Production check and closure</h3>
            <dl className="mt-4 space-y-3">
              <div className="flex justify-between gap-4 border-b border-line-2 pb-3">
                <dt className="text-ink-2">Check requested</dt>
                <dd className="font-semibold text-ink">{s.checkRequestedAt !== undefined ? clock(s.checkRequestedAt) : "When all teams finish"}</dd>
              </div>
              <div className="border-b border-line-2 pb-3">
                <dt className="text-ink-2">Machine checks</dt>
                <dd className="mt-2 space-y-1.5">
                  {["Runs at set speed", "Output within specification", "Vibration and load normal"].map((c, i) => {
                    const ok = s.stage === "closed" || (s.checks.length > 0 && i < 2);
                    return (
                      <p key={c} className="flex items-center gap-2 text-ink">
                        <Icon name={ok ? "check" : "dot"} size={15} strokeWidth={2.4} className={ok ? "text-[var(--color-good-ink)]" : "text-ink-3"} />
                        {c}
                      </p>
                    );
                  })}
                </dd>
              </div>
              <div className="border-b border-line-2 pb-3">
                <dt className="text-ink-2">Decisions</dt>
                <dd className="mt-2 space-y-1.5">
                  {s.checks.length === 0 ? (
                    <p className="text-ink-3">Approve closes the incident. Reject sends it back to repair with a reason.</p>
                  ) : (
                    s.checks.map((c) => (
                      <p key={c.t} className="flex flex-wrap items-center gap-2">
                        <StatusChip status={c.result === "approved" ? "good" : "critical"}>
                          {c.result === "approved" ? "Approved" : "Rejected"} {clock(c.t)}
                        </StatusChip>
                        {c.result === "rejected" ? (
                          <span className="t-small text-ink-2">Additional maintenance requested: vibration still high</span>
                        ) : null}
                      </p>
                    ))
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-2">Incident closed</dt>
                <dd className="font-semibold text-ink">{s.closedAt !== undefined ? `${clock(s.closedAt)}, ${hm(s.closedAt)} down` : "Only on production's approval"}</dd>
              </div>
            </dl>
          </section>
        </div>
      </AppFrame>

      <div className="mt-[clamp(40px,5vw,72px)]">
        <h3 className="t-h3 text-[var(--fg)]">The same incident on the shop floor</h3>
        <p className="mt-2 max-w-[60ch] text-[var(--fg-2)]">
          Teams work from their phones. When every department is done, the simulator stops and waits for you: approve or reject from the verifier&apos;s phone.
        </p>
        <div className="mt-8 grid gap-10 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1.1fr] xl:items-start">
          <TechPhone s={s} now={now} />
          <VerifierPhone s={s} now={now} pending={waiting} onDecide={(approve) => setFirst(!approve, true)} />
          <div
            data-covers="4.2:1 4.2:2 4.2:8"
            className="rounded-[20px] border border-[var(--rule)] p-6 md:col-span-2 xl:col-span-1"
          >
            <p className="t-h4 text-[var(--fg)]">How a breakdown starts</p>
            <div className="mt-4 space-y-5">
              <div className="flex gap-3">
                <Icon name="signal" size={20} className="mt-0.5 shrink-0 text-[var(--accent-fill)]" />
                <div>
                  <p className="font-semibold text-[var(--fg)]">By itself, from the machine</p>
                  <p className="mt-1 text-[var(--fg-2)]">
                    A fault signal that lasts 60 seconds, outside a planned stop, opens the incident. Depends on what the machines can share.
                  </p>
                  <div className="mt-2">
                    <ToConfirm />
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <Icon name="hand" size={20} className="mt-0.5 shrink-0 text-[var(--accent-fill)]" />
                <div>
                  <p className="font-semibold text-[var(--fg)]">By hand, from a phone</p>
                  <p className="mt-1 text-[var(--fg-2)]">
                    Where a machine has no signal, the operator reports it. The same workflow and clocks follow.
                  </p>
                </div>
              </div>
              <Link
                href="/breakdowns/control-room"
                className="flex items-center justify-between gap-3 rounded-[14px] bg-[var(--surface)] p-4 font-semibold text-[var(--fg)] no-underline"
              >
                <span className="flex items-center gap-2">
                  <Icon name="alert" size={18} />
                  Every open incident in one place
                </span>
                <Icon name="arrowRight" size={18} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
