import { spawn } from "node:child_process";
import { join } from "node:path";
import { chromium } from "playwright";

const BASE_ROOT = "C:/Users/DK/Desktop/studio47-base";
const VITE = join(process.cwd(), "node_modules", "vite", "bin", "vite.js");

const server = (cwd, port) =>
  new Promise((resolve) => {
    const p = spawn(process.execPath, [VITE, "preview", "--port", String(port), "--strictPort"], {
      cwd,
      stdio: "ignore"
    });
    setTimeout(() => resolve(p), 1500);
  });

const [srvA, srvB] = await Promise.all([
  server(BASE_ROOT, 4174),
  server(process.cwd(), 4173)
]);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const ONE_PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

const pinNetwork = async (page) => {
  await page.route("**/*", (route) => {
    const u = route.request().url();
    if (u.includes("picsum.photos") || u.includes("fonts.googleapis.com") || u.includes("fonts.gstatic.com")) {
      if (u.includes("picsum.photos")) {
        return route.fulfill({ contentType: "image/png", body: ONE_PX });
      }
      return route.abort();
    }
    return route.continue();
  });
};

await pinNetwork(page);

const shot = async (url) => {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(6500);
  return page.screenshot({ type: "png" });
};

const A = await shot("http://localhost:4174/");
const B = await shot("http://localhost:4173/");

const cmp = await browser.newPage();
await cmp.setContent("<canvas id='c'></canvas>");
const result = await cmp.evaluate(async ({ A, B }) => {
  const load = (b64) =>
    new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = "data:image/png;base64," + b64;
    });
  const [ia, ib] = await Promise.all([load(A), load(B)]);
  const c = document.getElementById("c");
  c.width = ia.width;
  c.height = ia.height;
  const x = c.getContext("2d");
  x.drawImage(ia, 0, 0);
  const da = x.getImageData(0, 0, c.width, c.height).data;
  x.clearRect(0, 0, c.width, c.height);
  x.drawImage(ib, 0, 0);
  const db = x.getImageData(0, 0, c.width, c.height).data;
  let diff = 0;
  let maxD = 0;
  for (let i = 0; i < da.length; i += 4) {
    const d = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
    if (d > 0) {
      diff++;
      if (d > maxD) maxD = d;
    }
  }
  return { w: ia.width, h: ia.height, diff, maxD, total: ia.width * ia.height };
}, { A: A.toString("base64"), B: B.toString("base64") });

console.log(JSON.stringify(result));
await browser.close();
srvA.kill();
srvB.kill();
