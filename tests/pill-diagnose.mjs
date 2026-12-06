import { chromium, devices } from "playwright";

const iphone = devices["iPhone SE"];
const out = {};

async function setup(browser, route) {
  const ctx = await browser.newContext({ ...iphone });
  const page = await ctx.newPage();
  await page.goto("http://localhost:5173/" + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForSelector(".gallery-grid", { timeout: 15000 });
  await page.waitForTimeout(1200);
  return { ctx, page };
}

async function measure(page, firstLabel) {
  // scroll until first chapter top ~ 30% viewport
  await page.evaluate((lbl) => {
    const el = [...document.querySelectorAll("[data-chapter]")].find(e => (e.getAttribute("data-chapter") || e.textContent).trim() === lbl);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3;
    window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
  }, firstLabel);
  await page.waitForTimeout(600);
  return page.evaluate(() => {
    const pill = document.querySelector(".chapnav-pill");
    if (!pill) return { exists: false };
    const rect = pill.getBoundingClientRect();
    const cs = getComputedStyle(pill);
    const chain = [];
    let n = pill;
    while (n && n !== document.documentElement) {
      const c = getComputedStyle(n);
      chain.push({
        tag: n.tagName.toLowerCase(),
        cls: (typeof n.className === "string" ? n.className : "") || "",
        id: n.id || "",
        position: c.position,
        transform: c.transform.slice(0, 32),
        filter: c.filter,
        willChange: c.willChange,
        contain: c.contain,
        overflow: c.overflow
      });
      n = n.parentElement;
    }
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const hit = document.elementFromPoint(cx, cy);
    const dock = document.querySelector(".dock");
    const dockRect = dock ? dock.getBoundingClientRect() : null;
    return {
      exists: true,
      on: pill.classList.contains("on"),
      rect: { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height), bottom: Math.round(rect.bottom) },
      insideViewport: rect.top >= 0 && rect.bottom <= window.innerHeight && rect.left >= 0 && rect.right <= window.innerWidth,
      aboveDock: dockRect ? rect.bottom <= dockRect.top + 1 : null,
      cs: {
        position: cs.position, display: cs.display, opacity: cs.opacity, visibility: cs.visibility,
        transform: cs.transform.slice(0, 48), bottom: cs.bottom, left: cs.left, zIndex: cs.zIndex,
        pointerEvents: cs.pointerEvents, background: cs.backgroundColor, height: cs.height, width: cs.width
      },
      elementFromPoint: hit ? { tag: hit.tagName.toLowerCase(), cls: typeof hit.className === "string" ? hit.className : "", isPill: !!hit.closest(".chapnav-pill") } : null,
      chain
    };
  });
}

const browser = await chromium.launch({ headless: true });

for (const route of ["#weddings", "#engagements", "#commercial"]) {
  const firstLabel = route === "#weddings" ? "The day" : route === "#engagements" ? "The city" : "Rec Pier Chop House";
  const { ctx, page } = await setup(browser, route);
  out[route] = await measure(page, firstLabel);
  await page.screenshot({ path: `C:/Users/DK/AppData/Local/Temp/opencode/diag-${route.slice(1)}.png` });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
