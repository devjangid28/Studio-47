import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const ROOT = join(import.meta.dirname, "..");
const SHOTS = join(ROOT, "tests", "shots");
const PORT = 4173;
const BASE = `http://localhost:${PORT}`;

const VIEWPORTS = [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 844],
  [393, 852],
  [412, 915],
  [430, 932],
  [455, 803],
  [600, 960],
  [768, 1024],
  [667, 375],
  [844, 390],
  [932, 430]
];

// target layout (portrait only): word left = % of innerWidth,
// vertical center = % of innerHeight
const TARGETS = {
  WEDDINGS: { x: 13.6, y: 18.3 },
  ENGAGEMENTS: { x: 18.7, y: 36.5 },
  COMMERCIAL: { x: 16.0, y: 46.8 },
  EDITORIALS: { x: 20.9, y: 57.0 },
  "ALL VISUAL STORIES": { x: 22.6, y: 26.2 },
  "EDITORIAL EXCHANGE": { x: 29.7, y: 64.9 }
};

mkdirSync(SHOTS, { recursive: true });

/* ---------- galleries sheet helpers ---------- */

const sheetStateFn = () => {
  const s = document.querySelector(".dock-sheet");
  const d = document.querySelector(".dock");
  if (!s || !d) return { exists: false };
  const sr = s.getBoundingClientRect();
  const dr = d.getBoundingClientRect();
  const cs = getComputedStyle(s);
  const rows = Array.from(s.querySelectorAll(".dock-cat")).map((r) => {
    const rr = r.getBoundingClientRect();
    return { h: Math.round(rr.height), sub: r.classList.contains("dock-cat--sub"), top: rr.top };
  });
  const btn = document.querySelector("[data-dock-galleries]");
  const lens = document.querySelector(".dock-lens");
  const tabR = btn ? btn.getBoundingClientRect() : null;
  const lensR = lens ? lens.getBoundingClientRect() : null;
  const tag = s.querySelector(".dock-sheet-tag");
  const tagR = tag ? tag.getBoundingClientRect() : null;
  const logo = document.querySelector(".logo");
  const logoHit = logo
    ? (() => {
        const lr = logo.getBoundingClientRect();
        const hit = document.elementFromPoint(lr.left + lr.width / 2, lr.top + lr.height / 2);
        return !!hit && logo.contains(hit);
      })()
    : true;
  const dockHit = (() => {
    const hit = document.elementFromPoint(dr.left + dr.width / 2, dr.top + dr.height / 2);
    return !!hit && d.contains(hit);
  })();
  const names = Array.from(s.querySelectorAll(".dock-cat-name")).map((n) => {
    const nr = n.getBoundingClientRect();
    const ncs = getComputedStyle(n);
    return {
      text: n.textContent.trim(),
      w: nr.width,
      left: nr.left,
      right: nr.right,
      fs: parseFloat(ncs.fontSize),
      tt: ncs.textTransform,
      ws: ncs.whiteSpace,
      h: nr.height,
      color: ncs.color
    };
  });
  return {
    exists: true,
    open: s.classList.contains("on"),
    hidden: s.hidden,
    display: cs.display,
    opacity: parseFloat(cs.opacity),
    radius: cs.borderRadius,
    bg: cs.backgroundColor,
    color: cs.color,
    transitionProperty: cs.transitionProperty,
    rect: { left: sr.left, right: sr.right, top: sr.top, bottom: sr.bottom },
    dockTop: dr.top,
    rows,
    tagVisible: tagR ? tagR.height > 0 : false,
    tagColor: tag ? getComputedStyle(tag).color : null,
    expanded: btn ? btn.getAttribute("aria-expanded") : null,
    lensBehind: !!(lensR && tabR && Math.abs(lensR.left - tabR.left) < 2 && Math.abs(lensR.width - tabR.width) < 2),
    headerClear: logoHit,
    dockClear: dockHit,
    names,
    numColors: Array.from(s.querySelectorAll(".dock-cat-num")).map((n) => getComputedStyle(n).color),
    thumbRects: Array.from(s.querySelectorAll(".dock-cat-thumb")).map((t) => {
      const tr = t.getBoundingClientRect();
      return { w: tr.width, h: tr.height, radius: getComputedStyle(t).borderRadius, ld: t.classList.contains("ld"), bi: getComputedStyle(t).backgroundImage };
    })
  };
};

function parseColor(str) {
  const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!m) return null;
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 };
}

