import { DEPT_PERFORMANCE, MAINT_MONTH } from "@/content/sample";

/**
 * Sample breakdown history for November 2026, for the control room. Built to
 * agree with MAINT_MONTH and DEPT_PERFORMANCE: 18 resolved incidents, 1,890
 * minutes of downtime, 72 required responses of which 9 were late
 * (Mechanical 1, Electrical 5, Quality 3).
 */

export type Incident = {
  no: string;
  date: string;
  week: number;
  machine: string;
  line: string;
  downtime: number;
  cause: string;
};

export const INCIDENTS: Incident[] = [
  { no: "BD-2611-001", date: "02 Nov", week: 1, machine: "Pelletiser", line: "Line 2", downtime: 150, cause: "Cutter blade chipped" },
  { no: "BD-2611-002", date: "03 Nov", week: 1, machine: "Extruder", line: "Line 5", downtime: 95, cause: "Heater band failed" },
  { no: "BD-2611-003", date: "04 Nov", week: 1, machine: "Crystalliser", line: "Line 3", downtime: 120, cause: "Agitator bearing noise" },
  { no: "BD-2611-004", date: "05 Nov", week: 1, machine: "Extruder", line: "Line 1", downtime: 60, cause: "Screen changer jam" },
  { no: "BD-2611-005", date: "06 Nov", week: 1, machine: "Pelletiser", line: "Line 2", downtime: 135, cause: "Water pump tripped" },
  { no: "BD-2611-006", date: "07 Nov", week: 1, machine: "SSP reactor", line: "Line 4", downtime: 80, cause: "Nitrogen valve stuck" },
  { no: "BD-2611-007", date: "09 Nov", week: 2, machine: "Extruder", line: "Line 5", downtime: 110, cause: "Gearbox oil leak" },
  { no: "BD-2611-008", date: "11 Nov", week: 2, machine: "Crystalliser", line: "Line 3", downtime: 90, cause: "Temperature sensor fault" },
  { no: "BD-2611-009", date: "12 Nov", week: 2, machine: "Pelletiser", line: "Line 2", downtime: 145, cause: "Die plate blocked" },
  { no: "BD-2611-010", date: "13 Nov", week: 2, machine: "Dryer", line: "Line 1", downtime: 45, cause: "Blower belt slipped" },
  { no: "BD-2611-011", date: "15 Nov", week: 3, machine: "Extruder", line: "Line 5", downtime: 125, cause: "Drive tripped on overload" },
  { no: "BD-2611-012", date: "16 Nov", week: 3, machine: "SSP reactor", line: "Line 4", downtime: 100, cause: "Level sensor fault" },
  { no: "BD-2611-013", date: "18 Nov", week: 3, machine: "Pelletiser", line: "Line 2", downtime: 120, cause: "Cutter motor overheated" },
  { no: "BD-2611-014", date: "19 Nov", week: 3, machine: "Crystalliser", line: "Line 3", downtime: 85, cause: "Rotary valve jammed" },
  { no: "BD-2611-015", date: "20 Nov", week: 3, machine: "Extruder", line: "Line 1", downtime: 70, cause: "Melt pump seal leak" },
  { no: "BD-2611-016", date: "22 Nov", week: 4, machine: "Extruder", line: "Line 5", downtime: 140, cause: "Coupling misaligned" },
  { no: "BD-2611-017", date: "23 Nov", week: 4, machine: "Pelletiser", line: "Line 2", downtime: 130, cause: "Water temperature high" },
  { no: "BD-2611-018", date: "25 Nov", week: 4, machine: "SSP reactor", line: "Line 4", downtime: 90, cause: "Discharge valve fault" },
];

export const WEEKS = ["1 to 7 Nov", "8 to 14 Nov", "15 to 21 Nov", "22 to 26 Nov"];

export type LateResponse = { no: string; date: string; machine: string; dept: string; took: number };

export const LATE: LateResponse[] = [
  { no: "BD-2611-009", date: "12 Nov", machine: "Line 2 Pelletiser", dept: "Mechanical", took: 19 },
  { no: "BD-2611-001", date: "02 Nov", machine: "Line 2 Pelletiser", dept: "Electrical", took: 22 },
  { no: "BD-2611-005", date: "06 Nov", machine: "Line 2 Pelletiser", dept: "Electrical", took: 18 },
  { no: "BD-2611-009", date: "12 Nov", machine: "Line 2 Pelletiser", dept: "Electrical", took: 21 },
  { no: "BD-2611-013", date: "18 Nov", machine: "Line 2 Pelletiser", dept: "Electrical", took: 17 },
  { no: "BD-2611-016", date: "22 Nov", machine: "Line 5 Extruder", dept: "Electrical", took: 24 },
  { no: "BD-2611-003", date: "04 Nov", machine: "Line 3 Crystalliser", dept: "Quality", took: 20 },
  { no: "BD-2611-011", date: "15 Nov", machine: "Line 5 Extruder", dept: "Quality", took: 16 },
  { no: "BD-2611-017", date: "23 Nov", machine: "Line 2 Pelletiser", dept: "Quality", took: 18 },
];

export const machineName = (i: Pick<Incident, "line" | "machine">) => `${i.line} ${i.machine}`;

export function byMachine() {
  const m = new Map<string, { name: string; count: number; downtime: number }>();
  for (const i of INCIDENTS) {
    const k = machineName(i);
    const cur = m.get(k) ?? { name: k, count: 0, downtime: 0 };
    cur.count += 1;
    cur.downtime += i.downtime;
    m.set(k, cur);
  }
  return [...m.values()].sort((a, b) => b.downtime - a.downtime);
}

export function byWeek() {
  return WEEKS.map((label, w) => {
    const list = INCIDENTS.filter((i) => i.week === w + 1);
    return { label, count: list.length, downtime: list.reduce((a, i) => a + i.downtime, 0) };
  });
}

/* the sample must agree with the shared month figures */
const total = INCIDENTS.reduce((a, i) => a + i.downtime, 0);
const lateTotal = DEPT_PERFORMANCE.reduce((a, d) => a + d.late, 0);
if (
  process.env.NODE_ENV !== "production" &&
  (INCIDENTS.length !== MAINT_MONTH.resolved ||
    total !== MAINT_MONTH.totalDowntimeMin ||
    LATE.length !== MAINT_MONTH.late ||
    lateTotal !== MAINT_MONTH.late ||
    DEPT_PERFORMANCE.some((d) => LATE.filter((l) => l.dept === d.dept).length !== d.late))
) {
  console.warn("Breakdown history sample does not agree with MAINT_MONTH or DEPT_PERFORMANCE");
}
