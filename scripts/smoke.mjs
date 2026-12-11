/**
 * Click-through checks for the demo site.
 *
 *   npm run build && npm run start      (in another terminal)
 *   npm run smoke [-- http://localhost:3000]
 *
 * Opens every page at a desktop and a phone width and checks it loads with a
 * heading, no script errors and no sideways scroll. Then drives the key
 * interactions: the role switch hiding money, the availability check, the
 * breakdown simulator, the checklist links and the page-to-page tour.
 * Prints PASS or FAIL for each check and exits 1 on any failure.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const chrome = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

const site = fs.readFileSync(path.join(root, "src/content/site.ts"), "utf8");
const start = site.indexOf("export const PAGES");
const routes = [...site.slice(start, site.indexOf("];", start)).matchAll(/href: "(\/[^"]*)"/g)].map((m) => m[1]);
routes.push("/coverage");

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--no-sandbox", "--disable-gpu"] });

async function open(url, width = 1440, height = 900) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.setViewport({ width, height });
  await page.goto(url, { waitUntil: "networkidle0", timeout: 90000 });
  await wait(500);
  return { page, errors };
}

const textOf = (page) => page.evaluate(() => document.body.innerText);
try {
  // 1. every page, desktop and phone
  for (const width of [1440, 390]) {
    const bad = [];
    for (const r of routes) {
      const { page, errors } = await open(base + r, width, width === 390 ? 844 : 900);
      const info = await page.evaluate(() => ({
        h1: document.querySelector("h1")?.textContent?.trim() ?? "",
        over: document.documentElement.scrollWidth - window.innerWidth,
        pills: /\bBrief \d/.test(document.body.innerText),
      }));
      if (!info.h1 || info.over > 0 || errors.length || info.pills)
        bad.push(`${r}: ${!info.h1 ? "no heading " : ""}${info.over > 0 ? `overflow ${info.over}px ` : ""}${info.pills ? "brief label shown " : ""}${errors[0] ?? ""}`);
      await page.close();
    }
    check(`all ${routes.length} pages load cleanly at ${width}px`, bad.length === 0, bad.join("; "));
  }

  // 2. role switch hides money on the executive dashboard
  {
    const { page } = await open(base + "/dashboards");
    const before = (await textOf(page)).includes("₹1.77 Cr");
    await page.select("select", "plantHead").catch(() => {});
    await wait(500);
    const t = await textOf(page);
    check("Plant head view hides the dispatch value", before && !t.includes("₹1.77 Cr") && t.includes("Hidden for this role"));
    await page.select("select", "leadership").catch(() => {});
    await page.close();
  }

  // 3. maintenance role is locked out of business dashboards
  {
    const { page } = await open(base + "/dashboards/sales");
    await page.select("select", "maintenance").catch(() => {});
    await wait(500);
    check("Maintenance role sees the sales page as locked", (await textOf(page)).includes("Not in the menu"));
    await page.select("select", "leadership").catch(() => {});
    await page.close();
  }

  // 4. availability check: the flow doc's example is short by 50 MT
  {
    const { page } = await open(base + "/dashboards/contracts");
    check("Availability check: Grade 2, 100 MT, this month is short by 50 MT", (await textOf(page)).includes("Short by 50 MT"));
    await page.close();
  }

  // 5. breakdown simulator, stepped to the end with its default choices
  {
    const { page } = await open(base + "/breakdowns");
    let steps = 0;
    for (; steps < 80; steps++) {
      const done = await page.evaluate(() => {
        const b = Array.from(document.querySelectorAll("button")).find((x) => x.textContent?.trim() === "Next step");
        if (!b || b.disabled) return true;
        b.click();
        return false;
      });
      if (done) break;
      await wait(120);
    }
    const finished = await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll("button")).find((x) => x.textContent?.trim() === "Next step");
      return Boolean(b?.disabled);
    });
    const t = await textOf(page);
    check("Breakdown simulator steps to the end at 2 h 28 min", finished && t.includes("2 h 28 min"), `${steps} steps`);
    await page.close();
  }

  // 6. checklist link lands on the right page
  {
    const { page } = await open(base + "/coverage");
    await page.evaluate(() => document.querySelector("details")?.setAttribute("open", ""));
    await wait(300);
    const href = await page.evaluate(() => document.querySelector('a[href*="?point="]')?.getAttribute("href"));
    if (href) {
      await page.goto(base + href, { waitUntil: "networkidle0" });
      await wait(1600);
    }
    const focused = await page.evaluate(() => Boolean(document.querySelector("[data-point-focus]")));
    check("Checklist Show link opens the page and outlines the point", Boolean(href) && focused, href ?? "no link");
    await page.close();
  }

  // 7. Next link walks the tour from the first page to the last
  {
    const { page } = await open(base + routes[0]);
    const seen = [routes[0]];
    for (let i = 1; i < routes.length - 1; i++) {
      const href = await page.evaluate(() => document.querySelector('a[data-next]')?.getAttribute("href"));
      if (!href) break;
      await page.goto(base + href, { waitUntil: "networkidle0" });
      seen.push(href);
    }
    check("Next links walk the whole tour in order", seen.join() === routes.slice(0, -1).join(), seen.join(" > "));
    await page.close();
  }
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed} of ${results.length} checks passed.`);
process.exit(failed ? 1 : 0);
