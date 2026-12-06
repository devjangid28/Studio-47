import { spawn } from "node:child_process";
import { join } from "node:path";
import { chromium } from "playwright";

const VITE = join(process.cwd(), "node_modules", "vite", "bin", "vite.js");
const srv = spawn(process.execPath, [VITE, "preview", "--port", "4173", "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 1500));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:4173/", { waitUntil: "networkidle" });
await page.waitForTimeout(800);

const info = await page.evaluate(async () => {
  const lab = document.querySelector('.dock-tab[data-tab="galleries"] .dock-lab');
  const cssHref = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map((l) => l.href).find((h) => h.includes("/assets/"));
  let fetchCount = -1;
  if (cssHref) {
    const txt = await (await fetch(cssHref)).text();
    fetchCount = txt.split(".dock-tab .dock-lab").length - 1;
  }
  const before = { fs: getComputedStyle(lab).fontSize, ls: getComputedStyle(lab).letterSpacing, w: lab.getBoundingClientRect().width };
  const st = document.createElement("style");
  st.textContent = ".dock-tab .dock-lab{font-size:9px!important;letter-spacing:.02em!important}";
  document.head.appendChild(st);
  const after = { fs: getComputedStyle(lab).fontSize, ls: getComputedStyle(lab).letterSpacing, w: lab.getBoundingClientRect().width };
  st.remove();
  return { before, after, fetchCount, cssHref };
});

console.log(JSON.stringify(info, null, 1));
await browser.close();
srv.kill();
