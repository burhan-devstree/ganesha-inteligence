import { hms } from "./story";

/**
 * The downtime clock: HH:MM:SS as drawn seven-segment digits, the way a line's
 * andon board shows it. Unlit segments stay faintly visible.
 */

const W = 40;
const H = 72;
const T = 7;
const G = 1.3;

function h(cy: number): string {
  const x0 = T / 2 + G;
  const x1 = W - T / 2 - G;
  return `${x0},${cy} ${x0 + T / 2},${cy - T / 2} ${x1 - T / 2},${cy - T / 2} ${x1},${cy} ${x1 - T / 2},${cy + T / 2} ${x0 + T / 2},${cy + T / 2}`;
}

function v(cx: number, y0: number, y1: number): string {
  return `${cx},${y0} ${cx + T / 2},${y0 + T / 2} ${cx + T / 2},${y1 - T / 2} ${cx},${y1} ${cx - T / 2},${y1 - T / 2} ${cx - T / 2},${y0 + T / 2}`;
}

const SEGMENTS: Record<string, string> = {
  a: h(T / 2),
  g: h(H / 2),
  d: h(H - T / 2),
  f: v(T / 2, T / 2 + G, H / 2 - G),
  b: v(W - T / 2, T / 2 + G, H / 2 - G),
  e: v(T / 2, H / 2 + G, H - T / 2 - G),
  c: v(W - T / 2, H / 2 + G, H - T / 2 - G),
};

const DIGITS: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abged",
  "3": "abgcd",
  "4": "fgbc",
  "5": "afgcd",
  "6": "afgedc",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
};

const GAP = 8;
const COLON = 22;
const WIDTH = 6 * W + 3 * GAP + 2 * COLON;

export type ClockTone = "idle" | "down" | "closed";

const LIT: Record<ClockTone, string> = {
  idle: "var(--fg-3)",
  down: "var(--color-critical)",
  closed: "var(--color-mint)",
};

export function SevenSegment({
  seconds,
  tone,
  className = "",
}: {
  seconds: number;
  tone: ClockTone;
  className?: string;
}) {
  const text = hms(seconds);
  const lit = LIT[tone];
  const unlit = "rgb(255 255 255 / 0.06)";
  const cells: { x: number; char: string; key: string }[] = [];
  let x = 0;
  text.split("").forEach((char, i) => {
    cells.push({ x, char, key: `${i}` });
    if (char === ":") x += COLON;
    else x += W + (text[i + 1] === ":" || i === text.length - 1 ? 0 : GAP);
  });

  return (
    <div role="timer" aria-live="off" aria-label={`Downtime ${text}`} className={className}>
      <svg
        viewBox={`-9 0 ${WIDTH + 10} ${H}`}
        className="block h-auto w-full"
        aria-hidden
        focusable="false"
      >
        <g transform="skewX(-6)">
          {cells.map(({ x: cx, char, key }) =>
            char === ":" ? (
              <g key={key} transform={`translate(${cx} 0)`} fill={lit}>
                <rect x={COLON / 2 - T / 2} y={H * 0.3 - T / 2} width={T} height={T} rx={1.5} />
                <rect x={COLON / 2 - T / 2} y={H * 0.7 - T / 2} width={T} height={T} rx={1.5} />
              </g>
            ) : (
              <g key={key} transform={`translate(${cx} 0)`}>
                {Object.entries(SEGMENTS).map(([name, points]) => (
                  <polygon
                    key={name}
                    points={points}
                    fill={DIGITS[char]?.includes(name) ? lit : unlit}
                  />
                ))}
              </g>
            ),
          )}
        </g>
      </svg>
    </div>
  );
}
