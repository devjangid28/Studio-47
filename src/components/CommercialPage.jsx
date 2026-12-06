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

const COM_BASE =
  "https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/commercial";

const HEROBASE = `${COM_BASE}/rooftop-pool`;
const HERO_W = 2200;
const HERO_URL = `${HEROBASE}/w=${HERO_W},q=85,f=auto,fit=scale-down`;
const HERO_WIDTHS = [640, 1024, 1440, 1920, 2560, 3840];
const HERO_SRCSET = HERO_WIDTHS
  .map((w) => `${HEROBASE}/w=${w},q=85,f=auto,fit=scale-down ${w}w`)
  .join(", ");

const ALT =
  "A hotel pool deck photographed straight down from the air, loungers ranked along both long sides and clipped hedges squaring off the ends, dark green harbour water across the top of the frame.";

const WORD = "Commercial";
const SUB = "Selected work";

const REF = (id, w) => `${COM_BASE}/${id}/w=${w},q=85,f=auto,fit=scale-down`;

const REFSET = (id) =>
  [640, 1024, 1440, 1920, 2560, 3840]
    .map((w) => `${REF(id, w)} ${w}w`)
    .join(", ");

const BURST_IDS = [
  "rooftop-pool", "dsc03333", "dsc03834", "avfuel-01-jet-hangar-dusk",
  "avfuel-04-cabin", "dji-20250423194623-0025-d", "dsc06285",
  "bwi-04-shuttle-bus", "bwi-09-parking-tower", "dsc05941",
  "dsc03278", "img-5185-edit"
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

function Wide({ id, w = 2000, alt }) {
  return (
    <div data-rise style={{ maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))", margin: "0 auto" }}>
      <div style={{ width: "min(100%, 149vh)", margin: "0 auto" }}>
        <div style={{ aspectRatio: "16 / 9", overflow: "hidden" }}>
          <img
            className="ew-frame ew-frame--flat"
            src={REF(id, w)}
            srcSet={REFSET(id)}
            sizes="(max-width: 640px) 100vw, 50vw"
            alt={alt}
            width="2000"
            height="1125"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </div>
  );
}

const SECTION_PAD = "clamp(20px,4vh,50px) 1.7vw";
const GRID_STYLE = {
  display: "grid",
  gridTemplateColumns: "repeat(12, 1fr)",
  gap: "1.4vw",
  alignItems: "start",
  maxWidth: "min(1560px, calc(165 * var(--lap-vh, 1px)))",
  margin: "0 auto"
};

const PROJECTS = [
  {
    id: "chap-recpier",
    title: "Rec Pier Chop House",
    meta: "Andrew Carmellini · Pendry Baltimore",
    wide: null,
    trios: [
      [
        { id: "dsc03333", w: 1400, alt: "Two chefs at a marble raw bar building tiered seafood stands, plates of oysters on ice laid out in front of them and shelves of preserves behind" },
        { id: "dsc03318", w: 1400, alt: "A glass of butterscotch pudding with a spoonful of cream and three glazed hazelnuts, on a saucer on a marble counter" },
        { id: "dsc03340", w: 1400, alt: "A chef reaching over a two tier seafood stand of shrimp, crab, tuna tartare and lemon on the upper plate and oysters on ice below" }
      ],
      [
        { id: "dsc03271-edit", w: 1400, alt: "Shelves of olive oil tins and preserving jars lit under two copper pendant lamps on a brick wall, with diners passing in front of them in a blur" },
        { id: "dsc03725", w: 1400, alt: "A bowl of green pesto fusilli with pine nuts and a spoonful of ricotta, on a candlelit table, with a woman laughing behind it" },
        { id: "dsc03834", w: 1400, alt: "Four seared scallops in a saffron broth with red peppers, olives and purple shiso on a Rec Pier plate, a fork resting in it" }
      ]
    ]
  },
  {
    id: "chap-avfuel",
    title: "Avfuel",
    meta: "Chantilly Air Jet Center · Manassas, Virginia",
    wide: {
      id: "avfuel-01-jet-hangar-dusk",
      w: 2000,
      alt: "A white and blue business jet on a tow cart outside a lit hangar marked Duncan Aviation, the last of the sunset low on the horizon"
    },
    trios: [
      [
        { id: "avfuel-02-fuel-truck-over-wing", w: 1400, alt: "Over a jet wing and a crew member's shoulder, a polished fuel truck marked Chantilly Air with the red Avfuel mark crosses the ramp in front of the hangars" },
        { id: "avfuel-03-fueler-avfuel-sign", w: 1400, alt: "A fueler in a black beanie, sunglasses and green gloves holding the fuel nozzle by the nose of a jet, the red Avfuel sign on the hangar wall behind" },
        { id: "avfuel-05-lounge-chair", w: 1400, alt: "A corner of the lounge: a grey armchair against a dark woven wall, marble panels, vases on a ledge and a low table with books" }
      ],
      [
        { id: "avfuel-06-banquette", w: 1400, alt: "Two women talking over a laptop at a round marble table on a caramel leather banquette, framed prints on the wall above" },
        { id: "avfuel-07-front-desk", w: 1400, alt: "A woman in a black suit at the front desk talking with the smiling man behind it, an Avfuel Network sign on the wall and a jet outside the window" },
        { id: "avfuel-08-terminal-dusk", w: 1400, alt: "The Chantilly Air terminal at dusk, its name lit above the curved entrance canopy and stone columns" }
      ]
    ]
  },
  {
    id: "chap-bmore",
    title: "B'more SUP",
    meta: "Baltimore",
    wide: null,
    trios: [
      [
        { id: "dji-20250423194623-0025-d", w: 1400, alt: "Directly overhead: a long pool between two ranks of loungers, planting and cabanas framing it, the water of the harbour along the top edge" },
        { id: "dji-20250423225851-0039-d", w: 1400, alt: "From out on the water, the low waterfront building with its pool and rows of loungers, city rooftops behind, two paddleboarders crossing the foreground" },
        { id: "dsc06190-edit", w: 1400, alt: "Two people sitting cross-legged on paddleboards in the pool with both arms stretched overhead" }
      ],
      [
        { id: "dsc06220", w: 1400, alt: "A bearded man in blue and a blonde woman in a printed tank sitting cross-legged on their boards, both laughing at the camera" },
        { id: "dsc06285", w: 1400, alt: "The pair in upward-facing dog on their boards, the glass and stone front of the building behind them" },
        { id: "dsc06337", w: 1400, alt: "A man standing on a paddleboard mid-stroke, paddle planted in the pool" }
      ]
    ]
  },
  {
    id: "chap-bwi",
    title: "BWI Thurgood Marshall Airport",
    meta: "Easy Come, Easy Go",
    wide: {
      id: "bwi-04-shuttle-bus",
      w: 2000,
      alt: "A couple with rolling bags boarding a shuttle bus with yellow handrails, seen from the back of the bus"
    },
    trios: [
      [
        { id: "bwi-01-car-trunk", w: 1400, alt: "A smiling couple at the open back of an SUV in the airport parking lot, unloading for their flight" },
        { id: "bwi-03-moving-walkway", w: 1400, alt: "A man with a red suitcase on the moving walkway in the white skywalk, a woman with a carry-on close in the foreground" },
        { id: "bwi-05-shuttle-laugh", w: 1400, alt: "A young couple laughing as they hold the yellow rails of the shuttle bus" }
      ],
      [
        { id: "bwi-06-skywalk-walk", w: 1400, alt: "A couple walking side by side with red suitcases down the long bright skywalk" },
        { id: "bwi-09-parking-tower", w: 1400, alt: "A couple wheeling red suitcases across the parking lot toward the terminal, the control tower above the roofline" },
        { id: "bwi-13-gate-window", w: 1400, alt: "A man with a carry-on standing at the tall gate windows at dusk, looking out at the airfield" }
      ]
    ]
  }
];

export default function CommercialPage({ onNavigate, onOpenLightbox }) {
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
      aria-label="Commercial"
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
      imgBase={COM_BASE}
      imgIds={BURST_IDS}
      title="Selected work"
      desc="Every project is scoped and quoted on its own terms: usage, deliverables and timeline agreed up front, licensing written plainly."
      phoneBurst
    />

    <nav className="wed-chap-rail" data-chap-rail aria-label="Chapters">
      {PROJECTS.map((p) => (
        <a
          key={p.id}
          className="chap"
          href={`#${p.id}`}
          onClick={(e) => {
            e.preventDefault();
            document.querySelector(`#${p.id}`)?.scrollIntoView({
              behavior: "smooth",
              block: "start"
            });
          }}
        >
          <span className="chap-tick" />
          <span className="chap-name">{p.title}</span>
        </a>
      ))}
    </nav>

    {PROJECTS.map((p) => (
      <section key={p.id}>
        <section id={p.id} data-chapter={p.title} style={{ padding: "clamp(47px,8.5vh,105px) 28px", background: "#efede7" }}>
          <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
            <h2
              className="lab"
              data-rise
              style={{ fontSize: "var(--lab)", color: "#9a8f7c" }}
            >
              {p.title}
            </h2>
            <div
              data-rise
              className="lab"
              style={{ fontSize: "var(--lab-quiet)", letterSpacing: "0.18em", color: "#9a8f7c", marginTop: 10 }}
            >
              {p.meta}
            </div>
          </div>
        </section>

        {p.wide && (
          <section
            className="wed-editorial"
            style={{ padding: SECTION_PAD, background: "#efede7" }}
          >
            <Wide id={p.wide.id} w={p.wide.w} alt={p.wide.alt} />
          </section>
        )}

        {p.trios.map((trio, i) => (
          <section
            key={i}
            className="wed-editorial"
            style={{ padding: SECTION_PAD, background: "#efede7" }}
          >
            <div className="cbreak" style={GRID_STYLE}>
              <div data-rise style={{ gridColumn: "1 / 5" }}>
                <Para id={trio[0].id} w={trio[0].w} alt={trio[0].alt} attrs={{ width: "3072", height: "3840" }} />
              </div>
              <div data-rise style={{ gridColumn: "5 / 9", marginTop: "clamp(40px, 10vh, 120px)" }}>
                <Para id={trio[1].id} w={trio[1].w} alt={trio[1].alt} attrs={{ width: "1600", height: "2000" }} />
              </div>
              <div data-rise style={{ gridColumn: "9 / 13", marginTop: "clamp(20px, 5vh, 60px)" }}>
                <Para id={trio[2].id} w={trio[2].w} alt={trio[2].alt} attrs={{ width: "1600", height: "2000" }} />
              </div>
            </div>
          </section>
        ))}
      </section>
    ))}

    <section className="com-plate" data-gallery="Curology">
      <div className="com-label">
        <div className="lab com-name">Curology</div>
      </div>
      <div className="com-grid com-grid--one">
        <div
          className="com-item"
          tabIndex={0}
          role="button"
          aria-label="Open A white cylindrical skincare bottle tipped at an angle on white, soft out-of-focus shapes crossing the front of the frame full screen"
          onClick={() => onOpenLightbox([{ full: REF("img-5185-edit", 2400), src: REF("img-5185-edit", 1400) }], 0)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpenLightbox([{ full: REF("img-5185-edit", 2400), src: REF("img-5185-edit", 1400) }], 0);
            }
          }}
        >
          <img
            src={REF("img-5185-edit", 1400)}
            data-full={REF("img-5185-edit", 2400)}
            loading="lazy"
            decoding="async"
            alt="A white cylindrical skincare bottle tipped at an angle on white, soft out-of-focus shapes crossing the front of the frame"
          />
        </div>
      </div>
    </section>

    <section style={{ padding: "clamp(70px,12vh,140px) 28px clamp(34px,6vh,70px)", background: "#efede7" }}>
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
          Every project is scoped and quoted on its own terms: usage, deliverables
          and timeline agreed up front, licensing written plainly. It starts with{" "}
          <a
            href="#contact"
            style={{ borderBottom: "1px solid rgba(36,26,16,0.35)", paddingBottom: 2, color: "#241a10" }}
            onClick={(e) => {
              e.preventDefault();
              onNavigate("contact");
            }}
          >
            the inquiry form
          </a>
          .
        </p>
      </div>
    </section>

    <section style={{ padding: "clamp(50px,9vh,110px) 28px", background: "#efede7" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center" }}>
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
          Ready to start? Inquire with the brief in hand or just an idea.
        </p>
      </div>
    </section>

    <ChapterNav />
    </>
  );
}
