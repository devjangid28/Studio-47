import { useEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { CATEGORIES } from "../data/content.js";

const CYCLE = 6000;
const SWITCH_DELAY = 1150;
const INTRO_LEN = 1.35;
const INTRO_STAGGER = 0.055;

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function visitOffset() {
  const KEY = "kr-visits";
  try {
    const v = parseInt(sessionStorage.getItem(KEY) || "0", 10);
    sessionStorage.setItem(KEY, String(v + 1));
    return v;
  } catch {
    return 0;
  }
}

const BKG_W = 2 / 3;
function bkg(id, w) {
  return `https://picsum.photos/seed/kr-bg-${id}/${w}/${Math.round(w * BKG_W)}`;
}
function bkgPortrait(id, w) {
  return `https://picsum.photos/seed/kr-bg-${id}/${w}/${Math.round(w * (4 / 3))}`;
}
function poolFor(cat) {
  return cat.pool.map((id) => {
    const s = bkg(id, 1920);
    const ss = [1280, 1920, 2560, 3840]
      .map((w) => `${bkg(id, w)} ${w}w`)
      .join(", ");
    const ps = [1280, 1920, 2560]
      .map((w) => `${bkgPortrait(id, w)} ${w}w`)
      .join(", ");
    return { id, s, ss, ps };
  });
}

export default function Hero({ menuOpen, onSelect, onNavigate }) {
  const pools = useMemo(() => CATEGORIES.map(poolFor), []);

  const navRef = useRef(null);
  const rowsRef = useRef([]);
  const framesRef = useRef([]);
  const cellsRef = useRef(new Map());
  const activeRef = useRef(-1);
  const cycleRef = useRef(null);
  const hoverRef = useRef(false);
  const leaveTimerRef = useRef(null);
  const advTimersRef = useRef([]);

  const stopCycle = () => {
    if (cycleRef.current) {
      clearInterval(cycleRef.current);
      cycleRef.current = null;
    }
  };

  const startCycle = () => {
    navRef.current && navRef.current.classList.add("idx-cycling");
    if (REDUCED) return;
    stopCycle();
    cycleRef.current = setInterval(() => {
      show(activeRef.current + 1);
    }, CYCLE);
  };

  const dwellEls = () =>
    rowsRef.current
      .map((r) => r && r.querySelector(".idx-dwell"))
      .filter(Boolean);

  const dwell = (i) => {
    if (REDUCED) return;
    const els = dwellEls();
    if (!els.length) return;
    gsap.killTweensOf(els);
    els.forEach((el, j) => {
      if (j !== i) gsap.set(el, { opacity: 0 });
    });
    const target = els[i];
    if (!target) return;
    gsap.set(target, { opacity: 0, scaleX: 0 });
    gsap.to(target, { opacity: 1, duration: 0.5, ease: "power1.out" });
    gsap.to(target, { scaleX: 1, duration: CYCLE / 1000, ease: "sine.inOut" });
  };

  const show = (index) => {
    const n = CATEGORIES.length;
    const i = ((index % n) + n) % n;
    const prev = activeRef.current;
    if (prev !== -1 && prev !== i) {
      if (advTimersRef.current[prev]) clearTimeout(advTimersRef.current[prev]);
      advTimersRef.current[prev] = setTimeout(() => advancePool(prev), SWITCH_DELAY);
    }
    activeRef.current = i;
    framesRef.current.forEach((f, j) => {
      if (f) f.style.opacity = j === i ? "1" : "0";
    });
    rowsRef.current.forEach((r, j) => {
      if (r) r.classList.toggle("is-active", j === i);
    });
    dwell(i);
  };

  const advancePool = (ci) => {
    const st = poolsRef.current[ci];
    if (!st) return;
    let t = (st.at + 1) % st.list.length;
    for (let c = st.list.length; st.bad.has(t) && c > 0; c--) {
      t = (t + 1) % st.list.length;
    }
    if (st.bad.has(t) || t === st.at) return;
    preload(ci, t);
    if (!st.ready.has(t)) return;
    const item = st.list[t];
    const frame = framesRef.current[ci];
    if (!frame) return;
    frame.srcset = item.ss;
    frame.src = item.s;
    const pic = frame.parentElement;
    const srcEl =
      pic && pic.tagName === "PICTURE" ? pic.querySelector("source") : null;
    if (srcEl) srcEl.srcset = item.ps || item.ss;
    st.at = t;
    preload(ci, (t + 1) % st.list.length);
  };

  const poolsRef = useRef(null);
  const preload = (ci, pi) => {
    const st = poolsRef.current[ci];
    if (!st) return;
    const item = st.list[pi];
    if (!item || st.seen.has(item.id)) return;
    st.seen.add(item.id);
    const img = new Image();
    img.sizes = "100vw";
    img.srcset = item.ss;
    const done = () => st.ready.add(item.id);
    img.onerror = () => st.bad.add(item.id);
    img.src = item.s;
    if (img.decode) {
      img.decode().then(done, () => {
        if (img.complete) done();
        else img.onload = done;
      });
    } else {
      img.onload = done;
    }
  };

  const preloadAll = () => {
    let d = 0;
    poolsRef.current.forEach((st) => {
      st.list.forEach((_item, pi) => {
        setTimeout(() => preload(ciFor(st), pi), d);
        d += 120;
      });
    });
  };

  const ciFor = (st) => poolsRef.current.indexOf(st);

  useEffect(() => {
    poolsRef.current = pools.map((list) => ({
      list,
      at: -1,
      ready: new Set(),
      seen: new Set(),
      bad: new Set(),
    }));

    const showFirstFrame = () => {
      const f0 = framesRef.current[0];
      if (!f0) return;
      const apply = () => requestAnimationFrame(() => {
        f0.style.opacity = "1";
      });
      if (f0.complete && f0.naturalWidth) {
        if (f0.decode) f0.decode().then(apply, apply);
        else apply();
      } else {
        f0.addEventListener("load", () => {
          if (f0.decode) f0.decode().then(apply, apply);
          else apply();
        }, { once: true });
        f0.addEventListener("error", apply, { once: true });
        setTimeout(apply, 2500);
      }
    };
    showFirstFrame();

    const buildChars = () => {
      if (REDUCED) return;
      CATEGORIES.forEach((cat, i) => {
        const row = rowsRef.current[i];
        if (!row) return;
        const base = Array.from(row.querySelectorAll(".idx-c > .idx-ch"));
        const red = Array.from(row.querySelectorAll(".idx-red > .idx-ch"));
        if (!base.length || !red.length) return;
        gsap.set(red, { yPercent: 115 });
        const tl = gsap
          .timeline({ paused: true })
          .to(base, { duration: 0.45, ease: "power2.in", yPercent: -115, stagger: 0.016 }, 0)
          .to(red, { duration: 0.85, ease: "expo.out", yPercent: 0, stagger: 0.02 }, 0.12);
        const r = 0.15 + i * 0.14;
        gsap.set(base, { yPercent: 112 });
        const intro = gsap.to(base, {
          yPercent: 0,
          duration: INTRO_LEN,
          ease: "expo.out",
          stagger: INTRO_STAGGER,
          delay: r,
          paused: true,
        });
        const num = rowsRef.current[i] && rowsRef.current[i].querySelector(".idx-num");
        let numTween = null;
        if (num) {
          gsap.set(num, { opacity: 0, y: 14 });
          numTween = gsap.to(num, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            delay: r + INTRO_STAGGER * (base.length - 1) + 0.5,
            paused: true,
          });
        }
        cellsRef.current.set(cat.key, { tl, intro, num: numTween });
      });
    };
    buildChars();

    const runIntro = () => {
      const stories = rowsRef.current
        .map((r) => r && r.querySelector(".idx-stories"))
        .filter(Boolean);
      const first = cellsRef.current.get(CATEGORIES[0].key);
      if (REDUCED) {
        show(0);
        return;
      }
      cellsRef.current.forEach((c) => {
        c.intro && c.intro.play();
        c.num && c.num.play();
      });
      if (stories.length) {
        gsap.set(stories, { opacity: 0, y: 12 });
        gsap.to(stories, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out", delay: 1.9 });
      }
      if (first && first.intro) {
        const t = first.intro.duration();
        const E = t > 0 ? Math.min(1, (Math.max(0, t - INTRO_LEN) + 0.6644 * INTRO_LEN) / t) : 1;
        first.intro.eventCallback("onUpdate", () => {
          if (first.intro.progress() >= E) startCycle();
        });
        first.intro.eventCallback("onComplete", startCycle);
        if (first.intro.progress() >= E) startCycle();
      } else {
        startCycle();
      }
      show(0);
    };

    preloadAll();
    runIntro();

    const onVis = () => {
      if (document.hidden) {
        stopCycle();
      } else if (!hoverRef.current && !menuOpen) {
        startCycle();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stopCycle();
      document.removeEventListener("visibilitychange", onVis);
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
      advTimersRef.current.forEach((t) => clearTimeout(t));
      advTimersRef.current = [];
      cellsRef.current.forEach((c) => {
        c.tl && c.tl.kill();
        c.intro && c.intro.kill();
        c.num && c.num.kill();
      });
      cellsRef.current.clear();
      gsap.killTweensOf(dwellEls());
      rowsRef.current.forEach((r) => {
        if (r) r.classList.remove("is-active");
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (menuOpen) {
      hoverRef.current = true;
      stopCycle();
      if (!REDUCED) {
        cellsRef.current.forEach((c) => {
          c.tl && c.tl.timeScale(2.2).reverse();
        });
      }
    } else {
      hoverRef.current = false;
      if (!REDUCED) startCycle();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  /* Mark the page as home so html/body lock scroll on phones. */
  useEffect(() => {
    document.documentElement.classList.add("is-home");
    document.body.classList.add("is-home");
    return () => {
      document.documentElement.classList.remove("is-home");
      document.body.classList.remove("is-home");
    };
  }, []);

  /* Phone auto-fit: shrink category words AND sub-links so they never
     overflow the right edge (min 24px gutter). If a word still cannot
     fit at its minimum size, reduce its row stagger by up to 50%. */
  useEffect(() => {
    const MIN_WORD = 20;
    const MIN_SUB = 13;
    const LIMIT = () => window.innerWidth - 24;
    const fit = (el, minFs) => {
      if (!el) return;
      el.style.whiteSpace = "nowrap";
      const row = el.closest(".idx-row");
      let orig = null;
      if (row && el.classList.contains("idx-name")) {
        if (!row.dataset.stagOrig) {
          row.dataset.stagOrig = String(parseFloat(getComputedStyle(row).marginLeft) || 0);
        }
        orig = parseFloat(row.dataset.stagOrig);
        row.style.marginLeft = `${orig}px`;
      }
      let guard = 0;
      while (guard++ < 80) {
        if (el.getBoundingClientRect().right <= LIMIT() + 0.5) return;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs <= minFs) break;
        el.style.fontSize = `${fs - 1}px`;
      }
      if (row && orig !== null && el.getBoundingClientRect().right > LIMIT() + 0.5) {
        let f = 0.95;
        while (f >= 0.5) {
          row.style.marginLeft = `${orig * f}px`;
          if (el.getBoundingClientRect().right <= LIMIT() + 0.5) return;
          f -= 0.05;
        }
      }
    };
    const apply = () => {
      if (window.innerWidth > 820 && window.innerHeight > 480) return;
      const root = navRef.current;
      if (!root) return;
      root.querySelectorAll(".idx-name").forEach((el) => fit(el, MIN_WORD));
      root.querySelectorAll(".idx-story").forEach((el) => fit(el, MIN_SUB));
    };
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(apply);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(run);
    }
    run();
    const ro = new ResizeObserver(run);
    ro.observe(document.documentElement);
    window.addEventListener("orientationchange", run);
    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", run);
      cancelAnimationFrame(raf);
    };
  }, []);

  const enter = (i) => {
    hoverRef.current = true;
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    stopCycle();
    navRef.current && navRef.current.classList.add("idx-cycling");
    show(i);
    if (REDUCED) return;
    const key = CATEGORIES[i].key;
    const c = cellsRef.current.get(key);
    if (!c || !c.tl) return;
    c.intro && c.intro.progress(1);
    cellsRef.current.forEach((o, k) => {
      if (k !== key && o.tl) o.tl.timeScale(2.2).reverse();
    });
    c.tl.timeScale(1).play();
  };

  const leave = () => {
    hoverRef.current = false;
    if (!REDUCED) {
      const key =
        activeRef.current >= 0 ? CATEGORIES[activeRef.current].key : null;
      const c = key ? cellsRef.current.get(key) : null;
      if (c && c.tl) c.tl.timeScale(1.3).reverse();
    }
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = setTimeout(() => {
      leaveTimerRef.current = null;
      if (!hoverRef.current) startCycle();
    }, 220);
  };

  return (
    <div className="idx-wrap" data-nav-theme="dark">
      <div className="idx-backdrop" aria-hidden="true">
        {CATEGORIES.map((cat, i) => (
          <picture key={cat.key}>
            <source
              media="(orientation: portrait)"
              srcSet={pools[i][0].ps}
              sizes="100vw"
            />
            <img
              className="idx-bd-frame"
              data-bd={i}
              ref={(el) => {
                if (el) framesRef.current[i] = el;
              }}
              src={pools[i][0].s}
              srcSet={pools[i][0].ss}
              sizes="100vw"
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              fetchpriority={i === 0 ? "high" : "low"}
              decoding="async"
            />
          </picture>
        ))}
        <div className="idx-scrim" />
      </div>

      <main className="idx-main">
        <h1 className="sr">
          {CATEGORIES.map((c) => c.label).join(", ")} photography by Studio 47
        </h1>

        <nav className="stag-left" data-idx aria-label="Categories" ref={navRef}>
          {CATEGORIES.map((cat, i) => {
            const chars = cat.label
              .split("")
              .map((ch) => (ch === " " ? "\u00A0" : ch));
            return (
              <div
                key={cat.key}
                className="idx-row"
                data-idx-item
                data-num={cat.num}
                ref={(el) => {
                  if (el) rowsRef.current[i] = el;
                }}
                onMouseEnter={() => enter(i)}
                onMouseLeave={leave}
              >
                <a
                  className="idx-name"
                  data-fit
                  href="#galleries"
                  onClick={(e) => {
                    e.preventDefault();
                    onSelect(cat.key);
                  }}
                >
                  <span className="lab idx-num">{cat.num}</span>
                  <span className="idx-text">
                    <span className="idx-u">
                      <span className="idx-c">
                        {chars.map((ch, j) => (
                          <span key={j} className="idx-ch">
                            {ch}
                          </span>
                        ))}
                        <span className="idx-red" aria-hidden="true">
                          {chars.map((ch, j) => (
                            <span key={j} className="idx-ch">
                              {ch}
                            </span>
                          ))}
                        </span>
                      </span>
                    </span>
                    <span className="idx-dwell" aria-hidden="true" />
                  </span>
                  <span className="idx-meta">
                    <span className="idx-slash" aria-hidden="true" />
                    <span className="lab idx-metatxt">{cat.meta}</span>
                  </span>
                </a>

                {cat.subLinks.length > 0 && (
                  <div className="idx-stories">
                    {cat.subLinks.map((sl) => (
                      <a
                        key={sl.label}
                        className="idx-story"
                        href={sl.href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate("stories");
                        }}
                      >
                        <span className="idx-story-name" data-txt={sl.label}>
                          {sl.label}
                        </span>
                        {sl.meta && (
                          <span className="idx-story-meta lab">{sl.meta}</span>
                        )}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <a
          className="lab idx-pricing"
          href="#pricing"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("pricing");
          }}
        >
          Pricing
        </a>
      </main>
    </div>
  );
}
