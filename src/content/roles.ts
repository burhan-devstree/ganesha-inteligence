/**
 * Brief clause 5. The matrix is indicative: the brief says the final access
 * permission matrix is defined during discovery, and the page says so too.
 */

export type RoleId =
  | "leadership"
  | "finance"
  | "plantHead"
  | "production"
  | "sales"
  | "maintenance"
  | "admin";

export type DashId =
  | "executive"
  | "production"
  | "sales"
  | "dispatch"
  | "inventory"
  | "reports";

export type Access = "full" | "limited" | "none";

export type ModuleId =
  | "executive"
  | "production"
  | "sales"
  | "pricing"
  | "dispatch"
  | "inventory"
  | "valuation"
  | "reports"
  | "incidents"
  | "verification"
  | "maintDashboard"
  | "admin";

export const MODULES: { id: ModuleId; name: string; clause: string }[] = [
  { id: "executive", name: "Executive summary and daily MIS", clause: "3.1" },
  { id: "production", name: "Production and yield", clause: "3.2" },
  { id: "sales", name: "Sales and contracts", clause: "3.3" },
  { id: "pricing", name: "Contract and spot pricing", clause: "3.3" },
  { id: "dispatch", name: "Dispatch and logistics", clause: "3.4" },
  { id: "inventory", name: "Inventory", clause: "3.5" },
  { id: "valuation", name: "Inventory valuation", clause: "3.5" },
  { id: "reports", name: "Reports and export", clause: "3.6" },
  { id: "incidents", name: "Breakdown incidents", clause: "4.2" },
  { id: "verification", name: "Production verification", clause: "4.5" },
  { id: "maintDashboard", name: "Maintenance dashboard", clause: "4.6" },
  { id: "admin", name: "Users, roles and configuration", clause: "4.1" },
];

export type Role = {
  id: RoleId;
  /** as named in the brief */
  name: string;
  short: string;
  /** the brief's own access sentence */
  access: string;
  /** what "limited" means for this role, shown beside the matrix */
  limitNote?: string;
  matrix: Record<ModuleId, Access>;
  /** the point in clause 5 this role answers */
  point: string;
};

const none: Record<ModuleId, Access> = {
  executive: "none",
  production: "none",
  sales: "none",
  pricing: "none",
  dispatch: "none",
  inventory: "none",
  valuation: "none",
  reports: "none",
  incidents: "none",
  verification: "none",
  maintDashboard: "none",
  admin: "none",
};

export const ROLES: Role[] = [
  {
    id: "leadership",
    name: "Promoters, Directors and CEO",
    short: "Director or CEO",
    access:
      "Consolidated business performance, production, sales, inventory and management MIS information.",
    point: "5:2",
    matrix: {
      ...none,
      executive: "full",
      production: "full",
      sales: "full",
      pricing: "full",
      dispatch: "full",
      inventory: "full",
      valuation: "full",
      reports: "full",
      incidents: "limited",
      maintDashboard: "full",
    },
    limitNote: "Breakdown incidents are view only.",
  },
  {
    id: "finance",
    name: "CFO and Finance Management",
    short: "CFO or finance",
    access:
      "Authorised commercial information, contract pricing, spot pricing, dispatch values, inventory valuation and relevant financial indicators.",
    point: "5:3",
    matrix: {
      ...none,
      executive: "full",
      sales: "full",
      pricing: "full",
      dispatch: "full",
      inventory: "limited",
      valuation: "full",
      reports: "full",
    },
    limitNote: "Inventory opens on value and ageing, not on lot operations.",
  },
  {
    id: "plantHead",
    name: "Plant Heads",
    short: "Plant head",
    access:
      "Manufacturing performance, production lines, inventory, machinery breakdowns and departmental activities.",
    point: "5:4",
    matrix: {
      ...none,
      executive: "limited",
      production: "full",
      dispatch: "limited",
      inventory: "full",
      reports: "full",
      incidents: "full",
      verification: "full",
      maintDashboard: "full",
    },
    limitNote: "Summary and dispatch show quantities, with pricing and value hidden.",
  },
  {
    id: "production",
    name: "Production Managers and Shift Supervisors",
    short: "Production manager or shift supervisor",
    access:
      "Assigned production lines, production output, yield, capacity utilisation, grade mix and production verification activities.",
    point: "5:5",
    matrix: {
      ...none,
      production: "limited",
      reports: "limited",
      incidents: "limited",
      verification: "full",
    },
    limitNote: "Production, reports and incidents are limited to the lines assigned to the user.",
  },
  {
    id: "sales",
    name: "Sales and Product Managers",
    short: "Sales or product manager",
    access:
      "Sales performance, customer contracts, available inventory, dispatch information and authorised pricing information.",
    point: "5:6",
    matrix: {
      ...none,
      sales: "full",
      pricing: "limited",
      dispatch: "full",
      inventory: "limited",
      reports: "limited",
    },
    limitNote: "Pricing is shown only where authorised. Inventory shows available and committed stock.",
  },
  {
    id: "maintenance",
    name: "Department HODs and Maintenance Teams",
    short: "Department HOD or maintenance",
    access:
      "Assigned breakdown incidents, maintenance activities, response tracking and departmental performance.",
    point: "5:7",
    matrix: {
      ...none,
      incidents: "limited",
      maintDashboard: "limited",
    },
    limitNote: "Incidents and performance are limited to the user's own department.",
  },
  {
    id: "admin",
    name: "System Administrator",
    short: "System administrator",
    access:
      "Management of users, roles, permissions, departments, manufacturing locations and platform configurations.",
    point: "5:8",
    matrix: {
      ...none,
      admin: "full",
    },
    limitNote: "Administers access without needing to see commercial figures.",
  },
];

export const ROLE_BY_ID = Object.fromEntries(ROLES.map((r) => [r.id, r])) as Record<
  RoleId,
  Role
>;

export const DASHBOARDS: { id: DashId; name: string; clause: string; module: ModuleId }[] = [
  { id: "executive", name: "Executive summary", clause: "3.1", module: "executive" },
  { id: "production", name: "Production and yield", clause: "3.2", module: "production" },
  { id: "sales", name: "Sales and contracts", clause: "3.3", module: "sales" },
  { id: "dispatch", name: "Dispatch and logistics", clause: "3.4", module: "dispatch" },
  { id: "inventory", name: "Inventory", clause: "3.5", module: "inventory" },
  { id: "reports", name: "Reports", clause: "3.6", module: "reports" },
];

export function canSee(role: RoleId, module: ModuleId): Access {
  return ROLE_BY_ID[role].matrix[module];
}

/** Sensitive commercial figures: prices and rupee values. */
export function canSeePricing(role: RoleId): boolean {
  return ROLE_BY_ID[role].matrix.pricing !== "none";
}
