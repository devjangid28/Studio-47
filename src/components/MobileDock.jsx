import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORIES, thumb } from "../data/content.js";

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SHEET_MS = 450;

const GALLERY_PATHS = new Set([
  "/weddings",
  "/engagements",
  "/commercial",
  "/editorials",
  "/stories",
  "/editorials/exchange"
]);

const CAT_BY_KEY = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

const SHEET_ROWS = [
  { type: "main", cat: CAT_BY_KEY.weddings, href: "/weddings" },
  { type: "sub", label: CAT_BY_KEY.weddings.subLinks[0].label, href: "/stories" },
  { type: "main", cat: CAT_BY_KEY.engagements, href: "/engagements" },
  { type: "main", cat: CAT_BY_KEY.commercial, href: "/commercial" },
  { type: "main", cat: CAT_BY_KEY.editorials, href: "/editorials" },
  { type: "sub", label: CAT_BY_KEY.editorials.subLinks[0].label, href: "/editorials/exchange" }
];

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 11.2 12 4.8l7.5 6.4" />
      <path d="M6.7 9.9V19h10.6V9.9" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="6.7" height="6.7" rx="1.6" />
      <rect x="13.3" y="4" width="6.7" height="6.7" rx="1.6" />
      <rect x="4" y="13.3" width="6.7" height="6.7" rx="1.6" />
      <rect x="13.3" y="13.3" width="6.7" height="6.7" rx="1.6" />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12.3 3.3H5.6a2.3 2.3 0 0 0-2.3 2.3v6.7c0 .61.24 1.2.67 1.63l7.1 7.1a2.3 2.3 0 0 0 3.25 0l5.75-5.75a2.3 2.3 0 0 0 0-3.25l-7.1-7.1a2.3 2.3 0 0 0-1.63-.67Z" />
      <circle cx="8.2" cy="8.2" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8.1" r="3.4" />
      <path d="M5.3 19.6c.9-3.5 3.5-5.3 6.7-5.3s5.8 1.8 6.7 5.3" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.6" y="5.6" width="16.8" height="12.8" rx="2.4" />
      <path d="m4.6 7.4 7.4 5.7 7.4-5.7" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h13" />
      <path d="m13 6.6 5.4 5.4-5.4 5.4" />
    </svg>
  );
}

function catThumb(key) {
  const cat = CATEGORIES.find((c) => c.key === key);
  return cat && cat.gallery.length ? thumb(cat.gallery[0]) : "";
}

function currentPath() {
  if (typeof window === "undefined") return "";
  return window.location.pathname.replace(/\/+$/, "") || "/";
}

