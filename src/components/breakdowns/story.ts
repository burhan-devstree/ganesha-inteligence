/**
 * The Line 5 extruder breakdown from docs/flows/flow_basic.md (F12), as a
 * script. Times are minutes after the fault began at 10:02. The default story
 * (Electrical late, Production rejects once) ends at 12:30 with 2 h 28 min of
 * downtime, exactly as the doc's table.
 *
 * Two choices change it:
 * - Electrical on time: arrives 10:12, not 10:21. Mechanical needs Electrical
 *   to isolate the drive before opening the coupling, so the repair after that
 *   point moves 9 minutes earlier.
 * - Production approves at the first check: no second repair round.
 */

export type Dept = "Mechanical" | "Electrical" | "Production" | "Quality";
export const DEPTS: Dept[] = ["Mechanical", "Electrical", "Production", "Quality"];
export type Who = Dept | "Machine" | "Platform";

export type Kind =
  | "fault"
  | "incident"
  | "ack"
  | "arrive"
  | "remind"
  | "late"
  | "issue"
  | "repair"
  | "complete"
  | "maintDone"
  | "reject"
  | "redo"
  | "approve";

export type Media = { kind: "photo" | "video"; label: string };

export type Ev = {
  t: number;
  who: Who;
  kind: Kind;
  text: string;
  dept?: Dept;
  media?: Media[];
};

export type Choices = { elecLate: boolean; rejectFirst: boolean };
export const DEFAULT_CHOICES: Choices = { elecLate: true, rejectFirst: true };

export const START_MIN = 10 * 60 + 2;
export const NOTIFY_T = 1;
export const LIMIT = 15;
export const INCIDENT_NO = "BD-2611-020";

const pad = (n: number) => String(n).padStart(2, "0");

