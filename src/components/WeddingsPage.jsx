import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BurstGallery from "./BurstGallery.jsx";
import ChapterNav from "./ChapterNav.jsx";
import "./WeddingsPage.css";

gsap.registerPlugin(ScrollTrigger);

if (typeof window !== "undefined") {
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const HEROBASE =
  "https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/reanna-hawkeye/dsc02970-edit";
const HERO_W = 1920;
const HERO_URL = `${HEROBASE}/w=${HERO_W},q=85,f=auto,fit=scale-down`;
const HERO_WIDTHS = [640, 1024, 1440, 1920, 2560, 3840];
const HERO_SRCSET = HERO_WIDTHS
  .map((w) => `${HEROBASE}/w=${w},q=85,f=auto,fit=scale-down ${w}w`)
  .join(", ");

const ALT =
  "A wedding invitation suite thrown up against a blue sky, the invitation, a photograph, a watch and a bottle of scent all caught mid air among the clouds.";

const WORD = "Weddings";

const PH = (seed, w, h) => `https://picsum.photos/seed/kr-${seed}/${w}/${h}`;

const REF = (id, w) =>
  `https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/${id}/w=${w},q=85,f=auto,fit=scale-down`;

const REFSET = (id) =>
  [640, 1024, 1440, 1920, 2560, 3840]
    .map((w) => `${REF(id, w)} ${w}w`)
    .join(", ");

const REF_BASE = {
  dsc03909: 1300,
  dsc03823: 1300,
  dsc04629: 1300,
  dsc06753: 1600,
  dsc07653: 2000,
  dsc07186: 2000,
  dsc06704: 2000,
  dsc03654: 2000
};

function Chars({ word, cls = "ch" }) {
  return (
    <>
      {word.split("").map((ch, i) => (
        <span key={i} className={`oh ${cls}-oh`} aria-hidden="true">
          <span className={cls}>{ch === " " ? "\u00A0" : ch}</span>
        </span>
      ))}
    </>
  );
}

export default function WeddingsPage({ onNavigate, onOpenLightbox }) {
  const rootRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const chars = root.querySelectorAll(".wed-title .ch");
    const sub = root.querySelector(".wed-sub");

    if (REDUCED) {
      gsap.set(chars, { yPercent: 0 });
      gsap.set(sub, { opacity: 1, y: 0 });
      return;
    }

    gsap.set(chars, { yPercent: 112 });
    gsap.set(sub, { opacity: 0, y: 14 });

    const tl = gsap.timeline();
    tl.to(chars, {
      yPercent: 0,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.06,
      delay: 0.15
    });
    tl.to(
      sub,
      { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" },
      "-=0.55"
    );

    return () => {
      tl.kill();
    };
  }, []);

  /* data-rise scroll reveal (same behavior as the reference page) */
  useEffect(() => {
    const els = Array.from(document.querySelectorAll("[data-rise]:not(#chap-party-media *)"));
    if (!els.length) return;
    if (REDUCED) {
      gsap.set(els, { opacity: 1, y: 0 });
      return;
    }
    gsap.set(els, { opacity: 0, y: 48 });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            gsap.to(en.target, {
              opacity: 1,
              y: 0,
              duration: 1.0,
              ease: "power3.out"
            });
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -15% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const img = imgRef.current;
    if (!root || !img) return;
    if (REDUCED) return;

    let tween;
    if (window.matchMedia("(max-width: 860px)").matches) {
      const vh = window.innerHeight;
      tween = gsap.fromTo(
        img,
        { y: 0 },
        {
          y: 0.116 * vh,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => "+=" + Math.round(window.innerHeight),
            scrub: true
          }
        }
      );
    } else {
      tween = gsap.fromTo(
        img,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: true
          }
        }
      );
    }

    return () => {
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
    };
  }, []);

  /* phone photo reveal: each [data-para] photo fades in once when its top
     reaches 90% of the viewport height. No translate, no parallax. */
  useEffect(() => {
    if (REDUCED) return;
    if (!window.matchMedia("(max-width: 640px)").matches) return;
    const imgs = Array.from(document.querySelectorAll("[data-para] img"));
    if (!imgs.length) return;
    gsap.set(imgs, { opacity: 0 });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            gsap.to(en.target, {
              opacity: 1,
              duration: 0.6,
              ease: "power2.out"
            });
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -10% 0px" }
    );
    imgs.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* data-para parallax (reference: image drifts inside clipped 4:5 frame) */
  useEffect(() => {
    if (REDUCED) return;
    if (window.matchMedia("(max-width: 640px)").matches) return;
    const paras = Array.from(document.querySelectorAll("[data-para]:not(#chap-party-media *):not(#chap-reception *):not(#chap-unexpected *):not(#chap-finale *)"));
    if (!paras.length) return;
    const tweens = paras
      .map((para) => {
        const img = para.querySelector("img");
        if (!img) return null;
        const tween = gsap.fromTo(
          img,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: para,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          }
        );
        return tween;
      })
      .filter(Boolean);
    return () => {
      tweens.forEach((tween) => {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
      });
    };
  }, []);

  /* data-drift: subtle alternating vertical drift of the trio columns.
     Reference behavior: columns start at 0 and drift to opposite signs as
     the trio crosses the viewport (captured mid-scroll ≈ ±6px). */
  useEffect(() => {
    if (REDUCED) return;
    const trio = document.querySelector("[data-drift]:not(#chap-party-media *):not(#chap-finale *)");
    if (!trio) return;
    const cols = Array.from(trio.children);
    if (!cols.length) return;
    const tweens = cols.map((col, i) => {
      const target = i % 2 === 0 ? 12 : -12;
      return gsap.fromTo(
        col,
        { y: 0 },
        {
          y: target,
          ease: "none",
          scrollTrigger: {
            trigger: trio,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        }
      );
    });
    return () => {
      tweens.forEach((tween) => {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
      });
    };
  }, []);

  /* "The people" sequence — drift trio + rises + inner parallax.
     Every ScrollTrigger lives inside a gsap.context; cleanup is ctx.revert(). */
  useEffect(() => {
    const party = document.getElementById("chap-party-media");
    if (!party || REDUCED) return;
    const tickers = [];
    const ctx = gsap.context(() => {
      window.__ScrollTrigger = ScrollTrigger;
      window.__gsap = gsap;
      const ampDrift = () =>
        0.053 * window.innerHeight * (window.matchMedia("(max-width: 640px)").matches ? 0.5 : 1);
      const ampPara = () =>
        window.matchMedia("(max-width: 640px)").matches ? 3 : 6;
      const absTop = (el) => () => el.getBoundingClientRect().top + window.scrollY;

      /* drift trio — wrappers only (images never move) */
      const driftScopes = [party, document.getElementById("chap-finale")].filter(Boolean);
      driftScopes.forEach((scope) => {
        scope.querySelectorAll("[data-drift]").forEach((container) => {
          const cTop = absTop(container);
          const cH = () => container.getBoundingClientRect().height;
          const span = () => window.innerHeight + cH();
          [...container.children].forEach((frame, i) => {
            const sign = i % 2 === 0 ? 1 : -1;
            gsap.fromTo(
              frame,
              { y: () => sign * ampDrift() },
              {
                y: () => -sign * ampDrift(),
                ease: "none",
                scrollTrigger: {
                  trigger: container,
                  start: cTop,
                  end: () => cTop() + span(),
                  scrub: true,
                  invalidateOnRefresh: true
                }
              }
            );
          });
        });
      });

      /* rise reveals — play once, never re-hide on scroll back */
      party.querySelectorAll("[data-rise]").forEach((el) => {
        gsap.set(el, { opacity: 0, y: 48 });
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none none"
          }
        });
      });

      /* inner parallax — only the img moves inside its clipped frame.
         Disabled on phones (photos reveal only, no parallax). */
      const setupPara = (scope, useScrollTrigger) => {
        if (window.matchMedia("(max-width: 640px)").matches) return;
        scope.querySelectorAll("[data-para]").forEach((wrap) => {
          const img = wrap.querySelector("img");
          if (!img) return;
          if (useScrollTrigger) {
            const wTop = absTop(wrap);
            const wH = () => wrap.getBoundingClientRect().height;
            const wSpan = () => window.innerHeight + wH();
            gsap.fromTo(
              img,
              { yPercent: () => -ampPara() },
              {
                yPercent: () => ampPara(),
                ease: "none",
                scrollTrigger: {
                  trigger: wrap,
                  start: wTop,
                  end: () => wTop() + wSpan(),
                  scrub: true,
                  invalidateOnRefresh: true
                }
              }
            );
          } else {
            const update = () => {
              const r = wrap.getBoundingClientRect();
              const p = gsap.utils.clamp(0, 1, (window.innerHeight - r.top) / (window.innerHeight + r.height));
              gsap.set(img, { yPercent: -ampPara() + 2 * ampPara() * p });
            };
            gsap.ticker.add(update);
            update();
            tickers.push(update);
          }
        });
      };
      setupPara(party, true);
      const reception = document.getElementById("chap-reception");
      if (reception) setupPara(reception, false);
      const unexpected = document.getElementById("chap-unexpected");
      if (unexpected) setupPara(unexpected, false);
      const finale = document.getElementById("chap-finale");
      if (finale) setupPara(finale, false);
    }, party);
    return () => {
      ctx.revert();
      tickers.forEach((t) => gsap.ticker.remove(t));
    };
  }, []);

  /* reviews carousel: auto-advance every 8s with a progress bar */
  useEffect(() => {
    const stage = document.querySelector("[data-rev-stage]");
    if (!stage || REDUCED) return;
    const src = document.querySelector("[data-rev-src]");
    const items = src ? Array.from(src.children) : [];
    if (!items.length) return;
    const quote = stage.querySelector("[data-rev-text]");
    const name = stage.querySelector("[data-rev-name]");
    const count = stage.querySelector("[data-rev-count]");
    const bar = stage.querySelector("[data-rev-bar]");
    const prev = stage.querySelector("[data-rev-prev]");
    const next = stage.querySelector("[data-rev-next]");
    let idx = 2;
    let timer = null;

    const render = () => {
      const item = items[idx];
      quote.textContent = item.querySelector("p").textContent;
      name.textContent = item.querySelector(".lab").textContent;
      count.textContent = `${idx + 1} / ${items.length}`;
      bar.style.transition = "none";
      bar.style.transform = "scaleX(0)";
      void bar.offsetWidth;
      bar.style.transition = "transform 8s linear";
      bar.style.transform = "scaleX(1)";
    };

    const reset = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        idx = (idx + 1) % items.length;
        render();
        reset();
      }, 8000);
    };

    const go = (dir) => {
      if (timer) clearTimeout(timer);
      idx = (idx + dir + items.length) % items.length;
      render();
      reset();
    };

    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));

    render();
    reset();

    return () => {
      if (timer) clearTimeout(timer);
      prev.removeEventListener("click", () => go(-1));
      next.removeEventListener("click", () => go(1));
    };
  }, []);

  /* chapter rail: show after the hero, activate on the chapter in view */
  useEffect(() => {
    const rail = document.querySelector(".wed-chap-rail");
    const hero = rootRef.current;
    if (!rail || !hero) return;
    const chapters = Array.from(rail.querySelectorAll(".chap")).map((a) => ({
      link: a,
      section: document.querySelector(a.getAttribute("href"))
    })).filter((c) => c.section);
    const update = () => {
      const heroBottom = hero.getBoundingClientRect().bottom;
      rail.classList.toggle("on", heroBottom < window.innerHeight * 0.4);
      const refY = window.innerHeight;
      let active = null;
      chapters.forEach((c) => {
        if (c.section.getBoundingClientRect().top <= refY) {
          active = c.link;
        }
      });
      chapters.forEach((c) => c.link.classList.toggle("active", c.link === active));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
    <section
      ref={rootRef}
      className="wed-hero"
      data-nav-theme="dark"
      data-hero
      aria-label="Weddings"
    >
      <div className="wed-bd" aria-hidden="true">
        <img
          ref={imgRef}
          src={HERO_URL}
          srcSet={HERO_SRCSET}
          sizes="100vw"
          alt={ALT}
          loading="eager"
          fetchpriority="high"
          decoding="async"
        />
      </div>

      <div className="wed-scrim" aria-hidden="true" />

      <div className="wed-content" data-hero-cascade>
        <h1 className="wed-title" data-hero-fit data-fit aria-label={WORD}>
          <Chars word={WORD} />
        </h1>
        <p className="wed-sub" data-hero-rise>
          Documentary
        </p>
      </div>
    </section>

    <BurstGallery phoneBurst />

    <nav className="wed-chap-rail" data-chap-rail aria-label="Chapters">
      {[
        { href: "#chap-day", label: "The Day" },
        { href: "#chap-portraits", label: "Portraits" },
        { href: "#chap-party", label: "The Party" }
      ].map((ch) => (
        <a
          key={ch.href}
          className="chap"
          href={ch.href}
          onClick={(e) => {
            e.preventDefault();
            document.querySelector(ch.href)?.scrollIntoView({
              behavior: "smooth",
              block: "start"
            });
          }}
        >
          <span className="chap-tick" />
          <span className="chap-name">{ch.label}</span>
        </a>
      ))}
    </nav>

    <section id="chap-day" data-chapter="The day" style={{ padding: "clamp(47px,8.5vh,105px) 28px", background: "#efede7" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <h2
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 20 }}
        >
          The day
        </h2>
        <p
          data-rise
          style={{
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontWeight: 300,
            fontSize: "clamp(20px, 2.4vw, 28px)",
            lineHeight: 1.6,
            color: "#3f382e",
            textWrap: "pretty"
          }}
        >
          The day starts before it has decided what it will be. We move through it
          quietly, close when it counts and unseen when the room belongs to you.
          Plans shift on a wedding day; keeping that shift invisible is most of
          the work.
        </p>
      </div>
    </section>

    <section
      id="chap-collage" className="wed-editorial"
      style={{ padding: "clamp(20px,4vh,50px) 1.7vw", background: "#efede7" }}
    >
      <div
        className="cbreak"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: "1.4vw",
          alignItems: "start",
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "0 auto"
        }}
      >
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc01045/w=1400,q=85,f=auto,fit=scale-down"
              srcSet="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc01045/w=640,q=85,f=auto,fit=scale-down 640w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc01045/w=1024,q=85,f=auto,fit=scale-down 1024w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc01045/w=1440,q=85,f=auto,fit=scale-down 1440w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc01045/w=1920,q=85,f=auto,fit=scale-down 1920w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc01045/w=2560,q=85,f=auto,fit=scale-down 2560w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc01045/w=3840,q=85,f=auto,fit=scale-down 3840w"
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A garden ceremony seen from beyond an iron railing and birch leaves, the couple at the front and the groomsmen in cream suits"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <div
          data-rise
          style={{
            gridColumn: "8 / 13",
            marginTop: "clamp(40px, 10vh, 120px)"
          }}
        >
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc04641/w=1400,q=85,f=auto,fit=scale-down"
              srcSet="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc04641/w=640,q=85,f=auto,fit=scale-down 640w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc04641/w=1024,q=85,f=auto,fit=scale-down 1024w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc04641/w=1440,q=85,f=auto,fit=scale-down 1440w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc04641/w=1920,q=85,f=auto,fit=scale-down 1920w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc04641/w=2560,q=85,f=auto,fit=scale-down 2560w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc04641/w=3840,q=85,f=auto,fit=scale-down 3840w"
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A couple kissing in a panelled doorway, caught between one room and the next"
              width="3072"
              height="3840"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <section
      id="chap-collage-2" className="wed-editorial"
      style={{ padding: "clamp(24px,5vh,64px) 1.7vw 0", background: "#efede7" }}
    >
      <div
        className="cbreak"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: "1.4vw",
          alignItems: "start",
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "0 auto"
        }}
      >
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc05413/w=1400,q=85,f=auto,fit=scale-down"
              srcSet="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc05413/w=640,q=85,f=auto,fit=scale-down 640w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc05413/w=1024,q=85,f=auto,fit=scale-down 1024w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc05413/w=1440,q=85,f=auto,fit=scale-down 1440w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc05413/w=1920,q=85,f=auto,fit=scale-down 1920w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc05413/w=2560,q=85,f=auto,fit=scale-down 2560w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc05413/w=3840,q=85,f=auto,fit=scale-down 3840w"
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A tiered tulle dress hanging on a hook beside a mirror, someone passing in a blur of cream"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <div
          data-rise
          style={{
            gridColumn: "8 / 13",
            marginTop: "clamp(40px, 10vh, 120px)"
          }}
        >
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc03878/w=1400,q=85,f=auto,fit=scale-down"
              srcSet="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc03878/w=640,q=85,f=auto,fit=scale-down 640w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc03878/w=1024,q=85,f=auto,fit=scale-down 1024w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc03878/w=1440,q=85,f=auto,fit=scale-down 1440w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc03878/w=1920,q=85,f=auto,fit=scale-down 1920w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc03878/w=2560,q=85,f=auto,fit=scale-down 2560w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc03878/w=3840,q=85,f=auto,fit=scale-down 3840w"
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="Close on a hanging gown, pearls and small crystal clusters scattered across quilted silk in a shaft of light"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <section
      id="chap-portraits"
      data-chapter="Portraits"
      style={{ padding: "clamp(47px,8.5vh,105px) 28px", background: "#efede7" }}
    >
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <h2
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 20 }}
        >
          Portraits
        </h2>
        <p
          data-rise
          style={{
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontWeight: 300,
            fontSize: "clamp(20px, 2.4vw, 28px)",
            lineHeight: 1.6,
            color: "#3f382e",
            textWrap: "pretty"
          }}
        >
          Your wedding isn't spent posing. We direct in motion, never stiff, so
          most couples loosen within the first fifteen minutes. Those who'd
          rather stay close to their guests need only twenty minutes during
          cocktail hour.
        </p>
      </div>
    </section>

    <section
      id="chap-collage-3" className="wed-editorial"
      style={{ padding: "clamp(20px,4vh,50px) 1.7vw", background: "#efede7" }}
    >
      <div
        className="cbreak"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: "1.4vw",
          alignItems: "start",
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "0 auto"
        }}
      >
        <div
          data-rise
          style={{
            gridColumn: "1 / 6",
            marginTop: "clamp(40px, 10vh, 120px)"
          }}
        >
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc08649/w=1400,q=85,f=auto,fit=scale-down"
              srcSet="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc08649/w=640,q=85,f=auto,fit=scale-down 640w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc08649/w=1024,q=85,f=auto,fit=scale-down 1024w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc08649/w=1440,q=85,f=auto,fit=scale-down 1440w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc08649/w=1920,q=85,f=auto,fit=scale-down 1920w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc08649/w=2560,q=85,f=auto,fit=scale-down 2560w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc08649/w=3840,q=85,f=auto,fit=scale-down 3840w"
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A bride laughing in dappled woodland light, white roses in her gloved hand and the groom close behind her"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <div data-rise style={{ gridColumn: "7 / 13" }}>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc09926/w=1800,q=85,f=auto,fit=scale-down"
              srcSet="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc09926/w=640,q=85,f=auto,fit=scale-down 640w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc09926/w=1024,q=85,f=auto,fit=scale-down 1024w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc09926/w=1440,q=85,f=auto,fit=scale-down 1440w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc09926/w=1920,q=85,f=auto,fit=scale-down 1920w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc09926/w=2560,q=85,f=auto,fit=scale-down 2560w, https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc09926/w=3840,q=85,f=auto,fit=scale-down 3840w"
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A bride sitting alone on a lawn with her gown spread in a circle around her"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <section
      style={{ padding: "clamp(50px,9vh,110px) 28px", background: "#efede7" }}
    >
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <div
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 18 }}
        >
          The people
        </div>
        <p
          data-rise
          style={{
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontWeight: 300,
            fontSize: "clamp(19px, 2.1vw, 26px)",
            lineHeight: 1.6,
            color: "#3f382e",
            textWrap: "pretty"
          }}
        >
          Some frames are planned. The best ones happen while everyone forgets
          the camera is in the room.
        </p>
      </div>
    </section>

    <section id="chap-party-media" className="wed-editorial" style={{ padding: "0 1.7vw", background: "#efede7" }}>
      <div
        className="drift-trio"
        data-drift
        style={{
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "1.4vw",
          alignItems: "center"
        }}
      >
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <img
            className="ew-frame ew-frame--flat"
            src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc03909/w=1300,q=85,f=auto,fit=scale-down"
           
            sizes="(max-width: 640px) 100vw, 50vw"
            alt="A pink rotary telephone on a worn table beside a dish heaped with candy cigarette packs"
            width="1600"
            height="2000"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <img
            className="ew-frame ew-frame--flat"
            src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc03823/w=1300,q=85,f=auto,fit=scale-down"
           
            sizes="(max-width: 640px) 100vw, 50vw"
            alt="A checkerboard save the date card propped up on a tufted olive floral armchair"
            width="1600"
            height="2000"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <img
            className="ew-frame ew-frame--flat"
            src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc04629/w=1300,q=85,f=auto,fit=scale-down"
           
            sizes="(max-width: 640px) 100vw, 50vw"
            alt="A single tier cake iced with piped flowers under a heart shaped topper, on a violet cloth against exposed brick"
            width="1600"
            height="2000"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div
        data-rise
        style={{
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0"
        }}
      >
        <div style={{ width: "min(100%, 149vh)", margin: "0 auto" }}>
          <div style={{ aspectRatio: "16 / 9", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--flat"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc07653/w=2000,q=85,f=auto,fit=scale-down"
             
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="Two brides face to face in a papered washroom, one reaching up to straighten the other's collar"
              width="2000"
              height="1125"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div
        className="cbreak"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: "1.4vw",
          alignItems: "start",
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0"
        }}
      >
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc04420/w=1400,q=85,f=auto,fit=scale-down"
             
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A bride seen from behind at the top of the aisle, guests on their feet and the Washington Monument rising beyond the trees"
              width="3072"
              height="3840"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <div
          data-rise
          style={{
            gridColumn: "8 / 13",
            marginTop: "clamp(40px, 10vh, 120px)"
          }}
        >
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc01762/w=1400,q=85,f=auto,fit=scale-down"
             
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A long table laid for dinner in a dark panelled room, candles and greenery down the middle, bentwood chairs pulled in"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div
        data-rise
        style={{
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0"
        }}
      >
        <div style={{ width: "min(100%, 149vh)", margin: "0 auto" }}>
          <div style={{ aspectRatio: "16 / 9", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--flat"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc07186/w=2000,q=85,f=auto,fit=scale-down"
             
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="Three people folded into one embrace at the foot of a dark staircase, a pale tulle skirt spilling out of it"
              width="2000"
              height="1125"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div
        className="duo-2"
        style={{
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.4vw",
          alignItems: "start",
          paddingBottom: "clamp(20px, 4vh, 50px)"
        }}
      >
        <div data-rise>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc01772/w=1400,q=85,f=auto,fit=scale-down"
             
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="Another long table under a beamed ceiling, dressed with pale flowers, an oil painting hung above the fireplace"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <div data-rise style={{ marginTop: "clamp(40px, 10vh, 120px)" }}>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src="https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain/dsc05269/w=1400,q=85,f=auto,fit=scale-down"
             
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A couple pressed together under the low branches of an enormous old tree"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <section
      id="chap-party"
      data-chapter="The party"
      style={{ padding: "clamp(47px,8.5vh,105px) 28px", background: "#efede7" }}
    >
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <h2
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 20 }}
        >
          The party
        </h2>
        <p
          data-rise
          style={{
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontWeight: 300,
            fontSize: "clamp(20px, 2.4vw, 28px)",
            lineHeight: 1.6,
            color: "#3f382e",
            textWrap: "pretty"
          }}
        >
          Later, once the vows are kept and the formalities have burned away,
          the night loosens into something no timeline can hold. It is the
          least composed hour and the most worth keeping, the room at full
          volume, everyone finally and entirely themselves.
        </p>
      </div>
    </section>

    <section id="chap-reception" className="wed-editorial" style={{ padding: "clamp(20px,4vh,50px) 1.7vw", background: "#efede7" }}>
      <div
        className="cbreak"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: "1.4vw",
          alignItems: "start",
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "0 auto"
        }}
      >
        <div data-rise style={{ gridColumn: "1 / 5" }}>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc06638", 1400)}
              srcSet={REFSET("dsc06638")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A groom carrying the bride across wet grass, her beaded heels dangling from her hand"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <div
          data-rise
          style={{
            gridColumn: "5 / 9",
            marginTop: "clamp(40px, 10vh, 120px)"
          }}
        >
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc05316", 1400)}
              srcSet={REFSET("dsc05316")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A long exposure of bridesmaids in blue tulle turning together in a grand room"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <div
          data-rise
          style={{
            gridColumn: "9 / 13",
            marginTop: "clamp(20px, 5vh, 60px)"
          }}
        >
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc06057", 1400)}
              srcSet={REFSET("dsc06057")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A couple kissing beside a tall tiered cake tied with black bows, a painted mural behind them"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <section
      style={{ padding: "clamp(50px,9vh,110px) 28px", background: "#efede7" }}
    >
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <div
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 18 }}
        >
          The unexpected
        </div>
        <p
          data-rise
          style={{
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontWeight: 300,
            fontSize: "clamp(19px, 2.1vw, 26px)",
            lineHeight: 1.6,
            color: "#3f382e",
            textWrap: "pretty"
          }}
        >
          Not every frame is planned. Sometimes a horse at the fence line
          becomes the one everyone remembers.
        </p>
      </div>
    </section>

    <section id="chap-unexpected" className="wed-editorial" style={{ padding: "0 1.7vw", background: "#efede7" }}>
      <div
        data-rise
        style={{ width: "min(64vh, 100%)", maxWidth: 720, margin: "0 auto" }}
      >
        <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <img
            className="para"
            src={REF("dsc06753", 1600)}
            srcSet={REFSET("dsc06753")}
            sizes="(max-width: 640px) 100vw, 50vw"
            alt="A horse leaning over a fence rail in the mist, a pair of bridal heels hooked over the wood beside it"
            width="1600"
            height="2000"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div
        className="duo-2"
        style={{
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.4vw",
          alignItems: "start"
        }}
      >
        <div data-rise>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc05606", 1400)}
              srcSet={REFSET("dsc05606")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="The terrace before anyone arrives: cocktail tables, gilt chairs and a canvas umbrella under strung lights"
              width="3072"
              height="3840"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <div data-rise style={{ marginTop: "clamp(40px, 10vh, 120px)" }}>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc05620", 1400)}
              srcSet={REFSET("dsc05620")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="An outdoor bar lined with bottles and ice buckets, calla lilies standing in a vase at the end of it"
              width="3072"
              height="3840"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div
        data-rise
        style={{
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0"
        }}
      >
        <div style={{ width: "min(100%, 126vh)", margin: "0 auto" }}>
          <div style={{ aspectRatio: "3 / 2", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--flat"
              src={REF("dsc03654", 2000)}
              srcSet={REFSET("dsc03654")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="Black and white, a woman laughing as she runs across a field with two more guests running behind her"
              width="2000"
              height="1333"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div
        className="cbreak"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: "1.4vw",
          alignItems: "start",
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0"
        }}
      >
        <div data-rise style={{ gridColumn: "1 / 5" }}>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc06137", 1300)}
              srcSet={REFSET("dsc06137")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="Guests standing for the ceremony, framed by a tall column, the couple small at the front"
              width="3072"
              height="3840"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <div
          data-rise
          style={{
            gridColumn: "5 / 9",
            marginTop: "clamp(40px, 10vh, 120px)"
          }}
        >
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc06167", 1300)}
              srcSet={REFSET("dsc06167")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="White folding chairs on a flagstone path with a cluster of white flowers marking the end of a row"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <div
          data-rise
          style={{
            gridColumn: "9 / 13",
            marginTop: "clamp(20px, 5vh, 60px)"
          }}
        >
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc05631", 1300)}
              srcSet={REFSET("dsc05631")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="One cloth covered table standing alone on a stone terrace between fluted columns"
              width="3072"
              height="3840"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div
        data-rise
        style={{
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0"
        }}
      >
        <div style={{ width: "min(100%, 149vh)", margin: "0 auto" }}>
          <div style={{ aspectRatio: "16 / 9", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--flat"
              src={REF("dsc06704", 2000)}
              srcSet={REFSET("dsc06704")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="Two brides at a dark bar, faces almost touching, two glasses of champagne waiting behind them"
              width="2000"
              height="1125"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <section id="chap-finale" className="wed-editorial" style={{ padding: "0 1.7vw", background: "#efede7" }}>
      <div
        data-rise
        style={{ width: "min(64vh, 100%)", maxWidth: 720, margin: "0 auto" }}
      >
        <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <img
            className="para"
            src={REF("dsc08197", 1500)}
            srcSet={REFSET("dsc08197")}
            sizes="(max-width: 640px) 100vw, 50vw"
            alt="A couple kissing on a balustraded terrace after dark"
            width="3072"
            height="3840"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div
        className="drift-trio"
        data-drift
        style={{
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "1.4vw",
          alignItems: "center"
        }}
      >
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <img
            className="ew-frame ew-frame--flat"
            src={REF("dsc08846", 1300)}
            srcSet={REFSET("dsc08846")}
            sizes="(max-width: 640px) 100vw, 50vw"
            alt="Two vases of wildflowers on a curved stone console set out on the grass"
            width="1600"
            height="2000"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <img
            className="ew-frame ew-frame--flat"
            src={REF("dsc09529", 1300)}
            srcSet={REFSET("dsc09529")}
            sizes="(max-width: 640px) 100vw, 50vw"
            alt="A couple on a garden path beside a white conservatory, seen through an arch of dark leaves"
            width="1600"
            height="2000"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <img
            className="ew-frame ew-frame--flat"
            src={REF("dsc08420", 1300)}
            srcSet={REFSET("dsc08420")}
            sizes="(max-width: 640px) 100vw, 50vw"
            alt="A couple alone on a lawn between clipped boxwoods, a wide green valley and a bigger sky behind them"
            width="1600"
            height="2000"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div
        className="cbreak"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: "1.4vw",
          alignItems: "start",
          maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
          margin: "2.2vw auto 0"
        }}
      >
        <div
          data-rise
          style={{
            gridColumn: "1 / 6",
            marginTop: "clamp(40px, 10vh, 120px)"
          }}
        >
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc09004", 1500)}
              srcSet={REFSET("dsc09004")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A bride standing beside the groom's chair in a green panelled library, her train laid out across the parquet"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <div data-rise style={{ gridColumn: "7 / 13" }}>
          <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
            <img
              className="para"
              src={REF("dsc09248", 1500)}
              srcSet={REFSET("dsc09248")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A ceremony under a leafy arbour between hedges, the couple kissing with the officiant beside them"
              width="1600"
              height="2000"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div
        data-rise
        style={{
          width: "min(64vh, 100%)",
          maxWidth: 720,
          margin: "2.2vw auto 0",
          paddingBottom: "clamp(20px, 4vh, 50px)"
        }}
      >
        <div data-para style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <img
            className="para"
            src={REF("dsc09474", 1500)}
            srcSet={REFSET("dsc09474")}
            sizes="(max-width: 640px) 100vw, 50vw"
            alt="Looking down a dark aisle toward a bright draped opening with a chandelier hanging in it, the guests in silhouette"
            width="1600"
            height="2000"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>

    <section id="chap-reviews" data-chapter="Reviews" style={{ padding: "clamp(60px,10vh,130px) clamp(24px,4vw,64px)", borderTop: "1px solid rgba(36,26,16,0.14)", background: "#efede7" }}>
      <div style={{ maxWidth: 1360, margin: "0 auto" }}>
        <div
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", textAlign: "center", marginBottom: 10 }}
        >
          Reviews
        </div>
        <div data-rev-stage data-rise style={{ maxWidth: 720, margin: "0 auto", textAlign: "center", cursor: "pointer" }}>
          <div data-rev-quote style={{ minHeight: 459, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <p data-rev-text style={{ fontFamily: "var(--font-display)", fontWeight: 300, fontSize: "clamp(17px,1.8vw,22px)", lineHeight: 1.6, color: "#3f382e", whiteSpace: "pre-line", textWrap: "pretty" }}>
              "Studio 47 was amazing to work with! I couldn't recommend him enough for your special moments! He created a beautiful gallery of photos for us to cherish for a lifetime!"
            </p>
            <div data-rev-name className="lab" style={{ fontSize: "var(--lab-quiet)", letterSpacing: "0.18em", color: "#9a8f7c", marginTop: 24 }}>
              Maya Guerra · Google
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26, marginTop: 24 }}>
            <span data-rev-prev className="lab" style={{ fontSize: "var(--lab-nav)", color: "#241a10", padding: "6px 2px", cursor: "pointer" }}>Prev</span>
            <span data-rev-count className="lab" style={{ fontSize: "var(--lab-quiet)", color: "#9a8f7c", minWidth: 76 }}>1 / 13</span>
            <span data-rev-next className="lab" style={{ fontSize: "var(--lab-nav)", color: "#241a10", padding: "6px 2px", cursor: "pointer" }}>Next</span>
          </div>
          <div style={{ width: "min(240px,50%)", height: 1, background: "rgba(36,26,16,0.14)", margin: "16px auto 0", position: "relative", overflow: "hidden" }}>
            <div data-rev-bar style={{ position: "absolute", inset: 0, transformOrigin: "left center", transform: "scaleX(1)", background: "var(--red)", transition: "transform 8s linear" }} />
          </div>
        </div>
        <div data-rev-src style={{ display: "none" }}>
          <div><p>Studio 47 was such a joy to work with. He fit seamlessly in with the wedding and made us all feel so special. Not only that, he delivered absolutely beautiful knock out photos that captured all of the joy, silliness and love. I would recommend him a thousand times over.</p><div className="lab">Laura R · The Knot</div></div>
          <div><p>Not only was Studio 47 a BLAST to have at the wedding, he was wonderful to work with start to finish! He balanced his artistic taste with my preferences and suggestions incredibly and captured the day, space, and people exactly as they were! Definitely book him!</p><div className="lab">Jane S · The Knot</div></div>
          <div><p>Studio 47 was amazing to work with! I couldn't recommend him enough for your special moments! He created a beautiful gallery of photos for us to cherish for a lifetime!</p><div className="lab">Maya Guerra · Google</div></div>
          <div><p>Studio 47 did an incredible job with our wedding photos!!! He has such a fun personality and made us feel at ease during our big day. The communication, quality of photos, and quick turnaround time were all fantastic. Pick Studio 47 if you want to have the most dreamy wedding photos while also having a blast. Thanks again, Studio 47-he is truly a master of his craft!!</p><div className="lab">Houston G · The Knot</div></div>
          <div><p>Studio 47 was an amazing photographer at our wedding celebration. He was attentive, in tune, and professional. He felt like one of our friends or family and made everyone feel so comfortable-even for those who are not used to having their picture taken. He gave great cues and captured all the candies we wanted. He was always there ready to shoot when we wanted a photo. He got so many great shots within our four hour event and delivered them back to us in about 48 hours-which is unheard of for event photographers! We loved his vintage style and all of our photos were better than we could have imagined-even in a low light setting. Studio 47 is also extremely affordable compared to many other event/wedding photographers in the DMV, which was important for us. I would highly recommend hiring Studio 47 to take any important photos you may want or for your next event. We would gladly hire him again!</p><div className="lab">Daniel · The Knot</div></div>
          <div><p>I've had the pleasure of working with Studio 47 as a wedding videographer. He's truly one of those rare photographers who brings both style and substance, has an incredible instinct for capturing genuine moments, and great great taste in post-editing. Beyond the work, Studio 47 brings joyful energy that lights up a room and puts couples at ease. Just a genuinely nice person and a joy to collaborate with.</p><div className="lab">Lastlook Films · Google</div></div>
          <div><p>I cannot say enough good things about Studio 47. If you want your wedding captured beautifully and authentically HIRE HIM. 100000/10</p><div className="lab">Emma S · The Knot</div></div>
          <div><p>Studio 47 is a true PROFESSIONAL. We've never gotten a professional photo done before, so when we started posing, we felt very awkward, but you wouldn't be able to tell from these photos. Studio 47 made us look AND also feel amazing as we took photos as the natural hype man and he kept that energy up for hours into the reception. He was flexible even when our ceremony was pushed an hour back due to unforeseen traffic in DC and still made sure that we got all the important shots at a wedding venue that had cultural significance for me. We had several friends and family members asking where we had found the photographer, because his energy was truly addictive and everyone loved how he made others feel really good during the event. Make sure you have Studio 47 as part of your day-you will feel amazing AND leave with amazing and authentic photos.</p><div className="lab">Eunjee K · The Knot</div></div>
          <div><p>We were 10 months out before our wedding and Studio 47 was one of the first vendors who provided a professional, courteous response to our inquiry. Extremely professional and amazing to work with from the planning stage, all the way to the finale of our wedding! He is someone that any bride/groom should hire for their special day. I trusted him from our first zoom call and everyone in our wedding party, my family and ALL our guests were delighted to have him as our photographer to our wedding. He is not only a vendor to our wedding but welcomed him as a family just because he is AWESOME!!!! Every bride and groom should have Studio 47 do their wedding photography and capture every moments! When someone says... "Picture says a thousand words"... Studio 47 definitely delivered that! Thank you so much Studio 47!</p><div className="lab">Christine H · The Knot</div></div>
          <div><p>Working with Studio 47 is always such a pleasure for me and my team. As a DC planner, I truly value vendors who are fun, communicative, and deeply respectful of the timeline and overall flow of the day.

Studio 47 is an incredibly talented creative that brings a thoughtful presence to wedding days, blending in seamlessly while still capturing it beautifully. From a planner's standpoint, he's collaborative with the full vendor team, and clearly prioritizes both the couple's experience and the integrity of the event.

Beyond that, his work speaks for itself; timeless, evocative, and full of feeling. I would happily recommend Studio 47 to couples and fellow vendors alike and always look forward to working together again.</p><div className="lab">Geraldine Davila · Google</div></div>
          <div><p>Studio 47 was honestly such a joy to work with! Super easygoing, great with communication, and just made the whole process feel effortless. He has such a calming presence but also kept things fun, which was exactly what we needed. Our venue had some weird lighting, and I was kinda worried about how the photos would turn out, but wow... they came out STUNNING. Like, way beyond what I even imagined.</p><div className="lab">Eli W · The Knot</div></div>
          <div><p>Quick to respond, so fun, inviting, and made these photos better than we could have imagined. Would 100000% work with Studio 47 again.</p><div className="lab">Morgan K · The Knot</div></div>
          <div><p>amazing to work with, very friendly, photos turned out great</p><div className="lab">Ryan C · The Knot</div></div>
        </div>
      </div>
    </section>

    <ChapterNav />
    </>
  );
}