export default function MobileDock({
  view,
  menuOpen,
  onHome,
  onGallery,
  onPricing,
  onAbout,
  onInquire,
  onStories
}) {
  const dockRef = useRef(null);
  const lensRef = useRef(null);
  const sheetRef = useRef(null);
  const scrimRef = useRef(null);
  const galleriesBtnRef = useRef(null);

  const activeTabRef = useRef(null);
  const placeLensRef = useRef(() => {});
  const sheetOpenRef = useRef(false);
  const hideTimerRef = useRef(null);
  const willTimerRef = useRef(null);
  const thumbsStartedRef = useRef(false);
  const [navTick, setNavTick] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  /* ---- all visual dock state lives in React so it survives re-renders ---- */
  const [entered, setEntered] = useState(false);
  const [labelMode, setLabelMode] = useState("");
  const [kbOpen, setKbOpen] = useState(false);

  const path = currentPath();
  const inGallery = GALLERY_PATHS.has(path);
  const activeTab =
    view === "home" && !inGallery
      ? "home"
      : view === "pricing"
        ? "pricing"
        : view === "about"
          ? "about"
          : view === "contact"
            ? null
            : inGallery || view !== "contact"
              ? "galleries"
              : null;

  const theme = view === "contact" || view === "pricing" ? "light" : "dark";

  const dockClass = [
    "dock",
    theme === "light" ? "dock-light" : "dock-dark",
    entered ? "dock-in" : "",
    menuOpen ? "dock-hidden" : "",
    kbOpen ? "dock-kb" : "",
    labelMode
  ]
    .filter(Boolean)
    .join(" ");

  /* ---- lens ---- */
  useEffect(() => {
    const dock = dockRef.current;
    const lens = lensRef.current;
    if (!dock || !lens) return;

    const visible = () => getComputedStyle(dock).display !== "none";
    const tabEl = (key) => (key ? dock.querySelector(`[data-tab="${key}"]`) : null);

    const place = (key, noAnim) => {
      const t = tabEl(key);
      if (!t) {
        lens.classList.remove("on");
        return;
      }
      if (noAnim) lens.style.transition = "none";
      lens.style.width = `${t.offsetWidth}px`;
      lens.style.transform = `translateX(${t.offsetLeft}px)`;
      if (noAnim) {
        void lens.offsetWidth;
        lens.style.transition = "";
      }
      lens.classList.add("on");
    };

    placeLensRef.current = place;
    activeTabRef.current = activeTab;
    if (visible()) place(activeTab, true);

    const onResize = () => {
      if (visible()) place(activeTabRef.current, false);
    };
    const onPageshow = (e) => {
      if (e.persisted) {
        if (sheetOpenRef.current) {
          sheetOpenRef.current = false;
          setSheetOpen(false);
        }
        const s = sheetRef.current;
        const sc = scrimRef.current;
        if (s) {
          s.classList.remove("on");
          s.hidden = true;
        }
        if (sc) {
          sc.classList.remove("on");
          sc.hidden = true;
        }
        if (galleriesBtnRef.current) {
          galleriesBtnRef.current.setAttribute("aria-expanded", "false");
          if (activeTabRef.current !== "galleries") {
            galleriesBtnRef.current.classList.remove("is-current");
          }
        }
        if (visible()) place(activeTabRef.current, true);
      }
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    window.addEventListener("pageshow", onPageshow);
    const bumpTick = () => setNavTick((n) => n + 1);
    window.addEventListener("popstate", bumpTick);
    window.addEventListener("hashchange", bumpTick);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.removeEventListener("pageshow", onPageshow);
      window.removeEventListener("popstate", bumpTick);
      window.removeEventListener("hashchange", bumpTick);
    };
  }, [activeTab, navTick]);

  /* ---- 3-step reversible label fit ---- */
  const fitDockLabels = useCallback(() => {
    const dock = dockRef.current;
    if (!dock) return;
    if (window.innerWidth > 820 && window.innerHeight > 480) {
      setLabelMode("");
      return;
    }
    if (getComputedStyle(dock).display === "none") return;

    const tabs = Array.from(dock.querySelectorAll(".dock-tab"));
    if (!tabs.length) return;

    const measure = (tab, mode) => {
      const lab = tab.querySelector(".dock-lab");
      const cs = lab ? getComputedStyle(lab) : getComputedStyle(tab);
      const fs = mode === "compact" ? "9px" : mode === "min" ? "8.5px" : cs.fontSize;
      const ls = mode === "compact" ? "0.02em" : mode === "min" ? "0" : cs.letterSpacing;
      const span = document.createElement("span");
      span.style.cssText =
        "visibility:hidden;position:absolute;left:-9999px;top:0;white-space:nowrap;display:inline-block;line-height:1;text-transform:uppercase;";
      span.style.fontFamily = cs.fontFamily;
      span.style.fontWeight = cs.fontWeight;
      span.style.fontSize = fs;
      span.style.letterSpacing = ls;
      const labEl = tab.querySelector(".dock-lab");
      span.textContent = labEl ? labEl.textContent.trim() : "";
      document.body.appendChild(span);
      const w = span.offsetWidth;
      span.remove();
      return w;
    };

    const innerW = (t) => t.clientWidth - 4;
    const fits = (mode) => tabs.every((t) => measure(t, mode) <= innerW(t) + 1);

    let mode = "";
    if (!fits("")) mode = "labels-compact";
    if (mode && !fits("labels-compact")) mode = "labels-min";
    if (mode && !fits("labels-min")) mode = "labels-hidden";
    setLabelMode(mode);
  }, []);

  /* ---- entrance + initial fit ---- */
  useEffect(() => {
    const t = setTimeout(() => {
      setEntered(true);
      requestAnimationFrame(() => requestAnimationFrame(fitDockLabels));
    }, 300);
    const fontT = setTimeout(() => {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => requestAnimationFrame(fitDockLabels));
      }
    }, 50);
    return () => {
      clearTimeout(t);
      clearTimeout(fontT);
    };
  }, [fitDockLabels]);

  /* ---- re-fit on resize / orientation / route / sheet-menu close ---- */
  useEffect(() => {
    const onResize = () => requestAnimationFrame(fitDockLabels);
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    window.addEventListener("pageshow", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.removeEventListener("pageshow", onResize);
    };
  }, [fitDockLabels]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(fitDockLabels));
    return () => cancelAnimationFrame(raf);
  }, [view, menuOpen, sheetOpen, fitDockLabels]);

  /* ---- hide while a text field is focused ---- */
  useEffect(() => {
    const isField = (el) => el && el.closest && el.closest("input[type='text'], input[type='email'], input[type='tel'], textarea");
    const onIn = (e) => {
      if (isField(e.target)) setKbOpen(true);
    };
    const onOut = (e) => {
      if (isField(e.target) && !isField(e.relatedTarget)) setKbOpen(false);
    };
    const onVpResize = () => {
      const vp = window.visualViewport;
      if (vp && vp.height >= window.innerHeight - 2) setKbOpen(false);
    };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", onVpResize);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
      if (window.visualViewport) window.visualViewport.removeEventListener("resize", onVpResize);
      setKbOpen(false);
    };
  }, []);

  /* ---- safety net: if the dock is invisible after a route change, reset ---- */
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const dock = dockRef.current;
        if (!dock) return;
        const cs = getComputedStyle(dock);
        const r = dock.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const hit = document.elementFromPoint(cx, cy);
        const broken =
          cs.display === "none" ||
          cs.opacity === "0" ||
          r.bottom < 0 ||
          r.top > window.innerHeight ||
          (hit && !dock.contains(hit));
        if (broken) {
          console.error("dock safety reset on route", window.location.pathname);
          setKbOpen(false);
          setEntered(true);
          requestAnimationFrame(() => requestAnimationFrame(fitDockLabels));
        }
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [view, fitDockLabels]);

  /* ---- sheet helpers ---- */
  const openSheet = () => {
    const sheet = sheetRef.current;
    const scrim = scrimRef.current;
    const btn = galleriesBtnRef.current;
    if (!sheet || !scrim || !btn) return;
    clearTimeout(hideTimerRef.current);
    if (!thumbsStartedRef.current) startThumbs();
    sheetOpenRef.current = true;
    setSheetOpen(true);
    sheet.hidden = false;
    scrim.hidden = false;
    void sheet.offsetWidth;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        sheet.classList.add("on");
        scrim.classList.add("on");
      })
    );
    sheet.style.willChange = "transform, opacity";
    clearTimeout(willTimerRef.current);
    willTimerRef.current = setTimeout(() => {
      sheet.style.willChange = "";
    }, 600);
    btn.setAttribute("aria-expanded", "true");
    btn.classList.add("is-current");
    placeLensRef.current("galleries", REDUCED);
    const first = sheet.querySelector("a");
    if (first) first.focus({ preventScroll: true });
  };

  const closeSheet = (instant) => {
    const sheet = sheetRef.current;
    const scrim = scrimRef.current;
    const btn = galleriesBtnRef.current;
    if (!sheetOpenRef.current) return;
    sheetOpenRef.current = false;
    setSheetOpen(false);
    if (sheet) {
      sheet.classList.remove("on");
      sheet.style.willChange = "transform, opacity";
      clearTimeout(willTimerRef.current);
      willTimerRef.current = setTimeout(() => {
        sheet.style.willChange = "";
      }, 600);
    }
    if (scrim) scrim.classList.remove("on");
    if (btn) {
      btn.setAttribute("aria-expanded", "false");
      if (activeTabRef.current !== "galleries") btn.classList.remove("is-current");
    }
    placeLensRef.current(activeTabRef.current, REDUCED);
    if (sheet && sheet.contains(document.activeElement) && btn) {
      btn.focus({ preventScroll: true });
    }
    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (sheet) sheet.hidden = true;
      if (scrim) scrim.hidden = true;
    }, instant || REDUCED ? 0 : SHEET_MS);
  };

  const toggleSheet = () => {
    if (sheetOpenRef.current) closeSheet();
    else openSheet();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && sheetOpenRef.current) closeSheet();
    };
    const onScroll = (e) => {
      if (!sheetOpenRef.current) return;
      const t = e.target;
      if (t && t.nodeType === 1 && typeof t.closest === "function" && t.closest("[data-dock-sheet]")) return;
      closeSheet();
    };
    const onRoute = () => {
      if (sheetOpenRef.current) closeSheet();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onRoute);
    window.addEventListener("hashchange", onRoute);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onRoute);
      window.removeEventListener("hashchange", onRoute);
      clearTimeout(hideTimerRef.current);
      clearTimeout(willTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- lazy-load sheet thumbnails (once, cached for later opens) ---- */
  const startThumbs = useCallback(() => {
    const sheet = sheetRef.current;
    if (!sheet || thumbsStartedRef.current) return;
    thumbsStartedRef.current = true;
    sheet.querySelectorAll("[data-dock-thumb]").forEach((el) => {
      if (el.dataset.loaded) return;
      const url = el.getAttribute("data-dock-thumb");
      if (!url) return;
      el.dataset.loaded = "1";
      const img = new Image();
      img.onload = () => {
        el.style.backgroundImage = `url(${url})`;
        el.classList.remove("ld");
      };
      img.onerror = () => {
        el.classList.remove("ld");
      };
      img.src = url;
    });
  }, []);

  useEffect(() => {
    const load = () => startThumbs();
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(load, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [startThumbs]);

  const goTab = (key, fn) => (e) => {
    e.preventDefault();
    if (!REDUCED) placeLensRef.current(key, false);
    else placeLensRef.current(key, true);
    fn();
  };

  const sheetGo = (fn) => (e) => {
    e.preventDefault();
    closeSheet();
    fn();
  };

  return (
    <>
      <div
        className="dock-scrim"
        data-dock-scrim
        ref={scrimRef}
        hidden
        onClick={() => closeSheet()}
      />
      <nav
        className={`dock-sheet${theme === "light" ? " is-light" : ""}`}
        id="dock-sheet"
        data-dock-sheet
        ref={sheetRef}
        aria-label="Galleries"
        hidden
      >
        <span className="lab dock-sheet-tag" style={{ "--i": 0 }}>The galleries</span>
        {SHEET_ROWS.map((row, i) =>
          row.type === "main" ? (
            <a
              key={row.cat.key}
              className="dock-cat"
              href={row.href}
              style={{ "--i": i + 1 }}
              onClick={sheetGo(() => onGallery(row.cat.key))}
            >
              <span className="lab dock-cat-num">{row.cat.num}</span>
              <span className="dock-cat-name">{row.cat.label}</span>
              <span
                className="dock-cat-thumb ld"
                data-dock-thumb={catThumb(row.cat.key)}
                aria-hidden="true"
              />
            </a>
          ) : (
            <a
              key={`sub-${i}`}
              className="dock-cat dock-cat--sub"
              href={row.href}
              style={{ "--i": i + 1 }}
              onClick={sheetGo(() => onStories())}
            >
              <span className="dock-cat-name dock-cat-name--sub">{row.label}</span>
              <span className="dock-sub-arrow" aria-hidden="true"><ArrowIcon /></span>
            </a>
          )
        )}
      </nav>

      <nav
        className={dockClass}
        data-dock
        data-active={activeTab || ""}
        ref={dockRef}
        aria-label="Primary"
      >
        <div className="dock-main">
          <span className="dock-lens" data-dock-lens ref={lensRef} aria-hidden="true" />
          <a
            className={`dock-tab${activeTab === "home" ? " is-current" : ""}`}
            data-tab="home"
            href="#home"
            aria-current={activeTab === "home" ? "page" : undefined}
            onClick={goTab("home", onHome)}
          >
            <HomeIcon />
            <span className="lab dock-lab">Home</span>
          </a>
          <button
            className={`dock-tab${activeTab === "galleries" ? " is-current" : ""}`}
            type="button"
            data-tab="galleries"
            data-dock-galleries
            ref={galleriesBtnRef}
            aria-expanded="false"
            aria-controls="dock-sheet"
            aria-haspopup="true"
            onClick={toggleSheet}
          >
            <GridIcon />
            <span className="lab dock-lab">Galleries</span>
          </button>
          <a
            className={`dock-tab${activeTab === "pricing" ? " is-current" : ""}`}
            data-tab="pricing"
            href="#pricing"
            aria-current={activeTab === "pricing" ? "page" : undefined}
            onClick={goTab("pricing", onPricing)}
          >
            <TagIcon />
            <span className="lab dock-lab">Pricing</span>
          </a>
          <a
            className={`dock-tab${activeTab === "about" ? " is-current" : ""}`}
            data-tab="about"
            href="#about"
            aria-current={activeTab === "about" ? "page" : undefined}
            onClick={goTab("about", onAbout)}
          >
            <UserIcon />
            <span className="lab dock-lab">About</span>
          </a>
        </div>

        <a
          className={`dock-cta${activeTab === null ? " is-current" : ""}`}
          href="#contact"
          aria-label="Inquire"
          onClick={(e) => {
            e.preventDefault();
            onInquire();
          }}
        >
          <MailIcon />
          <span className="lab dock-lab">Inquire</span>
        </a>
      </nav>
    </>
  );
}
