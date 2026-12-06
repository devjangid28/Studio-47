import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./ChapterNav.css";

const PHONE_QUERY = "(max-width: 860px)";

function usePhone() {
  const [phone, setPhone] = useState(
    () => typeof window !== "undefined" && window.matchMedia(PHONE_QUERY).matches
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(PHONE_QUERY);
    const onChange = (e) => setPhone(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return phone;
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const isLongLabel = (label) => label.length > 18;

function CaretUp() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 14l6-6 6 6" />
    </svg>
  );
}

export default function ChapterNav() {
  const phone = usePhone();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [closed, setClosed] = useState(true);

  const pillRef = useRef(null);
  const txtRef = useRef(null);
  const sheetRef = useRef(null);
  const scrimRef = useRef(null);
  const openRef = useRef(false);
  const activeRef = useRef(0);
  const listRef = useRef([]);
  const prevFocusRef = useRef(null);
  const dragRef = useRef(null);
  const pillTickRef = useRef(() => {});

  /* Discover the page's chapters from [data-chapter], in DOM order.
     Rebuilt on every mount so a route change never leaks the previous
     page's list. Fewer than 2 chapters => render nothing. Re-check
     once shortly after mount in case the sections render late. */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!phone) return;
    const discover = () => {
      const nodes = Array.from(document.querySelectorAll("[data-chapter]"));
      const chs = nodes
        .map((el, i) => {
          let label = (el.getAttribute("data-chapter") || "").trim();
          if (!label) {
            const h = el.querySelector("h2, .lab");
            label = h ? h.textContent.trim() : "";
          }
          if (!label) return null;
          let id = el.id;
          if (!id) {
            id = "chap-" + slugify(label);
            el.id = id;
          }
          return { id, label, num: String(i + 1).padStart(2, "0"), el };
        })
        .filter(Boolean);
      listRef.current = chs;
      setReady(chs.length >= 2);
    };
    discover();
    const timer = setTimeout(discover, 500);
    return () => clearTimeout(timer);
  }, [phone]);

  const updatePill = useCallback(() => {
    const pill = pillRef.current;
    const chs = listRef.current;
    if (!pill || !chs.length) return;
    const vh = window.innerHeight;
    const first = chs[0].el;
    const footer = document.querySelector("footer.sf--mobile");
    let show = true;
    if (!openRef.current) {
      if (first.getBoundingClientRect().top > 0.6 * vh) show = false;
      if (footer && footer.getBoundingClientRect().top < vh) show = false;
    } else {
      show = false;
    }
    pill.classList.toggle("on", show);
    pill.classList.toggle("off", openRef.current);
    let a = 0;
    chs.forEach((c, i) => {
      if (c.el.getBoundingClientRect().top <= 0.4 * vh) a = i;
    });
    if (a !== activeRef.current) {
      activeRef.current = a;
      setActive(a);
    }
  }, []);
  pillTickRef.current = updatePill;

  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => pillTickRef.current());
    };
    pillTickRef.current();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ready]);

  /* cross-fade the pill label when the current chapter changes */
  useEffect(() => {
    const el = txtRef.current;
    const chs = listRef.current;
    if (!el || !chs.length) return;
    const ch = chs[active];
    if (!ch) return;
    gsap.killTweensOf(el);
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out" });
    el.textContent = ch.label;
  }, [active, ready]);

  const lockScroll = useCallback((lock) => {
    const lenis = window.__lenis;
    if (lenis && typeof lenis.stop === "function" && typeof lenis.start === "function") {
      if (lock) lenis.stop();
      else lenis.start();
    }
    document.body.style.overflow = lock ? "hidden" : "";
  }, []);

  const openSheet = useCallback(() => {
    if (openRef.current || !sheetRef.current || !scrimRef.current) return;
    prevFocusRef.current = document.activeElement;
    openRef.current = true;
    setOpen(true);
    setClosed(false);
    lockScroll(true);
    const pill = pillRef.current;
    if (pill) {
      pill.classList.remove("on");
      pill.classList.add("off");
    }
    void sheetRef.current.offsetWidth;
    requestAnimationFrame(() => {
      if (scrimRef.current) scrimRef.current.classList.add("on");
      if (sheetRef.current) sheetRef.current.classList.add("on");
    });
  }, [lockScroll]);

  const closeSheet = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    setOpen(false);
    lockScroll(false);
    dragRef.current = null;
    const scrim = scrimRef.current;
    const sheet = sheetRef.current;
    if (scrim) scrim.classList.remove("on");
    if (sheet) {
      sheet.classList.remove("on");
      sheet.style.transform = "";
    }
    const focusEl = prevFocusRef.current;
    setTimeout(() => {
      if (focusEl && typeof focusEl.focus === "function") {
        try {
          focusEl.focus({ preventScroll: true });
        } catch {
          /* noop */
        }
      }
      const pill = pillRef.current;
      if (pill) pill.classList.remove("off");
      pillTickRef.current();
    }, 320);
    setTimeout(() => setClosed(true), 350);
  }, [lockScroll]);

  const goTo = useCallback(
    (i) => {
      const ch = listRef.current[i];
      if (!ch) return;
      closeSheet();
      const y = ch.el.getBoundingClientRect().top + window.scrollY - 0.12 * window.innerHeight;
      const lenis = window.__lenis;
      if (lenis && typeof lenis.scrollTo === "function") {
        if (typeof lenis.start === "function") {
          try {
            lenis.start();
          } catch {
            /* noop */
          }
        }
        const before = window.scrollY;
        lenis.scrollTo(y, {
          duration: 1.4,
          easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
        });
        /* Safety net: if the Lenis animation never advances (raf not being
           driven, e.g. on some dev setups), force the scroll. */
        setTimeout(() => {
          if (Math.abs(window.scrollY - before) < 2) {
            try {
              lenis.scrollTo(y, { immediate: true });
            } catch {
              /* noop */
            }
          }
        }, 250);
      } else {
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    },
    [closeSheet]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && openRef.current) closeSheet();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeSheet]);

  useEffect(
    () => () => {
      if (openRef.current) lockScroll(false);
    },
    [lockScroll]
  );

  /* leave the phone layout: close the sheet and unlock scroll */
  useEffect(() => {
    if (phone) return;
    if (openRef.current) {
      openRef.current = false;
      setOpen(false);
      lockScroll(false);
    }
    setClosed(true);
    setReady(false);
  }, [phone, lockScroll]);

  const onPointerDown = useCallback((e) => {
    if (!openRef.current) return;
    if (e.target.closest && e.target.closest("button")) return;
    dragRef.current = { startY: e.clientY, dy: 0 };
    const sheet = sheetRef.current;
    if (sheet && sheet.setPointerCapture) {
      try {
        sheet.setPointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
    }
  }, []);

  const onPointerMove = useCallback((e) => {
    const d = dragRef.current;
    const sheet = sheetRef.current;
    if (!d || !sheet) return;
    d.dy = Math.max(0, e.clientY - d.startY);
    sheet.style.transition = "none";
    sheet.style.transform = `translateY(${d.dy}px)`;
  }, []);

  const onPointerUp = useCallback(() => {
    const d = dragRef.current;
    const sheet = sheetRef.current;
    if (!d || !sheet) return;
    dragRef.current = null;
    sheet.style.transition = "";
    if (d.dy > 80) {
      closeSheet();
    } else {
      sheet.style.transform = "";
      void sheet.offsetWidth;
      sheet.classList.add("on");
    }
  }, [closeSheet]);

  if (!phone || !ready) return null;

  const chapters = listRef.current;

  return (
    <>
      <div
        className="chapnav-scrim"
        data-chapnav-scrim
        ref={scrimRef}
        hidden={closed}
        onClick={() => closeSheet()}
      />
      <button
        type="button"
        className="chapnav-pill"
        ref={pillRef}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="chapnav-sheet"
        onClick={() => (openRef.current ? closeSheet() : openSheet())}
      >
        <span
          className={`chapnav-pill-txt${isLongLabel(chapters[active] ? chapters[active].label : "") ? " chapnav-pill-txt--long" : ""}`}
          ref={txtRef}
        >
          {chapters[active] ? chapters[active].label : ""}
        </span>
        <span className="chapnav-chev" aria-hidden="true">
          <CaretUp />
        </span>
      </button>
      <div
        id="chapnav-sheet"
        className="chapnav-sheet"
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="Chapters"
        hidden={closed}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="chapnav-handle" aria-hidden="true" />
        <div className="chapnav-head">
          <span className="chapnav-title lab">Chapters</span>
          <button type="button" className="chapnav-close" onClick={() => closeSheet()}>
            Close
          </button>
        </div>
        <div className="chapnav-rows">
          {chapters.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className={`chapnav-row${i === active ? " current" : ""}`}
              onClick={() => goTo(i)}
            >
              <span className="chapnav-num">{c.num}</span>
              <span className={`chapnav-name${isLongLabel(c.label) ? " chapnav-name--long" : ""}`}>
                {c.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
