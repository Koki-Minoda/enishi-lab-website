import { chromium } from "playwright";
import { mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "qa-evidence");
mkdirSync(OUT, { recursive: true });

const BASE = "http://localhost:3001";

const SHOTS = [
  { ms: 200,  name: "01_dark_initial",   desc: "Dark bg, ambient only" },
  { ms: 1000, name: "02_orbs_appear",    desc: "Orbs materialising at endpoints" },
  { ms: 2500, name: "03_slow_infinity",  desc: "Slow ∞ trace, short trail" },
  { ms: 4000, name: "04_infinity_peak",  desc: "∞ clearly filled (fast phase)" },
  { ms: 5800, name: "05_outer_arcs",     desc: "Outer logo arcs appearing" },
  { ms: 7000, name: "06_logo_forming",   desc: "Logo image on canvas" },
  { ms: 8000, name: "07_bg_fade",        desc: "Background fading to white" },
  { ms: 9500, name: "08_hero_complete",  desc: "Full hero content" },
];

const VIEWPORTS = [
  { name: "desktop", w: 1440, h: 900 },
  { name: "mobile",  w: 390,  h: 844 },
];

async function run() {
  const browser = await chromium.launch();

  for (const vp of VIEWPORTS) {
    console.log(`\n[${vp.name}]`);
    const ctx = await browser.newContext({
      viewport: { width: vp.w, height: vp.h },
      reducedMotion: "no-preference",
    });
    const page = await ctx.newPage();

    const errors = [], warnings = [];
    page.on("console", m => {
      if (m.type() === "error")   errors.push(m.text());
      if (m.type() === "warning") warnings.push(m.text());
    });

    await page.goto(BASE, { waitUntil: "networkidle" });
    const t0 = Date.now();

    for (const s of SHOTS) {
      const wait = s.ms - (Date.now() - t0);
      if (wait > 0) await page.waitForTimeout(wait);
      const file = join(OUT, `${vp.name}_${s.name}.png`);
      await page.screenshot({ path: file });
      console.log(`  [${s.ms}ms] ${s.name}`);
    }

    console.log(`  Errors: ${errors.length}  Warnings: ${warnings.length}`);
    errors.forEach(e => console.log("  ERR:", e));
    warnings.forEach(w => console.log("  WARN:", w));

    await ctx.close();
  }

  // Reduced motion
  console.log("\n[reduced-motion]");
  const ctxRm = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const pageRm = await ctxRm.newPage();
  const rmErrors = [], rmWarnings = [];
  pageRm.on("console", m => {
    if (m.type() === "error")   rmErrors.push(m.text());
    if (m.type() === "warning") rmWarnings.push(m.text());
  });
  await pageRm.goto(BASE, { waitUntil: "networkidle" });
  await pageRm.waitForTimeout(500);
  await pageRm.screenshot({ path: join(OUT, "reduced_motion_final.png") });
  console.log(`  Errors: ${rmErrors.length}  Warnings: ${rmWarnings.length}`);
  rmErrors.forEach(e => console.log("  ERR:", e));
  rmWarnings.forEach(w => console.log("  WARN:", w));
  await ctxRm.close();

  await browser.close();
  console.log("\nDone.");
}

run().catch(e => { console.error(e); process.exit(1); });