/** plant clock time for t minutes after 10:02 */
export function clock(t: number): string {
  const m = START_MIN + Math.floor(t);
  return `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
}

export function hms(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

/** "2 h 28 min" */
export function hm(min: number): string {
  const m = Math.round(min);
  const h = Math.floor(m / 60);
  return h ? `${h} h ${m % 60} min` : `${m} min`;
}

export function buildStory({ elecLate, rejectFirst }: Choices): Ev[] {
  const d = elecLate ? 0 : -9;
  const ev: Ev[] = [
    { t: 0, who: "Machine", kind: "fault", text: "Fault signal begins on Line 5 Extruder." },
    {
      t: 1,
      who: "Platform",
      kind: "incident",
      text: `The fault has lasted 60 seconds. Incident ${INCIDENT_NO} created. Four departments notified, each due at the machine by 10:18.`,
    },
    { t: 1, who: "Production", dept: "Production", kind: "ack", text: "Acknowledges the alert." },
    { t: 2, who: "Mechanical", dept: "Mechanical", kind: "ack", text: "Acknowledges the alert." },
    {
      t: 3,
      who: "Production",
      dept: "Production",
      kind: "arrive",
      text: "Arrives and takes the arrival photo. Response 2 min, on time. The incident is now in progress.",
      media: [{ kind: "photo", label: "Production arrival" }],
    },
    { t: 4, who: "Electrical", dept: "Electrical", kind: "ack", text: "Acknowledges the alert." },
    { t: 5, who: "Quality", dept: "Quality", kind: "ack", text: "Acknowledges the alert." },
    {
      t: 9,
      who: "Mechanical",
      dept: "Mechanical",
      kind: "arrive",
      text: "Arrives and takes the arrival photo. Response 8 min, on time.",
      media: [{ kind: "photo", label: "Mechanical arrival" }],
    },
  ];

  if (elecLate) {
    ev.push(
      { t: 11, who: "Platform", dept: "Electrical", kind: "remind", text: "Reminder to Electrical: 5 minutes left." },
      {
        t: 13,
        who: "Quality",
        dept: "Quality",
        kind: "arrive",
        text: "Arrives and takes the arrival photo. Response 12 min, on time.",
        media: [{ kind: "photo", label: "Quality arrival" }],
      },
      {
        t: 16,
        who: "Platform",
        dept: "Electrical",
        kind: "late",
        text: "Electrical has not arrived. Marked late. Electrical HOD alerted.",
      },
      {
        t: 19,
        who: "Electrical",
        dept: "Electrical",
        kind: "arrive",
        text: "Arrives and takes the arrival photo. Response 18 min, late by 3 min.",
        media: [{ kind: "photo", label: "Electrical arrival" }],
      },
    );
  } else {
    ev.push(
      {
        t: 10,
        who: "Electrical",
        dept: "Electrical",
        kind: "arrive",
        text: "Arrives and takes the arrival photo. Response 9 min, on time. Isolates the drive for Mechanical.",
        media: [{ kind: "photo", label: "Electrical arrival" }],
      },
      {
        t: 13,
        who: "Quality",
        dept: "Quality",
        kind: "arrive",
        text: "Arrives and takes the arrival photo. Response 12 min, on time.",
        media: [{ kind: "photo", label: "Quality arrival" }],
      },
    );
  }

  ev.push(
    {
      t: 23 + d,
      who: "Mechanical",
      dept: "Mechanical",
      kind: "issue",
      text: "Issue found: gearbox coupling worn.",
      media: [{ kind: "photo", label: "Worn coupling" }],
    },
    {
      t: 38 + d,
      who: "Electrical",
      dept: "Electrical",
      kind: "issue",
      text: "Issue found: motor overload relay tripped. Relay reset.",
    },
    {
      t: 88 + d,
      who: "Mechanical",
      dept: "Mechanical",
      kind: "repair",
      text: "Coupling replaced. Photo and short video added.",
      media: [
        { kind: "photo", label: "New coupling" },
        { kind: "video", label: "Test run" },
      ],
    },
    { t: 93 + d, who: "Electrical", dept: "Electrical", kind: "complete", text: "Marks work complete." },
    { t: 98 + d, who: "Mechanical", dept: "Mechanical", kind: "complete", text: "Marks work complete." },
    { t: 100 + d, who: "Quality", dept: "Quality", kind: "complete", text: "Marks work complete." },
    {
      t: 103 + d,
      who: "Production",
      dept: "Production",
      kind: "maintDone",
      text: "Marks work complete. Production is asked to check the machine. The downtime clock keeps running.",
    },
  );

  if (rejectFirst) {
    ev.push(
      {
        t: 113 + d,
        who: "Production",
        dept: "Production",
        kind: "reject",
        text: "Runs the machine. Rejects: vibration still high. Sent back to Mechanical.",
      },
      {
        t: 138 + d,
        who: "Mechanical",
        dept: "Mechanical",
        kind: "redo",
        text: "Shaft realigned. Marks work complete. Production is asked to check again.",
        media: [{ kind: "photo", label: "Shaft alignment" }],
      },
      {
        t: 148 + d,
        who: "Production",
        dept: "Production",
        kind: "approve",
        text: "Runs the machine. Approves. Incident closed and the clock stops.",
      },
    );
  } else {
    ev.push({
      t: 113 + d,
      who: "Production",
      dept: "Production",
      kind: "approve",
      text: "Runs the machine. Approves. Incident closed and the clock stops.",
    });
  }
  return ev.map((e, i) => ({ e, i })).sort((a, b) => a.e.t - b.e.t || a.i - b.i).map((x) => x.e);
}

/** the time of the first check, where the approve or reject choice applies */
export function firstCheckAt(c: Choices): number {
  return 113 + (c.elecLate ? 0 : -9);
}
/** the point where the Electrical choice first shows */
export const ELEC_PIVOT = 10;

export type Stage = "none" | "open" | "progress" | "awaiting" | "closed";

export type DeptState = {
  ack?: number;
  arrived?: number;
  reminded: boolean;
  late: boolean;
  issueAt?: number;
  complete?: number;
  /** sent back after a rejection, and not yet complete again */
  reopened: boolean;
};

export type State = {
  stage: Stage;
  closedAt?: number;
  maintStartedAt?: number;
  checkRequestedAt?: number;
  checks: { t: number; result: "approved" | "rejected" }[];
  depts: Record<Dept, DeptState>;
  events: Ev[];
  evidence: (Media & { t: number; dept?: Dept })[];
};

export function derive(story: Ev[], now: number, started: boolean): State {
  const depts = Object.fromEntries(DEPTS.map((d) => [d, { reminded: false, late: false, reopened: false }])) as Record<
    Dept,
    DeptState
  >;
  const s: State = { stage: "none", checks: [], depts, events: [], evidence: [] };
  if (!started) return s;
  for (const e of story) {
    if (e.t > now) break;
    s.events.push(e);
    for (const m of e.media ?? []) s.evidence.push({ ...m, t: e.t, dept: e.dept });
    const ds = e.dept ? depts[e.dept] : undefined;
    switch (e.kind) {
      case "incident":
        s.stage = "open";
        break;
      case "ack":
        ds!.ack = e.t;
        break;
      case "arrive":
        ds!.arrived = e.t;
        if (e.t - NOTIFY_T > LIMIT) ds!.late = true;
        if (s.stage === "open") {
          s.stage = "progress";
          s.maintStartedAt = e.t;
        }
        break;
      case "remind":
        ds!.reminded = true;
        break;
      case "late":
        ds!.late = true;
        break;
      case "issue":
        ds!.issueAt = e.t;
        break;
      case "complete":
        ds!.complete = e.t;
        break;
      case "maintDone":
        ds!.complete = e.t;
        s.stage = "awaiting";
        s.checkRequestedAt = e.t;
        break;
      case "reject":
        s.checks.push({ t: e.t, result: "rejected" });
        s.stage = "progress";
        depts.Mechanical.reopened = true;
        break;
      case "redo":
        depts.Mechanical.reopened = false;
        depts.Mechanical.complete = e.t;
        s.stage = "awaiting";
        s.checkRequestedAt = e.t;
        break;
      case "approve":
        s.checks.push({ t: e.t, result: "approved" });
        s.stage = "closed";
        s.closedAt = e.t;
        break;
    }
  }
  return s;
}

export const STAGES: { id: Exclude<Stage, "none">; name: string; meaning: string; clock: string }[] = [
  { id: "open", name: "Open", meaning: "Reported; waiting for the first team to arrive", clock: "Running" },
  { id: "progress", name: "In progress", meaning: "At least one team is at the machine", clock: "Running" },
  { id: "awaiting", name: "Awaiting verification", meaning: "Repair done; production is checking", clock: "Running" },
  { id: "closed", name: "Closed", meaning: "Production approved", clock: "Stopped" },
];
