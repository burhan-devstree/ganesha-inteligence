export { ColumnChart, type ColumnDatum } from "./ColumnChart";
export { LineChart, type LineSeries } from "./LineChart";
export { BarList, SegmentedBar, Meter, Sparkline, type BarDatum, type Part } from "./Bars";
export { StatTile, type Delta } from "./StatTile";
export * from "./format";

/**
 * Chart colours. Validated with the dataviz palette checker:
 * grades on a white surface (adjacent pairs), departments on the floor (all pairs).
 * Orange sits under 3:1 on white, so grade charts always print labels and a legend.
 */
export const SERIES = {
  primary: "var(--color-pet)",
  grade1: "#027a3a",
  grade2: "#257de0",
  reprocessed: "#f47230",
  neutral: "color-mix(in oklab, var(--fg) 28%, transparent)",
} as const;

export const DEPT_COLOR = {
  mechanical: "var(--color-dept-mech)",
  electrical: "var(--color-dept-elec)",
  production: "var(--color-dept-prod)",
  quality: "var(--color-dept-qual)",
} as const;
