import type { IconName } from "@/components/ui/Icon";
import type { RoleId } from "./roles";

/**
 * Every page of the demo, in tour order. One page per flow (or small group of
 * flows) from docs/flows/flow_basic.md. `prev` and `next` at the foot of each
 * page follow this order.
 */
export type PageInfo = {
  href: string;
  title: string;
  /** short name for tabs and the tour */
  short: string;
  /** one line, plain words */
  line: string;
  flows: string[];
  icon: IconName;
  /** clauses of the brief this page answers (for the coverage page only) */
  clauses: string[];
};

export const PAGES: PageInfo[] = [
  {
    href: "/",
    title: "Overview",
    short: "Overview",
    line: "What the platform is and what it sets out to do.",
    flows: [],
    icon: "layers",
    clauses: ["1", "2"],
  },
  {
    href: "/how-it-works",
    title: "How the data gets in",
    short: "How it works",
    line: "Dynamics 365 and the machines feed one platform. Nothing is written back.",
    flows: ["F3", "F4", "F14"],
    icon: "database",
    clauses: ["6", "7"],
  },
  {
    href: "/dashboards",
    title: "Executive daily MIS",
    short: "Executive MIS",
    line: "The health of the PET Chips business on one screen, every morning.",
    flows: ["F10"],
    icon: "chart",
    clauses: ["3", "3.1"],
  },
  {
    href: "/dashboards/production",
    title: "Production and yield",
    short: "Production",
    line: "What each line made, how well it used its capacity, and what was lost.",
    flows: ["F5"],
    icon: "factory",
    clauses: ["3.2"],
  },
  {
    href: "/dashboards/inventory",
    title: "Inventory",
    short: "Inventory",
    line: "What stock exists, what is free, what is getting old, and how long raw material lasts.",
    flows: ["F6"],
    icon: "box",
    clauses: ["3.5"],
  },
  {
    href: "/dashboards/contracts",
    title: "Contracts and free stock",
    short: "Contracts",
    line: "Before promising a customer, see exactly how much is free to sell.",
    flows: ["F7"],
    icon: "file",
    clauses: ["3.3"],
  },
  {
    href: "/dashboards/sales",
    title: "Sales performance",
    short: "Sales",
    line: "What was sold, to whom, and which customers carry the business.",
    flows: ["F8"],
    icon: "trend",
    clauses: ["3.3"],
  },
  {
    href: "/dashboards/dispatch",
    title: "Dispatch and logistics",
    short: "Dispatch",
    line: "What left the plant, for whom, to where, on which truck and at what freight.",
    flows: ["F9"],
    icon: "truck",
    clauses: ["3.4"],
  },
  {
    href: "/dashboards/reports",
    title: "Reports and export",
    short: "Reports",
    line: "From any number, reach the records behind it and take them away as a file.",
    flows: ["F11"],
    icon: "download",
    clauses: ["3.6"],
  },
  {
    href: "/breakdowns",
    title: "A breakdown, start to finish",
    short: "Breakdown story",
    line: "From the moment a machine stops to the moment production confirms it runs.",
    flows: ["F12"],
    icon: "wrench",
    clauses: ["4", "4.2", "4.3", "4.4", "4.5"],
  },
  {
    href: "/breakdowns/control-room",
    title: "Maintenance control room",
    short: "Control room",
    line: "Which machines are down, who has responded, and which departments are slow.",
    flows: ["F13"],
    icon: "alert",
    clauses: ["4.6"],
  },
  {
    href: "/access",
    title: "Who sees what",
    short: "Access",
    line: "Each person sees only what their role allows. Prices stay restricted.",
    flows: ["F2"],
    icon: "shield",
    clauses: ["5", "10"],
  },
  {
    href: "/setup",
    title: "Setting up a plant",
    short: "Setup",
    line: "The plant is described to the platform once, through simple forms.",
    flows: ["F1"],
    icon: "settings",
    clauses: ["4.1"],
  },
  {
    href: "/growth",
    title: "Built to grow",
    short: "Growth",
    line: "The same platform extends to new plants, divisions and modules by configuration.",
    flows: ["F15"],
    icon: "globe",
    clauses: ["8", "8.1", "8.2", "8.3", "8.4", "9"],
  },
  {
    href: "/plan",
    title: "How we get there",
    short: "Next steps",
    line: "Seven stages, what discovery needs, and what is in and out of scope.",
    flows: [],
    icon: "calendar",
    clauses: ["11", "12", "13", "14"],
  },
];

export const PAGE_BY_HREF = Object.fromEntries(PAGES.map((p) => [p.href, p])) as Record<string, PageInfo>;

/** The main nav: five places, plus the call to action. */
export const NAV: { href: string; label: string; match: string[] }[] = [
  { href: "/how-it-works", label: "How it works", match: ["/how-it-works"] },
  { href: "/dashboards", label: "Dashboards", match: ["/dashboards"] },
  { href: "/breakdowns", label: "Breakdowns", match: ["/breakdowns"] },
  { href: "/access", label: "Access and setup", match: ["/access", "/setup"] },
  { href: "/growth", label: "Growth", match: ["/growth"] },
];

/** The dashboard pages, with the module each one needs in the access matrix. */
export const DASH_PAGES: { href: string; short: string; icon: IconName; module: string }[] = [
  { href: "/dashboards", short: "Executive MIS", icon: "chart", module: "executive" },
  { href: "/dashboards/production", short: "Production", icon: "factory", module: "production" },
  { href: "/dashboards/inventory", short: "Inventory", icon: "box", module: "inventory" },
  { href: "/dashboards/contracts", short: "Contracts", icon: "file", module: "sales" },
  { href: "/dashboards/sales", short: "Sales", icon: "trend", module: "sales" },
  { href: "/dashboards/dispatch", short: "Dispatch", icon: "truck", module: "dispatch" },
  { href: "/dashboards/reports", short: "Reports", icon: "download", module: "reports" },
];

/**
 * Who may open which dashboard page, as in the flow doc's F2 table (assumed;
 * the final matrix is agreed in discovery).
 */
export const OPENS: Record<RoleId, string[]> = {
  leadership: DASH_PAGES.map((d) => d.href),
  finance: ["/dashboards", "/dashboards/inventory", "/dashboards/contracts", "/dashboards/sales", "/dashboards/dispatch", "/dashboards/reports"],
  plantHead: ["/dashboards", "/dashboards/production", "/dashboards/inventory", "/dashboards/dispatch", "/dashboards/reports"],
  production: ["/dashboards/production", "/dashboards/inventory", "/dashboards/reports"],
  sales: ["/dashboards/contracts", "/dashboards/sales", "/dashboards/inventory", "/dashboards/dispatch", "/dashboards/reports"],
  maintenance: [],
  admin: [],
};

/** Whether the role sees prices and money values (F2). Sales: authorised users. */
export const SEES_VALUES: Record<RoleId, boolean> = {
  leadership: true,
  finance: true,
  plantHead: false,
  production: false,
  sales: true,
  maintenance: false,
  admin: false,
};

export function prevNext(href: string): { prev?: PageInfo; next?: PageInfo } {
  const i = PAGES.findIndex((p) => p.href === href);
  return { prev: i > 0 ? PAGES[i - 1] : undefined, next: i >= 0 && i < PAGES.length - 1 ? PAGES[i + 1] : undefined };
}
