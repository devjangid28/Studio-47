import { chromium, devices } from "playwright";
const iphone = devices["iPhone SE"];
const b = await chromium.launch({ headless: true });
const ctx = await b.newContext({ ...iphone });
const page = await ctx.newPage();
await page.goto("http://localhost:5173/#engagements", { waitUntil: "domcontentloaded", timeout: 45000 });
await page.waitForSelector(".gallery-grid", { timeout: 15000 });
await page.waitForTimeout(1100);
await page.evaluate(() => {
  const el = document.querySelector("[data-chapter]");
  window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - innerHeight * 0.3), behavior: "instant" });
});
await page.waitForTimeout(400);
await page.click(".chapnav-pill");
await page.waitForTimeout(450);
await page.click(".chapnav-row:nth-child(3)"); // Date night
for (const ms of [500, 1200, 2000, 3000]) {
  await page.waitForTimeout(ms === 500 ? 500 : ms - (ms === 1200 ? 500 : ms === 2000 ? 1200 : 2000));
  const s = await page.evaluate(() => {
    const el = [...document.querySelectorAll("[data-chapter]")][2];
    return { top: Math.round(el.getBoundingClientRect().top), scrollY: Math.round(window.scrollY), lenisRunning: !!(window.__lenis && !window.__lenis.isStopped) };
  });
  console.log(ms, JSON.stringify(s));
}
await ctx.close();
await b.close();
