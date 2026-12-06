import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BurstGallery from "./BurstGallery.jsx";
import ChapterNav from "./ChapterNav.jsx";
import "./gallery-mobile.css";

gsap.registerPlugin(ScrollTrigger);

if (typeof window !== "undefined") {
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const ENG_BASE =
  "https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/engagements";

const HEROBASE = `${ENG_BASE}/dsc07565`;
const HERO_W = 1920;
const HERO_URL = `${HEROBASE}/w=${HERO_W},q=85,f=auto,fit=scale-down`;
const HERO_WIDTHS = [640, 1024, 1440, 1920, 2560, 3840];
const HERO_SRCSET = HERO_WIDTHS
  .map((w) => `${HEROBASE}/w=${w},q=85,f=auto,fit=scale-down ${w}w`)
  .join(", ");

const ALT =
  "From above, a couple standing still and close together on a Metro platform at Union Station while the evening crowd blurs past them.";

const WORD = "Engagements";
const SUB = "Sessions & stories";

const REF = (id, w) => `${ENG_BASE}/${id}/w=${w},q=85,f=auto,fit=scale-down`;

const REFSET = (id) =>
  [640, 1024, 1440, 1920, 2560, 3840]
    .map((w) => `${REF(id, w)} ${w}w`)
    .join(", ");

const BURST_IDS = [
  "dsc07565", "dsc00359", "dsc00065", "dsc04004", "dsc01361", "dsc08651",
  "dsc09056", "dsc05433", "dsc05530", "dsc02492", "dsc06375", "dsc02371"
];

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

function Para({ id, w = 1400, alt, ratio = "4 / 5", flat = false, attrs }) {
  return (
    <div data-para style={{ aspectRatio: ratio, overflow: "hidden" }}>
      <img
        className={flat ? "ew-frame ew-frame--flat" : "ew-frame ew-frame--para"}
        src={REF(id, w)}
        srcSet={REFSET(id)}
        sizes="(max-width: 640px) 100vw, 50vw"
        alt={alt}
        loading="lazy"
        decoding="async"
        {...attrs}
      />
    </div>
  );
}

const SECTION_PAD = "clamp(20px,4vh,50px) 1.7vw";
const SECTION_PAD_WIDE = "clamp(24px,5vh,64px) 1.7vw 0";
const GRID_STYLE = {
  display: "grid",
  gridTemplateColumns: "repeat(12, 1fr)",
  gap: "1.4vw",
  alignItems: "start",
  maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
  margin: "0 auto"
};

export default function EngagementsPage({ onNavigate, onOpenLightbox }) {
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

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll("[data-rise]"));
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
    const root = rootRef.current;
    if (!root || REDUCED) return;
    if (!window.matchMedia("(max-width: 640px)").matches) return;
    const imgs = Array.from(root.querySelectorAll("[data-para] img"));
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

  useEffect(() => {
    const root = rootRef.current;
    if (!root || REDUCED) return;
    if (window.matchMedia("(max-width: 640px)").matches) return;
    const tweens = [];
    root.querySelectorAll("[data-para]").forEach((wrap) => {
      const img = wrap.querySelector("img");
      if (!img) return;
      const tween = gsap.fromTo(
        img,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        }
      );
      tweens.push(tween);
    });
    return () => {
      tweens.forEach((tween) => {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
      });
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || REDUCED) return;
    const ampDrift = () =>
      0.053 * window.innerHeight * (window.matchMedia("(max-width: 640px)").matches ? 0.5 : 1);
    const tweens = [];
    root.querySelectorAll("[data-drift]").forEach((container) => {
      [...container.children].forEach((frame, i) => {
        const sign = i % 2 === 0 ? 1 : -1;
        const tween = gsap.fromTo(
          frame,
          { y: () => sign * ampDrift() },
          {
            y: () => -sign * ampDrift(),
            ease: "none",
            scrollTrigger: {
              trigger: container,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true
            }
          }
        );
        tweens.push(tween);
      });
    });
    return () => {
      tweens.forEach((tween) => {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
      });
    };
  }, []);

  useEffect(() => {
    const rail = document.querySelector(".wed-chap-rail");
    const hero = rootRef.current;
    if (!rail || !hero) return;
    const chapters = Array.from(rail.querySelectorAll(".chap"))
      .map((a) => ({
        link: a,
        section: document.querySelector(a.getAttribute("href"))
      }))
      .filter((c) => c.section);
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
      aria-label="Engagements"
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
          {SUB}
        </p>
      </div>
    </section>

    <BurstGallery
      imgBase={ENG_BASE}
      imgIds={BURST_IDS}
      title="Sessions & stories"
      desc="The best engagement photos don't look like photos. They look like a very good date: the places you two actually go, the hour the light is kindest, and room for whatever the evening decides. The plan is a small story. The rest improvises."
      phoneBurst
    />

    <nav className="wed-chap-rail" data-chap-rail aria-label="Chapters">
      {[
        { href: "#chap-city", label: "The City" },
        { href: "#chap-museums", label: "The Museums" },
        { href: "#chap-datenight", label: "Date Night" },
        { href: "#chap-golden", label: "Golden Hours" }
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

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD, background: "#efede7" }}
    >
      <div data-rise style={{ maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))", margin: "0 auto" }}>
        <div style={{ width: "min(100%, 149vh)", margin: "0 auto" }}>
          <div style={{ aspectRatio: "16 / 9", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--flat"
              src={REF("dsc07317", 2200)}
              srcSet={REFSET("dsc07317")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A train streaking past the platform at Union Station while a couple stand still together beside the sign"
              width="2000"
              height="1125"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <section id="chap-city" data-chapter="The city" style={{ padding: "clamp(47px,8.5vh,105px) 28px", background: "#efede7" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <h2
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 20 }}
        >
          The city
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
          Skylines, side streets, the platform just before the train comes. The
          city you share is the truest backdrop there is, and it never needs a
          permit to look like itself.
        </p>
      </div>
    </section>

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD, background: "#efede7" }}
    >
      <div className="cbreak" style={GRID_STYLE}>
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <Para
            id="dsc00065"
            w={1400}
            alt="A couple kissing against the railing of a waterfront promenade, the towers of lower Manhattan going gold behind them"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "8 / 13", marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc00360"
            w={1400}
            alt="Seen through overhanging leaves, a couple at an iron railing above the water with the bridge and the skyline beyond"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
      </div>
    </section>

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD_WIDE, background: "#efede7" }}
    >
      <div data-rise style={{ maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))", margin: "0 auto" }}>
        <div style={{ width: "min(100%, 149vh)", margin: "0 auto" }}>
          <div style={{ aspectRatio: "16 / 9", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--flat"
              src={REF("dsc00359", 2000)}
              srcSet={REFSET("dsc00359")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="The Manhattan skyline and the Brooklyn Bridge at sunset, a crowd of onlookers along the promenade in silhouette"
              width="2000"
              height="1125"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD, background: "#efede7" }}
    >
      <div className="cbreak" style={GRID_STYLE}>
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <Para
            id="dsc00688"
            w={1400}
            alt="A couple from behind at the water's edge, holding hands and looking out toward the Statue of Liberty"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "8 / 13", marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc01344-2"
            w={1400}
            alt="A couple in sunglasses outside a Chinatown restaurant, sharing a small red takeout box under the neon Open sign"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
      </div>
    </section>

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD_WIDE, background: "#efede7" }}
    >
      <div data-rise style={{ maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))", margin: "0 auto" }}>
        <div style={{ width: "min(100%, 149vh)", margin: "0 auto" }}>
          <div style={{ aspectRatio: "16 / 9", overflow: "hidden" }}>
            <img
              className="ew-frame ew-frame--flat"
              src={REF("dsc01296-2-edit", 2000)}
              srcSet={REFSET("dsc01296-2-edit")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A Chinatown storefront at night, warm light spilling from the doorway, a car streaking past in the foreground"
              width="2000"
              height="1125"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD, background: "#efede7" }}
    >
      <div className="cbreak" style={GRID_STYLE}>
        <div data-rise style={{ gridColumn: "1 / 5" }}>
          <Para
            id="dsc06836"
            w={1300}
            alt="A couple walking hand in hand through a long vaulted stone arcade under hanging lamps"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "5 / 9", marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc07565"
            w={1400}
            alt="From above, a couple standing still on a Metro platform while the evening crowd blurs past them"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "9 / 13", marginTop: "clamp(20px, 5vh, 60px)" }}>
          <Para
            id="dsc09637"
            w={1500}
            alt="Two figures running hand in hand out of a bridge underpass into low sun, long shadows across the pavers"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
      </div>
    </section>

    <section id="chap-museums" data-chapter="The museums" style={{ padding: "clamp(47px,8.5vh,105px) 28px", background: "#efede7" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <h2
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 20 }}
        >
          The museums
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
          Washington's marble was built for this: quiet halls, tall light, and
          room to be unhurried. A museum session feels like wandering, because
          mostly it is.
        </p>
      </div>
    </section>

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD, background: "#efede7" }}
    >
      <div className="cbreak" style={GRID_STYLE}>
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <Para
            id="dsc02371"
            w={1400}
            alt="A couple silhouetted in a tall arched museum window with cherry blossom glowing pink outside it"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "8 / 13", marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc01588"
            w={1400}
            alt="A couple lying back along a gallery bench, the woman laughing straight at the camera, gilt frames on the wall above"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
      </div>
    </section>

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD, background: "#efede7" }}
    >
      <div className="cbreak" style={GRID_STYLE}>
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <Para
            id="dsc02177"
            w={1300}
            alt="A man lifting his partner off her feet in a sculpture hall, marble checkerboard floor underneath"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "8 / 13", marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc03123"
            w={1300}
            alt="Looking straight down a curving stone staircase as a couple run up it, both blurred by the movement"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
      </div>
    </section>

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD, background: "#efede7" }}
    >
      <div className="cbreak" style={GRID_STYLE}>
        <div data-rise style={{ gridColumn: "1 / 5" }}>
          <Para
            id="dsc04004"
            w={1300}
            alt="A couple walking past Monet's Japanese footbridge, motion blurred, their hands almost touching"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "5 / 9", marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc03224"
            w={1400}
            alt="A couple holding hands across two armchairs in a museum lounge, a full length portrait on the wall behind them"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "9 / 13", marginTop: "clamp(20px, 5vh, 60px)" }}>
          <Para
            id="dsc02719"
            w={1400}
            alt="A couple leaning into each other on a wooden bench in front of a landscape painting"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
      </div>
    </section>

    <section
      className="wed-editorial"
      style={{ padding: SECTION_PAD, background: "#efede7" }}
    >
      <div data-rise style={{ width: "min(64vh, 100%)", maxWidth: 720, margin: "0 auto" }}>
        <Para
          id="studio47-february-08-2026-191"
          w={1500}
          alt="A pale marble stairwell with a bronze figure on its plinth, a woman in white on the landing and her partner on the steps above"
          attrs={{ width: "3072", height: "3840" }}
        />
      </div>
    </section>

    <section id="chap-datenight" data-chapter="Date night" style={{ padding: "clamp(47px,8.5vh,105px) 28px", background: "#efede7" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <h2
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 20 }}
        >
          Date night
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
          Skip the field at sunset if that isn't you. Book the diner booth, the
          record bins, the back row of the movies: the date you'd be having
          anyway, photographed like it matters. Because it does.
        </p>
      </div>
    </section>

    <section id="chap-datenight-media" className="wed-editorial" style={{ padding: "0 1.7vw", background: "#efede7" }}>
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
          <Para
            id="dsc05210"
            w={1300}
            flat
            alt="In a cafe with every inch of wall pinned with notes and photographs, two people hiding behind an enormous cookie held up between their faces"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <Para
            id="dsc05433"
            w={1300}
            flat
            alt="A couple laughing across the table of a diner booth, the walls behind them covered in framed pictures"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <Para
            id="dsc02858"
            w={1300}
            flat
            alt="In a record shop, one of them holds an album sleeve up over their face while the other leans in behind the crates"
            attrs={{ width: "1600", height: "2000" }}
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
              src={REF("dsc02530", 2000)}
              srcSet={REFSET("dsc02530")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A wood panelled bar, a couple clinking glasses in a booth beneath a lit painting of sailboats"
              width="2000"
              height="1125"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div className="cbreak" style={{ ...GRID_STYLE, margin: "2.2vw auto 0" }}>
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <Para
            id="dsc08651"
            w={1400}
            alt="A couple in cinema seats with two boxes of popcorn, both mid laugh"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "8 / 13", marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc08670"
            w={1400}
            alt="Foreheads together in the red velvet seats of a dark cinema, lit only by the screen"
            attrs={{ width: "1600", height: "2000" }}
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
              src={REF("dsc02707", 2000)}
              srcSet={REFSET("dsc02707")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="Late sun through a curtained window throwing a starburst across a panelled room, a man in an armchair looking up at his partner"
              width="2000"
              height="1125"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div className="cbreak" style={{ ...GRID_STYLE, margin: "2.2vw auto 0" }}>
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <Para
            id="dsc09056"
            w={1400}
            alt="Close in at a party, a woman in pearls looking straight down the lens with a pink heart drawn in neon light hanging between her and her partner"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "8 / 13", marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc09116"
            w={1400}
            alt="A couple kissing against a white tiled wall, her black lace sleeves catching the flash"
            attrs={{ width: "1600", height: "2000" }}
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
              src={REF("dsc09001", 2000)}
              srcSet={REFSET("dsc09001")}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt="A dim wallpapered room lit by a single lamp, the couple leaning together into its glow"
              width="2000"
              height="1125"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div className="cbreak" style={{ ...GRID_STYLE, margin: "2.2vw auto 0" }}>
        <div data-rise style={{ gridColumn: "1 / 7" }}>
          <Para
            id="dsc06375"
            w={1300}
            alt="Cropped low at an outdoor cafe table: jeans, a boot hooked over the other chair, two red coffee cups on the tabletop above"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ gridColumn: "8 / 13", marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc06380"
            w={1300}
            alt="A red awninged coffee roaster seen from across the sidewalk, the couple at a small table out front in striped folding chairs"
            attrs={{ width: "1600", height: "2000" }}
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
          <Para
            id="dsc03765"
            w={1300}
            alt="A couple close together on a bench in a dark room, lit only by the glow of a video projection on the wall"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc02492"
            w={1400}
            alt="Black and white and deliberately smeared, hands and glasses dissolving into a long exposure"
            attrs={{ width: "1600", height: "2000" }}
          />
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
        <Para
          id="dsc09462"
          w={1400}
          alt="Two hands resting on a dark table in near darkness, one arm tattooed, a ring catching the last of the light"
          attrs={{ width: "1600", height: "2000" }}
        />
      </div>
    </section>

    <section id="chap-golden" data-chapter="Golden hours" style={{ padding: "clamp(47px,8.5vh,105px) 28px", background: "#efede7" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <h2
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 20 }}
        >
          Golden hours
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
          And when the field at sunset is you: the park at seven, the grass
          still warm, the light doing most of the talking. Bring the outfit you
          almost didn't dare to.
        </p>
      </div>
    </section>

    <section id="chap-golden-media" className="wed-editorial" style={{ padding: "0 1.7vw", background: "#efede7" }}>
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
          <Para
            id="dsc01067-2"
            w={1400}
            flat
            alt="A woman laughing on a garden bench with her partner stretched back across her lap, roses behind them"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <Para
            id="dsc01107-2"
            w={1400}
            flat
            alt="A man with a hand at his partner's cheek among flowering shrubs, the trees behind them turning gold"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div style={{ aspectRatio: "4 / 5", overflow: "hidden" }}>
          <Para
            id="dsc01316"
            w={1300}
            flat
            alt="Black and white: a long ivy grown wall running away down a path, the couple small at the foot of it under the trees"
            attrs={{ width: "1600", height: "2000" }}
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
          alignItems: "start",
          paddingBottom: "clamp(20px, 4vh, 50px)"
        }}
      >
        <div data-rise>
          <Para
            id="dsc01361"
            w={1300}
            alt="Nose to nose at sunset, the sun burning through the narrow gap between their faces"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
        <div data-rise style={{ marginTop: "clamp(40px, 10vh, 120px)" }}>
          <Para
            id="dsc05530"
            w={1300}
            alt="Two figures in a tight embrace framed by a dark stone archway, one lantern hanging above them"
            attrs={{ width: "1600", height: "2000" }}
          />
        </div>
      </div>
    </section>

    <section style={{ padding: "clamp(50px,9vh,110px) 28px", background: "#efede7" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <div
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 18 }}
        >
          At home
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
          It can also just be a Tuesday, on the window seat, with the good coffee.
        </p>
      </div>
    </section>

    <section className="wed-editorial" style={{ padding: "0 1.7vw clamp(20px,4vh,50px)", background: "#efede7" }}>
      <div data-rise style={{ width: "min(64vh, 100%)", maxWidth: 720, margin: "0 auto" }}>
        <Para
          id="dscf4115"
          w={1500}
          alt="Cross legged on the cushion of a bay window, foreheads together, hands held between them"
          attrs={{ width: "2560", height: "3840" }}
        />
      </div>
    </section>

    <section style={{ padding: "clamp(47px,8.5vh,105px) 28px", background: "#efede7" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
        <div
          className="lab"
          data-rise
          style={{ fontSize: "var(--lab)", color: "#9a8f7c", marginBottom: 20 }}
        >
          The practical
        </div>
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
          Sessions run an hour to ninety minutes, or two hours if you'd rather not
          rush. As many locations as the time allows, always timed to the light.
          Galleries take three to four weeks, sometimes a week or two longer in
          the busy season, because I edit every photo myself. If you need them by
          a certain date, like for save the dates, tell me before you book.
          Outfit changes welcome.           Dogs strongly encouraged.
        </p>
      </div>
    </section>

    <ChapterNav />
    </>
  );
}
