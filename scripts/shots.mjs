/**
 * Screenshot one page at several scroll positions.
 *   node scripts/shots.mjs <url> <out-prefix> [width] [height] [stops...]
 * Stops of 1 or less are fractions of the page height; larger values are pixels.
 */
import puppeteer from "puppeteer-core";
const [url, out, w = "1440", h = "900", ...ys] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"] });
const p = await b.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.setViewport({ width: +w, height: +h });
await p.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 1800));
const H = await p.evaluate(() => document.documentElement.scrollHeight);
const stops = ys.length ? ys.map(Number) : [0];
for (const [i, f] of stops.entries()) {
  await p.evaluate((y) => window.scrollTo(0, y), f <= 1 ? Math.round(f * (H - +h)) : f);
  await new Promise((r) => setTimeout(r, 1400));
  await p.screenshot({ path: `${out}-${i}.png` });
}
const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
console.log(`height ${H}, overflow ${over}`, errs.length ? "\n" + errs.join("\n") : "no errors");
await b.close();
