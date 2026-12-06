import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CATEGORIES, SITE, STORIES, thumb, full } from "../data/content.js";

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const EASE_IN = "power4.inOut";

/* ------------------------------------------------------------------ */
/*  Character split: inline-block .mc glyphs + an absolutely positioned */
/*  red layer (.m-split-red) used for hover / intro reveals.           */
/* ------------------------------------------------------------------ */
function Chars({ text }) {
  return (
    <>
      {text.split("").map((ch, i) => (
        <span key={i} className="mc" aria-hidden={ch === " "}>
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </>
  );
}

function SplitTitle({ num, label, cls = "m-item" }) {
  return (
    <span className={`oh__inner ${cls}`}>
      {num ? <span className="lab">{num}</span> : null}
      <span className="m-split">
        <Chars text={label} />
        <span className="m-split-red" aria-hidden="true">
          <Chars text={label} />
        </span>
      </span>
    </span>
  );
}

function GridIcon() {
  return (
    <svg
      className="mgrid-ico"
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
      style={{ flex: "none" }}
    >
      <rect x="0" y="0" width="2.5" height="2.5" />
      <rect x="4.75" y="0" width="2.5" height="2.5" />
      <rect x="9.5" y="0" width="2.5" height="2.5" />
      <rect x="0" y="4.75" width="2.5" height="2.5" />
      <rect x="4.75" y="4.75" width="2.5" height="2.5" />
      <rect x="9.5" y="4.75" width="2.5" height="2.5" />
      <rect x="0" y="9.5" width="2.5" height="2.5" />
      <rect x="4.75" y="9.5" width="2.5" height="2.5" />
      <rect x="9.5" y="9.5" width="2.5" height="2.5" />
    </svg>
  );
}

function rowItems(cat) {
  return cat.gallery.map((id, i) => ({ id, src: thumb(id), full: full(id), index: i }));
}

/* ------------------------------------------------------------------ */
/*  Menu overlay — faithful recreation of the Studio 47-style menu.      */
/* ------------------------------------------------------------------ */
export default function MenuOverlay({
  open,
  preview,
  onClose,
  onSelect,
  onPreview,
  onClosePreview,
  onOpenLightbox,
  onNavigate,
  onInquire
}) {
  const rootRef = useRef(null);
  const prevFocusRef = useRef(null);
  const closingRef = useRef(false);
  const lastRowRef = useRef(null);
  const openedRef = useRef(false);
  const openRef = useRef(false);
  const finishCallRef = useRef(null);
  const [hidden, setHidden] = useState(true);

  const retrigger = (el) => {
    if (!el) return;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  };

  /* ------------------------------------------------ open sequence */
  const animateOpen = () => {
    const root = rootRef.current;
    if (!root) return;
    const html = document.documentElement;
    html.classList.add("menu-open");
    const btn = document.getElementById("menuOpen");
    if (btn) btn.setAttribute("aria-expanded", "true");

    root.classList.remove("mo-out");
    retrigger(root);

    const rows = Array.from(root.querySelectorAll(".mrow[data-live=\"1\"]"));
    const headItems = root.querySelectorAll(".mo-head > *");
    const stories = root.querySelectorAll(".mstories > *");
    const subLine = root.querySelector(".mi-anim");
    if (subLine) retrigger(subLine);

    if (REDUCED) {
      rows.forEach((r) => {
        gsap.set(r.querySelectorAll(".mrow-title .m-split > .mc"), { yPercent: 0 });
        gsap.set(r.querySelectorAll(".m-split-red .mc"), { yPercent: 115 });
        gsap.set(r.querySelectorAll(".mrow-imgs .mcell"), { opacity: 1, scale: 1 });
      });
      gsap.set(headItems, { opacity: 1, y: 0 });
      gsap.set(stories, { opacity: 1, y: 0 });
      return;
    }

    gsap.set(rows.map((r) => r.querySelectorAll(".m-split-red .mc")), { yPercent: 115 });

    const tl = gsap.timeline();
    tl.fromTo(
      headItems,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.06 },
      0.05
    );
    rows.forEach((r, i) => {
      const chars = r.querySelectorAll(".mrow-title .m-split > .mc");
      const cells = r.querySelectorAll(".mrow-imgs .mcell");
      const base = 0.1 + i * 0.12;
      tl.fromTo(
        chars,
        { yPercent: 112 },
        { yPercent: 0, duration: 1.35, ease: "expo.out", stagger: 0.055 },
        base
      );
      tl.fromTo(
        cells,
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: 0.85, ease: "power2.out", stagger: 0.07 },
        base + 0.3
      );
    });
    tl.fromTo(
      stories,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
      0.65
    );
  };

  /* ------------------------------------------------ close sequence */
  const animateClose = () => {
    const root = rootRef.current;
    if (!root) return;

    const html = document.documentElement;
    html.classList.remove("menu-open");
    const btn = document.getElementById("menuOpen");
    if (btn) btn.setAttribute("aria-expanded", "false");

    const finish = () => {
      finishCallRef.current = null;
      if (openRef.current) {
        root.classList.remove("mo-out");
        closingRef.current = false;
        return;
      }
      root.classList.remove("mo-out");
      gsap.set(root.querySelectorAll(".mrow-title .m-split > .mc"), { yPercent: 0 });
      gsap.set(root.querySelectorAll(".m-split-red .mc"), { yPercent: 115 });
      gsap.set(root.querySelectorAll(".mrow-imgs .mcell"), { opacity: 0, scale: 0.94 });
      gsap.set(root.querySelectorAll(".mo-head > *"), { opacity: 0, y: 14 });
      gsap.set(root.querySelectorAll(".mstories > *"), { opacity: 0, y: 16 });
      closingRef.current = false;
      setHidden(true);
      const prev = prevFocusRef.current;
      const restoreFocus = () => {
        const target = document.getElementById("menuOpen") || prev;
        if (target && target.focus) target.focus();
      };
      restoreFocus();
      setTimeout(restoreFocus, 40);
    };

    closingRef.current = true;
    root.classList.add("mo-out");

    if (REDUCED) {
      finish();
      return;
    }

    const tl = gsap.timeline();
    tl.to(root.querySelectorAll(".mrow-title .m-split > .mc"), {
      yPercent: 112,
      duration: 0.4,
      ease: "power2.in",
      stagger: 0.012
    }, 0);
    tl.to(root.querySelectorAll(".mrow-imgs .mcell"), {
      opacity: 0,
      scale: 0.94,
      duration: 0.3,
      ease: "power1.in"
    }, 0);
    tl.to(root.querySelectorAll(".mo-head > *"), {
      opacity: 0,
      y: 14,
      duration: 0.3,
      ease: "power1.in"
    }, 0);
    finishCallRef.current = gsap.delayedCall(0.46, finish);
  };

  /* ------------------------------------------------ hover behaviors */
  const hoverRow = (row) => {
    if (REDUCED) return;
    const root = rootRef.current;
    if (!root || root.classList.contains("mo-out")) return;
    if (preview) return;

    if (row._tl) {
      row._tl.kill();
      row._tl = null;
    }
    const chars = row.querySelectorAll(".mrow-title .m-split > .mc");
    const reds = row.querySelectorAll(".m-split-red .mc");
    const tl = gsap.timeline({ paused: true });
    tl.to(chars, { duration: 0.45, ease: "power2.in", yPercent: -115, stagger: 0.016 }, 0)
      .to(reds, { duration: 0.85, ease: "expo.out", yPercent: 0, stagger: 0.02 }, 0.12);
    row._tl = tl;
    tl.play();

    const prev = lastRowRef.current;
    if (prev && prev !== row) {
      gsap.to(prev.querySelectorAll(".mrow-imgs .mcell"), {
        opacity: 0,
        scale: 0.94,
        duration: 0.3,
        ease: "power1.out"
      });
    }
    gsap.to(row.querySelectorAll(".mrow-imgs .mcell"), {
      opacity: 1,
      scale: 1,
      duration: 0.7,
      ease: "power2.out",
      stagger: 0.06
    });
    lastRowRef.current = row;
  };

  const leaveRow = (row) => {
    if (REDUCED) return;
    if (row._tl) {
      row._tl.reverse();
      const onRev = () => {
        if (row._tl && row._tl.progress() === 0) {
          row._tl.kill();
          row._tl = null;
        }
      };
      row._tl.eventCallback("onReverseComplete", onRev);
    }
  };

  /* ------------------------------------------------ preview open/cl */
  const animatePreview = (key) => {
    const root = rootRef.current;
    if (!root) return;
    const prev = root.querySelector(".mprev");
    const cover = root.querySelector(".mcover");
    const closeBtn = root.querySelector(".mprev-close");
    const rows = root.querySelector(".mrows");
    if (!prev || !cover || !closeBtn) return;

    if (prev._tl) {
      prev._tl.kill();
      prev._tl = null;
    }
    if (prev._closeCall) {
      prev._closeCall.kill();
      prev._closeCall = null;
    }

    const title = Array.from(prev.querySelectorAll(".mprev-title .mc"));
    const cells = Array.from(prev.querySelectorAll(".mgrid .mcell"));
    const note = prev.querySelector(".mprev-note");
    const link = prev.querySelector(".mprev-link");
    const blurb = [note, link].filter(Boolean);

    if (key) {
      prev.classList.add("on");
      if (rows) rows.classList.remove("mrows-front");
      if (REDUCED) {
        gsap.set([cover, closeBtn], { height: "100%", opacity: 1, pointerEvents: "auto" });
        gsap.set(title, { yPercent: 0 });
        gsap.set(cells, { opacity: 1, scale: 1 });
        gsap.set(blurb, { opacity: 1 });
        return;
      }
      gsap.set(title, { yPercent: 112 });
      const tl = gsap.timeline();
      prev._tl = tl;
      tl.to(cover, { height: "100%", opacity: 1, duration: 0.55, ease: EASE_IN }, 0);
      tl.to(closeBtn, { opacity: 1, pointerEvents: "auto", duration: 0.4 }, 0.2);
      tl.fromTo(title, { yPercent: 112 }, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.025 }, 0.1);
      tl.fromTo(cells, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.7, ease: "power2.out", stagger: 0.03 }, 0.25);
      tl.fromTo(blurb, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: 0.06 }, 0.15);
      tl.play();
    } else {
      const tl = gsap.timeline();
      prev._tl = tl;
      tl.to(cover, { height: 0, opacity: 0, duration: 0.5, ease: EASE_IN }, 0);
      tl.to(closeBtn, { opacity: 0, pointerEvents: "none", duration: 0.25 }, 0);
      if (cells.length) tl.to(cells, { opacity: 0, scale: 0.94, duration: 0.3, ease: "power1.in" }, 0);
      if (blurb.length || title.length) tl.to([...blurb, ...title], { opacity: 0, duration: 0.25, ease: "power1.in" }, 0);
      prev._closeCall = gsap.delayedCall(0.35, () => {
        prev.classList.remove("on");
        if (rows) rows.classList.add("mrows-front");
      });
      tl.play();
    }
  };

  /* ------------------------------------------------ mobile accordion */
  const toggleAcc = (e) => {
    const btn = e.currentTarget;
    const row = btn.closest(".mrow");
    if (!row) return;
    const willOpen = !row.classList.contains("macc-open");
    const root = rootRef.current;
    if (root) {
      root.querySelectorAll(".mrow.macc-open").forEach((r) => {
        if (r === row) return;
        r.classList.remove("macc-open");
        const b = r.querySelector("[data-mplus]");
        if (b) {
          b.classList.remove("open");
          b.setAttribute("aria-expanded", "false");
        }
      });
    }
    row.classList.toggle("macc-open", willOpen);
    btn.classList.toggle("open", willOpen);
    btn.setAttribute("aria-expanded", String(willOpen));
  };

  const openLb = (cat, i) => {
    onOpenLightbox(rowItems(cat), i);
  };

  const previewCat = CATEGORIES.find((c) => c.key === preview) || null;

  /* ------------------------------------------------ lifecycle */
  useEffect(() => {
    if (open) {
      openRef.current = true;
      closingRef.current = false;
      if (finishCallRef.current) {
        finishCallRef.current.kill();
        finishCallRef.current = null;
      }
      prevFocusRef.current = document.getElementById("menuOpen") || document.activeElement;
      setHidden(false);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (openedRef.current) retrigger(rootRef.current);
          openedRef.current = true;
          animateOpen();
          const closeBtn = document.getElementById("menuClose");
          if (closeBtn) closeBtn.focus();
        });
      });
      return () => cancelAnimationFrame(raf);
    }
    openRef.current = false;
    if (!closingRef.current && openedRef.current) animateClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open) {
      const prev = document.activeElement;
      if (prev) prevFocusRef.current = prev;
    } else {
      const prev = prevFocusRef.current;
      if (prev && prev.focus) prev.focus();
    }
  }, [open]);

  useEffect(() => {
    animatePreview(preview);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview]);

  useEffect(() => {
    const onPageshow = (e) => {
      if (e.persisted) {
        document.documentElement.classList.remove("menu-open");
        const btn = document.getElementById("menuOpen");
        if (btn) btn.setAttribute("aria-expanded", "false");
        closingRef.current = false;
        setHidden(true);
      }
    };
    window.addEventListener("pageshow", onPageshow);
    return () => window.removeEventListener("pageshow", onPageshow);
  }, []);

  const trapTab = (e) => {
    if (e.key !== "Tab" || hidden) return;
    const root = rootRef.current;
    if (!root) return;
    const focusables = root.querySelectorAll(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onOverlayClick = (e) => {
    if (e.target !== e.currentTarget) return;
    if (preview) onClosePreview();
    else onClose();
  };

  const goHome = (e) => {
    e.preventDefault();
    onNavigate("home");
  };

  const goSection = (e, id) => {
    e.preventDefault();
    onClose();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleMenuClose = () => {
    if (preview) {
      onClosePreview();
      return;
    }
    onClose();
  };

  const subLinks = [
    { num: "05", label: "Inquire", href: "/contact", cta: true },
    { num: "06", label: "Pricing", href: "/pricing", cta: false },
    { num: "07", label: "About", href: "#about", cta: false },
    { num: "08", label: "Sign in", href: "#signin", cta: false, signin: true },
    { num: "09", label: "Family", href: null, cta: false },
    { num: "10", label: "Editorial Exchange", href: "#stories", cta: false }
  ];

  return (
    <div
      className="mo"
      id="menu-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={hidden}
      ref={rootRef}
      hidden={hidden}
      onKeyDown={trapTab}
      onClick={onOverlayClick}
    >
      <div className="mo-head">
        <div className="mo-head-left">
          <button id="menuClose" className="mo-close" onClick={handleMenuClose}>
            <span className="mo-x" aria-hidden="true">✕</span>
            <span className="lab">Close</span>
          </button>
          <button
            id="menuHome"
            className="mo-home"
            aria-label="Home"
            onClick={goHome}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
              focusable="false">
              <path d="M4 12 12 5l8 7" />
              <path d="M6 10.5V20h12v-9.5" />
            </svg>
          </button>
        </div>
        <a id="menuLogo" className="mo-logo" href="#home" onClick={goHome}>
          {SITE.name}
        </a>
        <a className="lab m-inquire" href="/contact" onClick={(e) => { e.preventDefault(); onInquire(); }}>
          Inquire
        </a>
      </div>

      <div className="mrows mrows-front" data-mrows>
        {CATEGORIES.map((cat, i) => {
          const items = rowItems(cat);
          return (
            <div
              key={cat.key}
              className="mrow"
              data-live="1"
              data-key={cat.key}
              onMouseEnter={() => hoverRow(rootRef.current.querySelectorAll(".mrow")[i])}
              onMouseLeave={() => leaveRow(rootRef.current.querySelectorAll(".mrow")[i])}
            >
              <div
                className="oh mrow-title"
                role="button"
                tabIndex={0}
                aria-label={`Open ${cat.label}`}
                onClick={() => onSelect(cat.key)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(cat.key);
                  }
                }}
              >
                <SplitTitle num={cat.num} label={cat.label} />
              </div>

              <div className="mrow-imgs">
                {items.slice(0, 5).map((it) => (
                  <div
                    key={it.id}
                    className="mcell"
                    role="button"
                    tabIndex={0}
                    aria-label={`${cat.label} photo ${it.index + 1}`}
                    onClick={() => openLb(cat, it.index)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(cat, it.index); }
                    }}
                  >
                    <div className="mcell-in" style={{ backgroundImage: `url(${it.src})` }} />
                  </div>
                ))}
                <button className="mview lab" onClick={() => onPreview(cat.key)}>
                  <GridIcon />
                  View grid
                </button>
              </div>

              <button
                className="mplus"
                aria-expanded="false"
                aria-label={`Show ${cat.label} photos`}
                onClick={toggleAcc}
              >
                <span aria-hidden="true" />
              </button>

              <div className="macc">
                <div className="macc-inner">
                  <div className="macc-cells">
                    {items.slice(0, 6).map((it) => (
                      <div
                        key={it.id}
                        className="macc-cell"
                        role="button"
                        tabIndex={0}
                        aria-label={`${cat.label} photo ${it.index + 1}`}
                        style={{ backgroundImage: `url(${it.src})` }}
                        onClick={() => openLb(cat, it.index)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(cat, it.index); }
                        }}
                      />
                    ))}
                  </div>
                  <button className="macc-view lab" onClick={() => onPreview(cat.key)}>
                    View all →
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        <div className="mstories">
          <span className="mstories-tag lab">Stories</span>
          {STORIES.map((s) => (
            <a
              key={s.id}
              className="mstory"
              href="#stories"
              data-txt={s.title}
              onClick={(e) => goSection(e, "stories")}
            >
              <span className="mstory-name">{s.title}</span>
              <span className="mstory-meta">{s.location} · {s.date}</span>
            </a>
          ))}
        </div>

        <div style={{ borderTop: "1px solid rgba(244,239,228,0.14)" }} />

        <div className="mi-wrap">
          <div className="mi-anim" style={{ animationDelay: "0.56s" }}>
            {subLinks.map((l) =>
              l.href ? (
                <a
                  key={l.num}
                  className={`m-sub${l.cta ? " m-sub--cta" : ""}`}
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    if (l.href === "/contact") onInquire();
                    else if (l.href === "/pricing") onNavigate("pricing");
                    else if (l.signin) return;
                    else if (l.href === "#about") onNavigate("about");
                    else goSection(e, l.href.slice(1));
                  }}
                >
                  <span className="m-sub-num">{l.num}</span>{l.label}
                </a>
              ) : (
                <span key={l.num} className="m-sub" style={{ color: "#6f685c", cursor: "default" }}>
                  <span className="m-sub-num">{l.num}</span>{l.label}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      <div className="mcover" aria-hidden="true" />

      <div className={`mprev scrolly${previewCat ? " on" : ""}`} data-mprev>
        {previewCat && (
          <>
            <div className="oh">
              <SplitTitle cls="mprev-title" label={previewCat.label} />
            </div>
            <p className="mprev-note">The full collection in one grid. Any frame opens large.</p>
            <a
              className="lab mprev-link"
              href="#galleries"
              onClick={(e) => {
                e.preventDefault();
                onSelect(previewCat.key);
              }}
            >
              Open the gallery →
            </a>
            <div className="mgrid">
              {rowItems(previewCat).map((it) => (
                <div
                  key={it.id}
                  className="mcell"
                  role="button"
                  tabIndex={0}
                  aria-label={`${previewCat.label} photo ${it.index + 1}`}
                  onClick={() => openLb(previewCat, it.index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(previewCat, it.index); }
                  }}
                >
                  <div className="mcell-in" style={{ backgroundImage: `url(${it.src})` }} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <button className="mprev-close" onClick={onClosePreview} aria-label="Close grid preview">
        <span className="mo-x" aria-hidden="true">✕</span>
        <span className="lab">Close</span>
      </button>
    </div>
  );
}
