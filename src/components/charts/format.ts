/** Number formatting for the product frames. Indian grouping throughout. */

const inGroup = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function num(n: number, digits = 0): string {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

/** metric tonnes */
export function mt(n: number, digits = 1): string {
  return `${num(n, digits)} MT`;
}

export function kg(n: number): string {
  return `${inGroup.format(n)} kg`;
}

export function pct(n: number, digits = 1): string {
  return `${num(n, digits)}%`;
}

/** rupees, in full with Indian grouping */
export function inr(n: number): string {
  return `₹${inGroup.format(Math.round(n))}`;
}

/** rupees expressed in crores: 1 Cr = 1,00,00,000 */
export function crore(n: number, digits = 2): string {
  return `₹${num(n / 1e7, digits)} Cr`;
}

export function perKg(n: number): string {
  return `₹${num(n, 2)}/kg`;
}

/** A clean axis: a top value at or above `max` and the step between ticks. */
export function niceScale(max: number, ticks = 4): { top: number; step: number; values: number[] } {
  if (max <= 0) return { top: 1, step: 1, values: [0, 1] };
  const rough = max / ticks;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const unit = rough / pow;
  const step = (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) * pow;
  const top = Math.ceil(max / step) * step;
  const values: number[] = [];
  for (let v = 0; v <= top + step / 2; v += step) values.push(Number(v.toFixed(6)));
  return { top, step, values };
}

export function axisLabel(v: number): string {
  if (Math.abs(v) >= 1000) return inGroup.format(v);
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}
