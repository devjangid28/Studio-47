import { spawn } from "node:child_process";
import { join } from "node:path";
import { chromium } from "playwright";

const VITE = join(process.cwd(), "node_modules", "vite", "bin", "vite.js");
const srv = spawn(process.execPath, [VITE, "preview", "--port", "4173", "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 1500));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

const dockState = () =>
  page.evaluate(() => {
    const d = document.querySelector(".dock");
    if (!d) return { exists: false };
    const cs = getComputedStyle(d);
    const r = d.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const hit = document.elementFromPoint(cx, cy);
    const chain = [];
    let cur = hit;
    while (cur && cur !== document.body) {
      chain.push(cur.tagName.toLowerCase() + (cur.id ? "#" + cur.id : "") + (typeof cur.className === "string" && cur.className ? "." + cur.className.trim().split(/\s+/).join(".") : ""));
      cur = cur.parentElement;
    }
    const ancestors = [];
    let p = d.parentElement;
    while (p) {
      const cs2 = getComputedStyle(p);
      ancestors.push({
        tag: p.tagName.toLowerCase() + (p.className ? "." + String(p.className).trim().split(/\s+/).join(".") : ""),
        transform: cs2.transform !== "none" ? cs2.transform : null,
        filter: cs2.filter !== "none" ? cs2.filter : null,
        perspective: cs2.perspective !== "none" ? cs2.perspective : null,
        willChange: cs2.willChange !== "auto" ? cs2.willChange : null,
        contain: cs2.contain !== "none" ? cs2.contain : null,
        overflow: cs2.overflow,
        position: cs2.position,
        z: cs2.zIndex
      });
      p = p.parentElement;
    }
    return {
      exists: true,
      classes: d.className,
      display: cs.display,
      visibility: cs.visibility,
      opacity: cs.opacity,
      transform: cs.transform,
      position: cs.position,
      zIndex: cs.zIndex,
      rect: { l: +r.left.toFixed(1), t: +r.top.toFixed(1), r: +r.right.toFixed(1), b: +r.bottom.toFixed(1) },
      hitChain: chain.slice(0, 4),
      inside: hit && d.contains(hit),
      ancestors: ancestors.slice(0, 6)
    };
  });

const log = (label, s) => console.log(label, JSON.stringify(s));

const routes = ["/", "/about", "/pricing", "/contact", "/weddings", "/engagements", "/commercial", "/editorials", "/stories"];

for (const rt of routes) {
  await page.goto("http://localhost:4173" + rt, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  log("direct " + rt, await dockState());
}

// client-side: open / then click pricing tab
await page.goto("http://localhost:4173/", { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.evaluate(() => {
  const btn = document.querySelector('.dock-tab[data-tab="pricing"]');
  btn.click();
});
await page.waitForTimeout(800);
log("client-nav pricing", await dockState());

// scroll positions on pricing
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
await page.waitForTimeout(200);
log("pricing scroll50", await dockState());
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(200);
log("pricing scroll100", await dockState());

await browser.close();
srv.kill();
