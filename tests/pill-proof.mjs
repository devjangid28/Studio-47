import { chromium, devices } from "playwright";

const iphone = devices["iPhone SE"];
const out = {};
const PAGES = {
  "#weddings": ["The day", "Portraits", "The party", "Reviews"],
  "#engagements": ["The city", "The museums", "Date night", "Golden hours"],
  "#commercial": ["Rec Pier Chop House", "Avfuel", "B'more SUP", "BWI Thurgood Marshall Airport"]
};

async function context(browser) {
  return browser.newContext({ ...iphone });
}

async function scrollToFirst(page, label) {
  await page.evaluate((lbl) => {
    const el = [...document.querySelectorAll("[data-chapter]")].find(e => (e.getAttribute("data-chapter") || e.textContent).trim() === lbl);
    const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3;
    window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
  }, label);
  await page.waitForTimeout(500);
}

const browser = await chromium.launch({ headless: true });

// 1) direct loads
for (const [route, chapters] of Object.entries(PAGES)) {
  const ctx = await context(browser);
  const page = await ctx.newPage();
  await page.goto("http://localhost:5173/" + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForSelector(".gallery-grid", { timeout: 15000 });
  await page.waitForTimeout(1100);

  // hidden over hero
  const heroHidden = await page.evaluate(() => {
    const p = document.querySelector(".chapnav-pill");
    return p ? !p.classList.contains("on") : null;
  });

  await scrollToFirst(page, chapters[0]);
  const pill = await page.evaluate(() => {
    const p = document.querySelector(".chapnav-pill");
    const r = p.getBoundingClientRect();
    const dock = document.querySelector(".dock").getBoundingClientRect();
    return {
      on: p.classList.contains("on"),
      text: p.innerText,
      fixed: getComputedStyle(p).position === "fixed",
      op: getComputedStyle(p).opacity,
      vis: getComputedStyle(p).visibility,
      inside: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth,
      aboveDock: r.bottom <= dock.top + 1,
      hitIsPill: !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).closest(".chapnav-pill")
    };
  });

  // open sheet
  await page.click(".chapnav-pill");
  await page.waitForTimeout(500);
  const sheet = await page.evaluate(() => ({
    on: document.querySelector(".chapnav-sheet").classList.contains("on"),
    rows: [...document.querySelectorAll(".chapnav-row")].map(x => x.innerText)
  }));

  // row tap -> closes + scrolls to that chapter (last row)
  await page.click(`.chapnav-row:nth-child(${chapters.length})`);
  await page.waitForTimeout(1800);
  const jump = await page.evaluate((idx) => {
    const el = [...document.querySelectorAll("[data-chapter]")][idx];
    return {
      top: Math.round(el.getBoundingClientRect().top),
      expected: Math.round(innerHeight * 0.12),
      closed: !document.querySelector(".chapnav-sheet").classList.contains("on")
    };
  }, chapters.length - 1);

  // close via CLOSE
  await page.click(".chapnav-pill");
  await page.waitForTimeout(450);
  await page.click(".chapnav-close");
  await page.waitForTimeout(450);
  const closeBtn = await page.evaluate(() => !document.querySelector(".chapnav-sheet").classList.contains("on"));

  // Esc
  await page.click(".chapnav-pill");
  await page.waitForTimeout(450);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(450);
  const esc = await page.evaluate(() => !document.querySelector(".chapnav-sheet").classList.contains("on"));

  // scrim
  await page.click(".chapnav-pill");
  await page.waitForTimeout(450);
  await page.mouse.click(180, 60);
  await page.waitForTimeout(450);
  const scrim = await page.evaluate(() => !document.querySelector(".chapnav-sheet").classList.contains("on"));

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  out[route] = { heroHidden, pill, sheet, jump, closeBtn, esc, scrim, overflow };
  await page.screenshot({ path: `C:/Users/DK/AppData/Local/Temp/opencode/proof-${route.slice(1)}.png` });
  await ctx.close();
}

// 2) client-side navigation via dock Galleries sheet: #weddings -> #engagements -> #commercial -> #weddings
{
  const ctx = await context(browser);
  const page = await ctx.newPage();
  await page.goto("http://localhost:5173/#weddings", { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForSelector(".gallery-grid", { timeout: 15000 });
  await page.waitForTimeout(1100);
  const nav = {};
  for (const target of Object.keys(PAGES)) {
    await page.click("[data-dock-galleries]");
    await page.waitForTimeout(400);
    const row = target === "#engagements" ? "Engagements" : target === "#commercial" ? "Commercial" : "Weddings";
    await page.click(`.dock-sheet .dock-cat:has-text("${row}")`);
    await page.waitForSelector(".gallery-grid", { timeout: 15000 });
    await page.waitForTimeout(900);
    await scrollToFirst(page, PAGES[target][0]);
    await page.click(".chapnav-pill");
    await page.waitForTimeout(450);
    nav[target] = await page.evaluate(() => ({
      pill: document.querySelector(".chapnav-pill").innerText,
      rows: [...document.querySelectorAll(".chapnav-row")].map(x => x.innerText)
    }));
    await page.click(".chapnav-close");
    await page.waitForTimeout(350);
  }
  out.navigation = nav;
  await ctx.close();
}

// 3) desktop 1440x900: nothing exists/visible
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const desk = {};
  for (const route of Object.keys(PAGES)) {
    await page.goto("http://localhost:5173/" + route, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(900);
    desk[route] = await page.evaluate(() => ({
      exists: !!document.querySelector(".chapnav-pill, .chapnav-sheet, .chapnav-scrim"),
      overflow: document.documentElement.scrollWidth > innerWidth + 1
    }));
  }
  out.desktop = desk;
  await page.close();
}

console.log(JSON.stringify(out, null, 1));
await browser.close();