function lin(c) {
  c /= 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function composite(fg, bg) {
  const a = fg.a;
  return { r: a * fg.r + (1 - a) * bg.r, g: a * fg.g + (1 - a) * bg.g, b: a * fg.b + (1 - a) * bg.b, a: 1 };
}

function lum(c) {
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

function contrastOf(c1, c2) {
  const l1 = lum(c1);
  const l2 = lum(c2);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function startServer() {
  return new Promise((resolve, reject) => {
    const viteBin = join(ROOT, "node_modules", "vite", "bin", "vite.js");
    const proc = spawn(process.execPath, [viteBin, "preview", "--port", String(PORT), "--strictPort"], {
      cwd: ROOT,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let out = "";
    const timer = setTimeout(() => reject(new Error("preview start timeout")), 30000);
    proc.stdout.on("data", (d) => {
      out += d.toString();
      if (out.includes("http://localhost:")) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on("data", (d) => {
      out += d.toString();
    });
    proc.on("exit", (code) => {
      if (code) reject(new Error(`preview exited ${code}: ${out}`));
    });
  });
}

async function checkPage(page, route, vw, vh, results, measured455) {
  const key = `${vw}x${vh} ${route}`;
  const row = { viewport: `${vw}x${vh}`, route, ok: true, fails: [] };
  const fail = (msg) => {
    row.ok = false;
    row.fails.push(msg);
  };
  const present = (r) => r && (r.width > 0 || r.height > 0);

  await page.goto(BASE + route, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);

  const data = await page.evaluate(() => {
    const el = (s) => document.querySelector(s);
    const rect = (s) => {
      const n = el(s);
      if (!n) return null;
      const r = n.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    };

    // 1. text clipping walk
    const badText = [];
    const skipSel = "#menu-overlay, .mprev, .dock-sheet, .marquee, .sr, [aria-hidden='true'], [hidden]";
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const t = (n.textContent || "").trim();
      if (!t) continue;
      const p = n.parentElement;
      if (!p) continue;
      if (p.closest(skipSel)) continue;
      const cs = getComputedStyle(p);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of Array.from(range.getClientRects())) {
        if (r.width > 0 && (r.left < 7.5 || r.right > innerWidth - 7.5)) {
          const path = [];
          let cur = p;
          while (cur && cur !== document.body) {
            const id = cur.id ? `#${cur.id}` : "";
            const cls = typeof cur.className === "string" && cur.className ? `.${cur.className.trim().split(/\s+/).join(".")}` : "";
            path.unshift(cur.tagName.toLowerCase() + id + cls);
            cur = cur.parentElement;
          }
          badText.push({ text: t.slice(0, 22), l: +r.left.toFixed(1), rr: +r.right.toFixed(1), path: path.join(" > ").slice(0, 140) });
          break;
        }
      }
    }

    // 2. dock labels
    const dockLabels = [];
    document.querySelectorAll(".dock-tab").forEach((t) => {
      const lab = t.querySelector(".dock-lab");
      const lr = lab ? lab.getBoundingClientRect() : null;
      dockLabels.push({
        label: lab ? lab.textContent.trim() : "",
        scrollW: lab ? lab.scrollWidth : 0,
        clientW: t.clientWidth,
        left: lr ? lr.left : 0,
        right: lr ? lr.right : 0,
        w: lr ? lr.width : 0,
        active: t.classList.contains("is-current")
      });
    });
    const dockModes = (() => {
      const d = document.querySelector(".dock");
      if (!d) return [];
      return ["labels-compact", "labels-min", "labels-hidden"].filter((c) => d.classList.contains(c));
    })();
    const cta = document.querySelector(".dock-cta");
    const ctaRect = cta ? cta.getBoundingClientRect() : null;
    const ctaLabel = cta ? cta.querySelector(".dock-lab") : null;
    const ctaInfo = ctaRect
      ? {
          left: ctaRect.left,
          right: ctaRect.right,
          bottom: ctaRect.bottom,
          labelText: ctaLabel ? ctaLabel.textContent.trim().toUpperCase() : "",
          labelVisible: ctaLabel ? getComputedStyle(ctaLabel).display !== "none" : false,
          ariaLabel: cta.getAttribute("aria-label") || ""
        }
      : null;

    // 3. home positions
    const items = [];
    const wordLabel = (name) => {
      const c = name.querySelector(".idx-u .idx-c");
      if (!c) return name.textContent.trim().toUpperCase();
      return Array.from(c.children)
        .filter((ch) => ch.classList.contains("idx-ch") && !ch.closest("[aria-hidden]"))
        .map((ch) => ch.textContent)
        .join("")
        .toUpperCase();
    };
    document.querySelectorAll(".idx-row").forEach((rr) => {
      const name = rr.querySelector(".idx-name");
      if (!name) return;
      const nb = name.getBoundingClientRect();
      const num = rr.querySelector(".idx-num");
      const numB = num ? num.getBoundingClientRect() : null;
      items.push({
        label: wordLabel(name),
        x: (nb.left / innerWidth) * 100,
        y: ((nb.top + nb.bottom) / 2 / innerHeight) * 100,
        leftPx: nb.left,
        rightPx: nb.right,
        num: numB
          ? {
              left: numB.left,
              right: numB.right,
              fs: parseFloat(getComputedStyle(num).fontSize),
              color: getComputedStyle(num).color
            }
          : null
      });
    });
    document.querySelectorAll(".idx-story").forEach((s) => {
      const sb = s.getBoundingClientRect();
      const head = s.querySelector("[data-txt]") || s;
      items.push({
        label: head.textContent.trim().toUpperCase(),
        x: (sb.left / innerWidth) * 100,
        y: ((sb.top + sb.bottom) / 2 / innerHeight) * 100,
        leftPx: sb.left,
        rightPx: sb.right,
        num: null
      });
    });

    const dwell = (() => {
      const d = document.querySelector(".idx-row.is-active .idx-dwell");
      if (!d) return null;
      const dr = d.getBoundingClientRect();
      const wEl = document.querySelector(".idx-row.is-active .idx-name");
      const wr = wEl ? wEl.getBoundingClientRect() : null;
      return { top: dr.top, bottom: dr.bottom, width: dr.width, wordBottom: wr ? wr.bottom : null };
    })();

    return {
      innerWidth,
      innerHeight,
      docScrollWidth: document.documentElement.scrollWidth,
      docScrollHeight: document.documentElement.scrollHeight,
      htmlBar: document.documentElement.offsetWidth - document.documentElement.clientWidth,
      bodyBar: document.body.offsetWidth - document.body.clientWidth,
      badText,
      dockLabels,
      cta: ctaInfo,
      dock: rect(".dock"),
      footer: rect(".sf--mobile"),
      items,
      dwell,
      lastStory: rect(".idx-story:last-of-type"),
      overflowOverlay: false,
      dockModes
    };
  });

  // global checks
  if (data.docScrollWidth !== data.innerWidth) {
    fail(`horizontal overflow docScrollWidth=${data.docScrollWidth} innerWidth=${data.innerWidth}`);
  }
  if (data.htmlBar !== 0 || data.bodyBar !== 0) {
    fail(`visible scrollbar html=${data.htmlBar} body=${data.bodyBar}`);
  }
  if (route === "/" && data.docScrollHeight > data.innerHeight + 1) {
    fail(`home scrolls docScrollHeight=${data.docScrollHeight} innerHeight=${data.innerHeight}`);
  }

  // 1. text clipping
  if (data.badText.length) {
    fail(`text clipped: ${data.badText.map((b) => `${b.text}@${b.l}-${b.rr}`).join(" | ")}`);
  }

  // 2. dock
  if (data.dockLabels.length) {
    const hiddenStep = data.overflowOverlay || data.dockModes.includes("labels-hidden");
    for (const lb of data.dockLabels) {
      const visuallyHidden = hiddenStep && !lb.active && lb.w < 2;
      if (visuallyHidden) continue; // Step 3: non-active labels visually hidden
      if (lb.w > 0 && lb.scrollW > lb.clientW + 1) {
        fail(`dock label "${lb.label}" scrollW=${lb.scrollW} > tab clientW=${lb.clientW}`);
      }
    }
    const visible = data.dockLabels.filter((l) => l.w > 0);
    for (let i = 1; i < visible.length; i++) {
      const gap = visible[i].left - visible[i - 1].right;
      if (gap < 3.5) {
        fail(`dock labels overlap gap=${gap.toFixed(1)} (${visible[i - 1].label}->${visible[i].label})`);
      }
    }
  }
  if (present(data.dock)) {
    const d = data.dock;
    if (d.left < -0.5 || d.right > data.innerWidth + 0.5 || d.bottom > data.innerHeight + 0.5) {
      fail(`dock clipped l=${d.left.toFixed(1)} r=${d.right.toFixed(1)} b=${d.bottom.toFixed(1)}`);
    }
  }
  if (data.cta) {
    const c = data.cta;
    if (c.left < -0.5 || c.right > data.innerWidth + 0.5 || c.bottom > data.innerHeight + 0.5) {
      fail(`cta clipped l=${c.left.toFixed(1)} r=${c.right.toFixed(1)} b=${c.bottom.toFixed(1)}`);
    }
    if (vw <= 359) {
      if (c.labelVisible) fail("cta label should be visually hidden below 360px");
      if (!c.ariaLabel) fail("cta missing aria-label");
    } else if (c.labelText !== "INQUIRE") {
      fail(`cta label is "${c.labelText}" not INQUIRE`);
    }
  }

  // 3. home positions (portrait only)
  if (route === "/" && vh > vw) {
    const tolX = data.innerWidth * 0.016;
    const tolY = data.innerHeight * 0.02;
    for (const it of data.items) {
      const t = TARGETS[it.label];
      if (!t) continue;
      if (Math.abs(it.x - t.x) > tolX) {
        fail(`"${it.label}" x=${it.x.toFixed(1)}% target=${t.x}%`);
      }
      if (Math.abs(it.y - t.y) > tolY) {
        fail(`"${it.label}" y=${it.y.toFixed(1)}% target=${t.y}%`);
      }
      if (it.num) {
        const nm = it.num;
        if (nm.fs < 11) fail(`"${it.label}" num font-size ${nm.fs}px < 11`);
        const m = nm.color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        const alpha = m && m[4] !== undefined ? parseFloat(m[4]) : 1;
        if (alpha < 0.55) fail(`"${it.label}" num alpha ${alpha} < .55`);
        if (nm.right > it.leftPx - 18 + 0.5) fail(`"${it.label}" num right ${nm.right.toFixed(1)} not <= word left-18 (${(it.leftPx - 18).toFixed(1)})`);
        if (nm.left < 7.5) fail(`"${it.label}" num left ${nm.left.toFixed(1)} < 8`);
      }
    }
    if (vw === 455 && vh === 803) {
      measured455.push(...data.items.map((it) => ({ label: it.label, x: +it.x.toFixed(1), y: +it.y.toFixed(1), target: TARGETS[it.label] || null })));
    }
  }

  // 4. overlaps
  if (route === "/" && present(data.footer) && present(data.dock)) {
    const f = data.footer;
    const d = data.dock;
    if (f.bottom > d.top + 1) fail(`footer overlaps dock (footer.bottom=${f.bottom.toFixed(1)} dock.top=${d.top.toFixed(1)})`);
  }
  if (route === "/" && present(data.footer) && present(data.lastStory)) {
    const f = data.footer;
    const s = data.lastStory;
    if (f.left < s.right && f.right > s.left && f.top < s.bottom && f.bottom > s.top) {
      fail("footer intersects last sub-link");
    }
  }
  if (data.dwell && data.dwell.width > 0.5 && data.dwell.wordBottom !== null) {
    if (data.dwell.top < data.dwell.wordBottom - 4) {
      fail(`dwell line cuts through word (dwell.top=${data.dwell.top.toFixed(1)} word.bottom=${data.dwell.wordBottom.toFixed(1)})`);
    }
  }

  await page.screenshot({ path: join(SHOTS, `${vw}x${vh}-${route === "/" ? "home" : "contact"}.png`) });
  results.push(row);
}

const server = await startServer();
const browser = await chromium.launch();
const results = [];
const measured455 = [];
const extraFails = [];
try {
  for (const [vw, vh] of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh } });
    const page = await ctx.newPage();
    await checkPage(page, "/", vw, vh, results, measured455);
    await checkPage(page, "/contact", vw, vh, results, measured455);
    await ctx.close();
  }
/* ---- FIX 1: label fit across widths, reversible ---- */
{
  const ctx = await browser.newContext({ viewport: { width: 455, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(380);

  const labelInfo = () =>
    page.evaluate(() => {
      const out = [];
      document.querySelectorAll(".dock-tab").forEach((t) => {
        const lab = t.querySelector(".dock-lab");
        const r = lab.getBoundingClientRect();
        out.push({
          label: lab.textContent.trim(),
          w: r.width,
          left: r.left,
          right: r.right,
          fs: parseFloat(getComputedStyle(lab).fontSize),
          active: t.classList.contains("is-current")
        });
      });
      const mode = ["labels-compact", "labels-min", "labels-hidden"].filter((c) => document.querySelector(".dock").classList.contains(c));
      return { labels: out, mode };
    });

  const assertAllLabels = async (w) => {
    const { labels, mode } = await labelInfo();
    const visible = labels.filter((l) => l.w > 0);
    if (visible.length !== 4) {
      extraFails.push(`labels@${w}: only ${visible.length}/4 visible (mode=${mode})`);
      return;
    }
    for (const l of visible) {
      if (l.fs < 9) extraFails.push(`labels@${w}: "${l.label}" font-size ${l.fs} < 9`);
    }
    visible.sort((a, b) => a.left - b.left);
    for (let i = 1; i < visible.length; i++) {
      if (visible[i].left < visible[i - 1].right - 0.5) {
        extraFails.push(`labels@${w}: overlap ${visible[i - 1].label}/${visible[i].label}`);
      }
    }
  };

  for (const w of [360, 375, 390, 412, 430, 455, 600]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.waitForTimeout(160);
    await assertAllLabels(w);
  }

  // 320px: Step 3 allowed, active label must stay visible, no overlaps
  await page.setViewportSize({ width: 320, height: 568 });
  await page.waitForTimeout(160);
  {
    const { labels, mode } = await labelInfo();
    const visible = labels.filter((l) => l.w > 0);
    const activeVisible = labels.filter((l) => l.active && l.w > 0);
    if (activeVisible.length !== 1) extraFails.push("labels@320: active label not visible");
    visible.sort((a, b) => a.left - b.left);
    for (let i = 1; i < visible.length; i++) {
      if (visible[i].left < visible[i - 1].right - 0.5) {
        extraFails.push(`labels@320: overlap ${visible[i - 1].label}/${visible[i].label}`);
      }
    }
    if (visible.length > 1 && !mode.includes("labels-hidden")) {
      extraFails.push(`labels@320: expected labels-hidden mode, got ${mode}`);
    }
  }

  // resize back to 455: all labels must return
  await page.setViewportSize({ width: 455, height: 800 });
  await page.waitForTimeout(140);
  await assertAllLabels(455);

  await ctx.close();
}

/* ---- FIX 2: dock persistence across routes ---- */
{
  const EXPECT_ACTIVE = {
    "/": "home",
    "/about": "about",
    "/pricing": "pricing",
    "/contact": "",
    "/weddings": "galleries",
    "/engagements": "galleries",
    "/commercial": "galleries",
    "/editorials": "galleries",
    "/stories": "galleries"
  };

  const dockOk = async (page, route) => {
    const s = await page.evaluate(() => {
      const d = document.querySelector(".dock");
      if (!d) return { exists: false };
      const cs = getComputedStyle(d);
      const r = d.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return {
        exists: true,
        display: cs.display,
        visibility: cs.visibility,
        opacity: parseFloat(cs.opacity),
        rect: { l: r.left, t: r.top, r: r.right, b: r.bottom },
        inside: hit && d.contains(hit),
        active: d.getAttribute("data-active"),
        vpW: innerWidth,
        vpH: innerHeight
      };
    });
    const failsLocal = [];
    if (!s.exists) failsLocal.push("dock missing");
    else {
      if (s.display === "none" || s.visibility !== "visible" || s.opacity < 0.9) {
        failsLocal.push(`not visible (${s.display}/${s.visibility}/${s.opacity})`);
      }
      if (s.rect.l < -0.5 || s.rect.r > s.vpW + 0.5 || s.rect.b > s.vpH + 0.5) {
        failsLocal.push("rect outside viewport");
      }
      if (!s.inside) failsLocal.push("elementFromPoint not inside dock");
      const expected = EXPECT_ACTIVE[route];
      if (expected !== undefined && s.active !== expected) {
        failsLocal.push(`data-active=${JSON.stringify(s.active)} expected=${JSON.stringify(expected)}`);
      }
    }
    if (failsLocal.length) extraFails.push(`persist ${route}: ${failsLocal.join("; ")}`);
    return failsLocal.length === 0;
  };

  const ROUTES = Object.keys(EXPECT_ACTIVE);

  // direct loads (there is no standalone /about route; it renders home,
  // so it is covered by the tab-based navigation below instead)
  for (const route of ROUTES) {
    if (route === "/about") continue;
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(380);
    await dockOk(page, route);
    await ctx.close();
  }

  // client-side navigation from "/"
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(380);

  const clickTab = async (sel) => {
    await page.evaluate((s) => document.querySelector(s).click(), sel);
    await page.waitForTimeout(380);
  };

  for (const route of ROUTES) {
    if (route === "/") continue;
    if (route === "/contact") {
      await page.goto(BASE + "/", { waitUntil: "networkidle" });
      await page.waitForTimeout(140);
      await clickTab(".dock-cta");
    } else if (route === "/weddings" || route === "/engagements" || route === "/commercial" || route === "/editorials") {
      await page.goto(BASE + "/", { waitUntil: "networkidle" });
      await page.waitForTimeout(140);
      await page.evaluate(() => document.querySelector("[data-dock-galleries]").click());
      await page.waitForTimeout(140);
      const key = route.slice(1);
      await page.evaluate((k) => {
        const a = Array.from(document.querySelectorAll(".dock-sheet .dock-cat")).find((x) => x.getAttribute("href") === `/${k}`);
        a.click();
      }, key);
      await page.waitForTimeout(380);
    } else if (route === "/stories" || route === "/about" || route === "/pricing") {
      await page.goto(BASE + "/", { waitUntil: "networkidle" });
      await page.waitForTimeout(140);
      if (route === "/about") {
        await clickTab('.dock-tab[data-tab="about"]');
      } else if (route === "/pricing") {
        await clickTab('.dock-tab[data-tab="pricing"]');
      } else {
        await page.evaluate(() => {
          history.pushState(null, "", "/stories");
          window.dispatchEvent(new PopStateEvent("popstate"));
        });
        await page.waitForTimeout(380);
      }
    }
    await dockOk(page, route);
  }

  // /pricing extras
  await clickTab('.dock-tab[data-tab="pricing"]');
  for (const pos of [0, 0.5, 1]) {
    await page.evaluate((p) => window.scrollTo(0, document.body.scrollHeight * p), pos);
    await page.waitForTimeout(140);
    await dockOk(page, "/pricing");
  }
  // sheet open/close
  await page.evaluate(() => document.querySelector("[data-dock-galleries]").click());
  await page.waitForTimeout(140);
  await page.evaluate(() => document.querySelector("[data-dock-galleries]").click());
  await page.waitForTimeout(350);
  await dockOk(page, "/pricing");
  // navigate away and back
  await clickTab('.dock-tab[data-tab="about"]');
  await clickTab('.dock-tab[data-tab="pricing"]');
  await dockOk(page, "/pricing");

  await ctx.close();
}

/* ---- GALLERIES SHEET ---- */
{
  const GBTN = "[data-dock-galleries]";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const openSheet = async (page) => {
    await page.click(GBTN);
    await page.waitForTimeout(700);
  };

  // 1. open geometry across viewports + routes
  for (const [vw, vh] of [[463, 801], [390, 844], [375, 667], [360, 640]]) {
    for (const route of ["/", "/pricing"]) {
      const ctx = await browser.newContext({ viewport: { width: vw, height: vh } });
      const page = await ctx.newPage();
      await page.goto(BASE + route, { waitUntil: "networkidle" });
      await page.waitForTimeout(600);
      await openSheet(page);
      const st = await page.evaluate(sheetStateFn);
      const fails = [];
      if (!st.exists) {
        extraFails.push(`sheet missing ${vw}x${vh} ${route}`);
        await ctx.close();
        continue;
      }
      if (!st.open) fails.push("not open");
      if (st.hidden) fails.push("hidden while open");
      if (st.rect.left < 12) fails.push(`left margin ${st.rect.left.toFixed(1)} < 12`);
      if (st.rect.right > vw - 12) fails.push(`right margin ${(vw - st.rect.right).toFixed(1)} < 12`);
      const gap = st.dockTop - st.rect.bottom;
      if (gap < 12 || gap > 20) fails.push(`dock gap ${gap.toFixed(1)} not 12-20`);
      if (st.radius !== "22px") fails.push(`radius ${st.radius}`);
      if (st.rows.length !== 6) fails.push(`rows=${st.rows.length} expected 6`);
      else {
        const mains = st.rows.filter((r) => !r.sub);
        const subs = st.rows.filter((r) => r.sub);
        if (mains.length !== 4 || subs.length !== 2) fails.push(`mains=${mains.length} subs=${subs.length}`);
      }
      if (!st.tagVisible) fails.push("tag not visible");
      if (st.rect.bottom > st.dockTop) fails.push("overlaps dock");
      if (!st.headerClear) fails.push("scrim covers header");
      if (!st.dockClear) fails.push("something covers dock");
      if (st.expanded !== "true") fails.push(`aria-expanded=${st.expanded}`);
      if (!st.lensBehind) fails.push("lens not behind galleries tab");
      if (route === "/pricing") {
        if (!st.bg.includes("252, 250, 248")) fails.push(`light bg ${st.bg}`);
      } else if (!st.bg.includes("26, 22, 19")) {
        fails.push(`dark bg ${st.bg}`);
      }
      for (const n of st.names) {
        if (n.tt !== "uppercase") fails.push(`"${n.text}" not uppercase`);
        if (n.ws !== "nowrap") fails.push(`"${n.text}" wraps`);
        if (n.right > st.rect.right - 4) fails.push(`"${n.text}" clipped right=${n.right.toFixed(1)}`);
        if (n.h > 40) fails.push(`"${n.text}" multiline h=${n.h.toFixed(1)}`);
      }
      if (fails.length) extraFails.push(`sheet ${vw}x${vh} ${route}: ${fails.join("; ")}`);
      await page.screenshot({ path: join(SHOTS, `sheet-${vw}x${vh}-${route === "/" ? "home" : route.slice(1)}.png`) });
      await ctx.close();
    }
  }

  // 2. row geometry, incl. short screens
  for (const [vw, vh, mh, sh] of [[463, 801, 70, 56], [320, 568, 60, 48]]) {
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh } });
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    await openSheet(page);
    const st = await page.evaluate(sheetStateFn);
    for (const r of st.rows) {
      const want = r.sub ? sh : mh;
      if (Math.abs(r.h - want) > 2) extraFails.push(`row height ${r.h} (sub=${r.sub}) expected ${want} @ ${vw}x${vh}`);
    }
    for (const t of st.thumbRects) {
      if (Math.abs(t.w - 54) > 1 || Math.abs(t.h - 54) > 1) extraFails.push(`thumb ${t.w}x${t.h} @ ${vw}x${vh}`);
      if (t.radius !== "15px") extraFails.push(`thumb radius ${t.radius}`);
    }
    for (const c of st.numColors) {
      if (c.replace(/\s/g, "") !== "rgba(171,24,44,0.8)") extraFails.push(`num color ${c}`);
    }
    await ctx.close();
  }

  // 3. smoothness: 4x CPU throttle, rAF frame times, transitions, fade
  {
    const ctx = await browser.newContext({ viewport: { width: 463, height: 801 } });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(600);

    const before = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".dock-sheet")).opacity));

    const stopRec = () => page.evaluate(() => { window.__loopOn = false; return window.__frames.slice(); });

    // open: start rAF recorder, trigger the toggle, and sample opacity at 50/500ms
    await page.evaluate(async () => {
      const s = document.querySelector(".dock-sheet");
      const btn = document.querySelector("[data-dock-galleries]");
      window.__frames = [];
      window.__loopOn = true;
      let last = performance.now();
      const loop = (t) => {
        if (!window.__loopOn) return;
        window.__frames.push(t - last);
        last = t;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      const t0 = performance.now();
      btn.click();
      const out = [];
      await new Promise((r) => setTimeout(() => { out.push({ t: performance.now() - t0, op: parseFloat(getComputedStyle(s).opacity) }); r(); }, 50));
      await new Promise((r) => setTimeout(() => { out.push({ t: performance.now() - t0, op: parseFloat(getComputedStyle(s).opacity) }); r(); }, 450));
      window.__opSamples = out;
    });
    await page.waitForTimeout(600);
    const openFrames = await stopRec();
    const opSamples = await page.evaluate(() => window.__opSamples);
    const props = await page.evaluate(() => getComputedStyle(document.querySelector(".dock-sheet")).transitionProperty);

    // close
    await page.evaluate(() => {
      const btn = document.querySelector("[data-dock-galleries]");
      window.__frames = [];
      window.__loopOn = true;
      let last = performance.now();
      const loop = (t) => {
        if (!window.__loopOn) return;
        window.__frames.push(t - last);
        last = t;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      btn.click();
    });
    await page.waitForTimeout(500);
    const closeFrames = await stopRec();

    const maxDelta = (arr) => arr.reduce((a, b) => Math.max(a, b), 0);
    const avgDelta = (arr) => arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length);
    const om = maxDelta(openFrames);
    const cm = maxDelta(closeFrames);
    console.log("\n== SHEET FRAME TIMES (4x CPU throttle) ==");
    console.log(`open  max=${om.toFixed(1)}ms avg=${avgDelta(openFrames).toFixed(1)}ms (${openFrames.length} frames)`);
    console.log(`close max=${cm.toFixed(1)}ms avg=${avgDelta(closeFrames).toFixed(1)}ms (${closeFrames.length} frames)`);
    if (om > 50) extraFails.push(`open frame max ${om.toFixed(1)}ms > 50`);
    if (cm > 50) extraFails.push(`close frame max ${cm.toFixed(1)}ms > 50`);
    const pList = props.split(",").map((p) => p.trim()).filter(Boolean);
    for (const p of pList) {
      if (p !== "opacity" && p !== "transform") extraFails.push(`transition property "${p}"`);
    }
    if (pList.length !== 2) extraFails.push(`transition props "${props}"`);
    const op0 = opSamples[0];
    const op1 = opSamples[1];
    if (before !== 0) extraFails.push(`closed opacity ${before}`);
    if (!(op0.op < 1)) extraFails.push(`opacity@${Math.round(op0.t)}ms=${op0.op} not mid-fade`);
    if (!(op1.op >= 0.99)) extraFails.push(`opacity@${Math.round(op1.t)}ms=${op1.op} not done`);
    if (!(op1.op > op0.op)) extraFails.push(`opacity not increasing (${op0.op} -> ${op1.op})`);

    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await ctx.close();
  }

  // 4. behaviour: scrim / Esc / link / scroll / route close, reopen-during-close,
  //    thumbnails load once and are not re-requested
  {
    const waitHidden = async (page) => {
      await page.waitForTimeout(560);
      return page.evaluate(() => {
        const s = document.querySelector(".dock-sheet");
        const sc = document.querySelector(".dock-scrim");
        return { hidden: s.hidden, scrimHidden: sc.hidden, display: getComputedStyle(s).display };
      });
    };

    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();

    await page.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    await openSheet(page);
    await page.mouse.click(20, 120);
    const h1 = await waitHidden(page);
    if (!h1.hidden || !h1.scrimHidden) extraFails.push(`scrim tap did not hide ${JSON.stringify(h1)}`);

    await openSheet(page);
    await page.keyboard.press("Escape");
    const h2 = await waitHidden(page);
    if (!h2.hidden) extraFails.push("Esc did not hide");

    await openSheet(page);
    await page.click(".dock-sheet .dock-cat");
    const h3 = await waitHidden(page);
    const hashAfterLink = await page.evaluate(() => location.hash);
    if (!h3.hidden) extraFails.push("link tap did not hide");
    if (!hashAfterLink.startsWith("#weddings")) extraFails.push(`link nav hash=${hashAfterLink}`);

    await page.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    await openSheet(page);
    await page.evaluate(() => window.scrollTo(0, 600));
    const h4 = await waitHidden(page);
    if (!h4.hidden) extraFails.push("page scroll did not hide");

    await openSheet(page);
    await page.evaluate(() => { history.pushState(null, "", "/about"); window.dispatchEvent(new PopStateEvent("popstate")); });
    const h5 = await waitHidden(page);
    if (!h5.hidden) extraFails.push("route change did not hide");

    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await page.click(GBTN);
    await page.waitForTimeout(650);
    await page.click(GBTN);
    await page.waitForTimeout(120);
    const midClose = await page.evaluate(() => ({
      hidden: document.querySelector(".dock-sheet").hidden,
      on: document.querySelector(".dock-sheet").classList.contains("on")
    }));
    await page.click(GBTN);
    await page.waitForTimeout(700);
    const reopened = await page.evaluate(() => ({
      on: document.querySelector(".dock-sheet").classList.contains("on"),
      hidden: document.querySelector(".dock-sheet").hidden,
      expanded: document.querySelector("[data-dock-galleries]").getAttribute("aria-expanded"),
      opacity: parseFloat(getComputedStyle(document.querySelector(".dock-sheet")).opacity)
    }));
    if (midClose.hidden) extraFails.push("sheet hidden mid-close");
    if (!reopened.on || reopened.hidden || reopened.expanded !== "true" || reopened.opacity < 0.99) {
      extraFails.push(`reopen during close failed ${JSON.stringify(reopened)}`);
    }

    await ctx.close();
  }

  {
    const ctx = await browser.newContext({ viewport: { width: 463, height: 801 } });
    const page = await ctx.newPage();
    const counted = [];
    page.on("request", (req) => {
      if (req.url().includes("/seed/kr-")) counted.push(req.url());
    });
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    const beforeCount = counted.length;
    await page.click(GBTN);
    await page.waitForFunction(() => document.querySelectorAll(".dock-cat-thumb.ld").length === 0, null, { timeout: 6000 }).catch(() => {});
    const stillLd = await page.evaluate(() => document.querySelectorAll(".dock-cat-thumb.ld").length);
    const afterFirst = counted.length;
    await page.waitForTimeout(300);
    await page.click(GBTN);
    await page.waitForTimeout(650);
    await page.click(GBTN);
    await page.waitForTimeout(700);
    const afterSecond = counted.length;
    if (stillLd !== 0) extraFails.push(`thumbs still loading ld=${stillLd}`);
    if (afterSecond !== afterFirst) extraFails.push(`second open re-requested images (${afterFirst} -> ${afterSecond})`);
    console.log(`thumb requests: baseline=${beforeCount} afterFirst=${afterFirst} afterSecond=${afterSecond}`);
    await ctx.close();
  }

  // 5. light theme on /pricing and /contact: colors + contrast >= 4.5
  {
    for (const route of ["/pricing", "/contact"]) {
      const ctx = await browser.newContext({ viewport: { width: 463, height: 801 } });
      const page = await ctx.newPage();
      await page.goto(BASE + route, { waitUntil: "networkidle" });
      await page.waitForTimeout(600);
      await openSheet(page);
      const st = await page.evaluate(sheetStateFn);
      const bgC = parseColor(st.bg);
      if (!bgC || Math.abs(bgC.r - 252) > 3 || Math.abs(bgC.g - 250) > 3 || Math.abs(bgC.b - 248) > 3) {
        extraFails.push(`${route}: light bg ${st.bg}`);
      } else {
        const sheetOver = composite(bgC, { r: 18, g: 16, b: 13, a: 1 });
        const texts = [{ label: "tag", color: st.tagColor }, ...st.names.map((n) => ({ label: n.text, color: n.color }))];
        for (const t of texts) {
          const fc = parseColor(t.color);
          if (!fc) {
            extraFails.push(`${route}: unparsable color ${t.color}`);
            continue;
          }
          const eff = composite(fc, sheetOver);
          const ratio = contrastOf(eff, sheetOver);
          if (ratio < 4.5) extraFails.push(`${route}: "${t.label}" contrast ${ratio.toFixed(2)} < 4.5`);
        }
      }
      await ctx.close();
    }
  }
}

} finally {
  await browser.close();
  server.kill();
}

console.log("\n== MOBILE CHECK RESULTS ==");
console.log("viewport | route | ok | fails");
let anyFail = false;
for (const r of results) {
  if (!r.ok) anyFail = true;
  console.log(`${r.viewport} | ${r.route} | ${r.ok ? "PASS" : "FAIL"} | ${r.fails.join("; ")}`);
}
console.log("\n== MEASURED vs TARGET @ 455x803 (portrait) ==");
console.log("label | measured x% | target x% | measured y% | target y%");
for (const m of measured455) {
  const tx = m.target ? m.target.x : "-";
  const ty = m.target ? m.target.y : "-";
  console.log(`${m.label} | ${m.x} | ${tx} | ${m.y} | ${ty}`);
}
if (extraFails.length) {
  console.log("\n== EXTRA FAILURES (labels / persistence) ==");
  for (const f of extraFails) console.log(" - " + f);
} else {
  console.log("\nextra suites: no failures");
}
process.exit(anyFail || extraFails.length ? 1 : 0);
