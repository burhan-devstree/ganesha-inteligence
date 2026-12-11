"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, seeded } from "@/lib/motion";

export type StackLine = { name: string; value: number; capacity: number };

const TONE = ["#a6e37f", "#86bdf6", "#f5a26b"] as const; // Grade 1, Grade 2, reprocessed
const GRADE_SPLIT = [0.86, 0.96]; // cumulative share: Grade 1, then Grade 2, rest reprocessed

type Chip = {
  col: number;
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  rot: number;
  delay: number;
  tone: 0 | 1 | 2;
  jitter: number;
  drift: number;
};

type Geom = {
  w: number;
  h: number;
  colX: number[];
  colW: number;
  capY: number[];
  topY: number[];
};

const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function rounded(ctx: CanvasRenderingContext2D, w: number, h: number, r: number) {
  const x = -w / 2;
  const y = -h / 2;
  const rr = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

/**
 * Yesterday's production, drawn in the product itself. Washed flakes fall in
 * as sharp, uneven shards and settle as uniform chips, one stack per line.
 * Each chip stands for the same tonnage, so the stacks are a true bar chart.
 * Scrolling away loosens the stacks back into flakes.
 */
export function ChipStack({
  lines,
  onGeometry,
  trigger,
}: {
  lines: StackLine[];
  /** reports where the columns and capacity marks sit, for the HTML labels */
  onGeometry: (g: Geom) => void;
  /** the element whose scroll-away loosens the stacks */
  trigger: React.RefObject<HTMLElement | null>;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let chips: Chip[] = [];
    let cw = 10;
    let ch = 6;
    let W = 0;
    let H = 0;
    let raf = 0;
    let start = 0;
    let loosen = 0;
    let visible = true;
    const DUR = 0.95;
    let lastDelay = 0;

    const layout = () => {
      const rect = el.getBoundingClientRect();
      W = Math.round(rect.width);
      H = Math.round(rect.height);
      if (W === 0 || H === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rand = seeded(20261211);
      const n = lines.length;
      const gap = Math.min(28, Math.max(10, W * 0.035));
      const colW = (W - gap * (n - 1)) / n;
      const perRow = colW < 62 ? 3 : colW < 84 ? 4 : 5;
      const pitchX = colW / perRow;
      cw = pitchX - 3;
      ch = Math.max(5, cw * 0.54);
      const pitchY = ch + 3;
      const maxRows = Math.floor((H - 6) / pitchY);
      const maxCap = Math.max(...lines.map((l) => l.capacity));
      const mtPerRow = maxCap / (maxRows - 1);

      chips = [];
      const colX: number[] = [];
      const capY: number[] = [];
      const topY: number[] = [];
      lines.forEach((line, c) => {
        const x0 = c * (colW + gap);
        colX.push(x0);
        capY.push(H - (line.capacity / mtPerRow) * pitchY);
        const count = Math.round((line.value / mtPerRow) * perRow);
        topY.push(H - Math.ceil(count / perRow) * pitchY);
        for (let k = 0; k < count; k++) {
          const row = Math.floor(k / perRow);
          const idx = k % perRow;
          const r = rand();
          const tone: 0 | 1 | 2 = r < GRADE_SPLIT[0] ? 0 : r < GRADE_SPLIT[1] ? 1 : 2;
          chips.push({
            col: c,
            tx: x0 + idx * pitchX + 1.5,
            ty: H - (row + 1) * pitchY,
            sx: x0 + idx * pitchX + (rand() - 0.5) * W * 0.5,
            sy: -30 - rand() * H * 0.9,
            rot: (rand() - 0.5) * Math.PI * 1.6,
            delay: row * 0.03 + c * 0.07 + rand() * 0.22,
            tone,
            jitter: rand(),
            drift: rand(),
          });
        }
      });
      lastDelay = Math.max(...chips.map((c) => c.delay));
      onGeometry({ w: W, h: H, colX, colW, capY, topY });
    };

    const draw = (now: number) => {
      raf = 0;
      if (!start) start = now;
      const t = reduced ? 99 : (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      for (const c of chips) {
        const p = clamp01((t - c.delay) / DUR);
        if (p <= 0) continue;
        const settle = easeOutCubic(p);
        const s = loosen;
        // 1 when a neat chip, 0 when a raw flake
        const formed = Math.max(0, settle * (1 - s * 1.2));
        const x = c.sx + (c.tx - c.sx) * settle + s * (c.drift - 0.5) * 90;
        const y = c.sy + (c.ty - c.sy) * p * p - s * (30 + c.drift * 240);
        const rot = c.rot * (1 - settle) + s * (c.jitter - 0.5) * 2.4;
        const w = cw * (1 + (1 - formed) * (c.jitter - 0.35) * 0.7);
        const h = ch * (1 + (1 - formed) * (0.6 - c.jitter) * 0.8);
        ctx.save();
        ctx.translate(x + cw / 2, y + ch / 2);
        ctx.rotate(rot);
        ctx.globalAlpha = (0.82 + c.jitter * 0.18) * (1 - s * 0.75);
        ctx.fillStyle = TONE[c.tone];
        rounded(ctx, w, h, (h / 2) * formed);
        ctx.fill();
        ctx.restore();
      }
      const assembling = !reduced && t < lastDelay + DUR + 0.05;
      if (assembling && visible) raf = requestAnimationFrame(draw);
    };

    const request = () => {
      if (!raf && visible) raf = requestAnimationFrame(draw);
    };

    layout();
    setReady(true);
    request();

    const ro = new ResizeObserver(() => {
      layout();
      request();
    });
    ro.observe(el);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) request();
    });
    io.observe(el);

    let st: ScrollTrigger | undefined;
    if (!reduced && trigger.current) {
      st = ScrollTrigger.create({
        trigger: trigger.current,
        start: "top top",
        end: "bottom 25%",
        onUpdate: (self) => {
          loosen = gsap.utils.clamp(0, 1, self.progress);
          request();
        },
      });
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      st?.kill();
    };
    // lines are static sample data
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <canvas
        ref={canvas}
        className="h-full w-full"
        style={{ opacity: ready ? 1 : 0 }}
        role="img"
        aria-label={
          "Bar chart of net production for the previous day, drawn as stacked chips: " +
          lines.map((l) => `${l.name} ${l.value} tonnes of ${l.capacity} installed`).join(", ")
        }
      />
    </div>
  );
}

export type { Geom };
