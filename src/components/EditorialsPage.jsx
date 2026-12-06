import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

if (typeof window !== "undefined") {
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const IMG_BASE =
  "https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/editorials";

const img = (id) =>
  `${IMG_BASE}/${id}/w=1100,q=85,f=auto,fit=scale-down`;

const PLACEHOLDER = (() => {
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='600' height='720' viewBox='0 0 600 720'>" +
    "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0' stop-color='#2b2721'/><stop offset='1' stop-color='#181512'/>" +
    "</linearGradient></defs>" +
    "<rect width='600' height='720' fill='url(#g)'/>" +
    "<circle cx='300' cy='300' r='92' fill='none' stroke='#9a8f7c' stroke-width='10' opacity='0.6'/>" +
    "<path d='M214 470 L300 384 L386 470 Z' fill='none' stroke='#9a8f7c' stroke-width='10' opacity='0.6'/>" +
    "</svg>";
  return "data:image/svg+xml," + encodeURIComponent(svg);
})();

const phImg = (seed) => `https://picsum.photos/seed/${seed}/600/720`;

const srcOf = (card) =>
  card.id.indexOf("ph-") === 0 ? phImg(`edi-${card.id}`) : img(card.id);

const pad = (cards, n) => {
  const out = cards.slice();
  while (out.length < n) {
    out.push({
      id: `ph-${out.length + 1}`,
      alt: `Placeholder editorial frame ${out.length + 1}`
    });
  }
  return out;
};

const SCENES = [
  {
    word: "Exchange",
    kicker: "Editorial Exchange 2 · Baltimore · July 2026",
    href: "/editorials/exchange",
    cards: pad([
      { id: "a7300839", alt: "Magenta hair mid toss, a hand at the collar, against a brown backdrop" },
      { id: "dsc08260", alt: "A Lattly Mocha Rose Water can among red roses and white lilies" },
      { id: "a7301220", alt: "Kyle Starling in a striped tank top and jeans sprawled on the leather sofa, sneakers on the striped rug" },
      { id: "dsc08474-edit", alt: "A mirrored double portrait, magenta hair on both sides" },
      { id: "dsc08420", alt: "Three Lattly bottles lying in a row on dark green" },
      { id: "a7301040", alt: "A can of Lattly held to her forehead in front of the vending machine" }
    ], 6)
  },
  {
    word: "Capital",
    kicker: "Series 01 · Monuments · Washington DC",
    href: "/editorials/capital",
    cards: pad([
      { id: "dsc06526", alt: "A figure in a sculptural white jacket and one long black glove, standing against a stone wall carved with the closing lines of the Gettysburg Address" },
      { id: "dsc06624", alt: "A lone figure dressed in white on the empty plaza at night, the lit obelisk of the Washington Monument rising behind them and repeating in the reflecting pool" },
      { id: "dsc06882-edit-edit", alt: "A woman in a draped blue gown holding a burning torch outside The Washington Post building at dusk" },
      { id: "dsc07100-2", alt: "A woman in a pale blue coat, jewelled cap and oversized black sunglasses, chin lifted, standing between the white steel spires of the Air Force Memorial" },
      { id: "dsc07110", alt: "The same woman in black with silver opera gloves, in profile against a white curved wall that throws her shadow twice her size" },
      { id: "dsc05305-edit", alt: "A woman in a teal suit standing alone at the top of a wide flight of marble steps under heavy grey cloud, an ornate cast iron lamppost at the edge of the frame" }
    ], 7)
  },
  {
    word: "In Studio",
    kicker: "Series 02 · Campaign & color",
    href: "/editorials/in-studio",
    cards: pad([
      { id: "dsc03012-edit", alt: "The same man seated on a director's chair with his legs crossed, against a teal wall of repeated brand lettering" },
      { id: "dsc03089", alt: "A woman in a cream ribbed knit holding a small bunch of orange and pink flowers against violet" },
      { id: "dsc03353", alt: "A woman in mustard yellow with her mouth wide open beneath a glittered cherry dangled above it, a purple ruffled cake in her other hand" },
      { id: "dsc03684-edit", alt: "Two women either side of a fluted plinth with a teal rotary telephone on it, one leaning in a yellow dress, the other holding up purple swatch cards" },
      { id: "dsc04581", alt: "A woman in black on a low stool in front of an enormous yellow disc, a pale blue rotary telephone at her feet and her shadow thrown across the light" },
      { id: "dsc06225-edit", alt: "A woman crowned and seated with a long sword held upright in her hand, a red silk cape sweeping out behind her into the black" }
    ], 9)
  },
  {
    word: "Figures",
    kicker: "Series 03 · Studio noir",
    href: "/editorials/figures",
    cards: pad([
      { id: "the-heel", alt: "A dancer in a grey draped dress braced against an enormous black stiletto on a white sweep, dwarfed by it" },
      { id: "dsc01429-edit", alt: "A man in a black suit thrown back across a tubular steel sling chair in a small pool of light" },
      { id: "dsc00670", alt: "A man in a tuxedo and heavy black glasses against deep teal, looking straight down the lens" },
      { id: "dsc08341-2", alt: "A woman in a navy sequinned gown sitting low on the floor, legs wide, held in a tight circle of light" },
      { id: "img-3364", alt: "A person in a red, white and black colour blocked puffer jacket, arms folded, against black" },
      { id: "dsc09933", alt: "Shot from the ground between a pair of denim clad legs, a man in dark glasses looks down into the lens against blue sky" }
    ], 7)
  },
  {
    word: "Soft Light",
    kicker: "Series 04 · At home & afield",
    href: "/editorials/soft-light",
    cards: pad([
      { id: "dsc08382", alt: "A woman in a red patterned dress sitting on the grass in front of a bank of hydrangeas, a black dog leaning into her" },
      { id: "dsc08749", alt: "A woman reclining on a fur throw with her legs kicked up, backlit by sheer curtains" },
      { id: "dsc08850", alt: "A woman on a yellow sofa with a black French bulldog asleep beside her, late light coming through the curtains" },
      { id: "img-1953", alt: "A woman in an orange dress standing in the stubble with one arm raised to a wide, clouded sky" }
    ], 10)
  }
];

export default function EditorialsPage({ onNavigate }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const onClickers = [];

    const layout = () => {
      root.querySelectorAll(".scene").forEach((scene) => {
        const carousel = scene.querySelector(".carousel");
        const cells = scene.querySelectorAll(".carousel__cell");
        const R = carousel.clientWidth * 1.86;
        cells.forEach((c, i) => {
          c.style.transform =
            `rotateY(${(i * 360) / cells.length}deg) translateZ(${R}px)`;
        });
      });
    };

    root.querySelectorAll(".scene").forEach((scene) => {
      if (scene.dataset.href) {
        const onClick = (e) => {
          if (!e.target.closest("a")) window.location.href = scene.dataset.href;
        };
        scene.addEventListener("click", onClick);
        onClickers.push([scene, onClick]);
      }
    });

    layout();

    if (REDUCED) {
      return () => {
        onClickers.forEach(([el, fn]) => el.removeEventListener("click", fn));
      };
    }

    const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.2 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    window.__lenis = lenis;

    const update = () => {
      const vh = window.innerHeight;
      root.querySelectorAll(".scene").forEach((scene) => {
        const rect = scene.getBoundingClientRect();
        let p = (vh - rect.top) / (vh + rect.height);
        if (p < 0) p = 0;
        else if (p > 1) p = 1;
        const q = -(Math.cos(Math.PI * p) - 1) / 2;
        const y = -180 * q;
        const tilt = 3 - 6 * q;
        scene.querySelector(".carousel").style.transform =
          `translate3d(0px, 0px, -366px) rotate(${tilt}deg) rotateY(${y}deg) rotateX(${tilt}deg)`;
        scene.querySelector(".scene__title").style.transform =
          `translate3d(0px, ${7 - 14 * p}vh, 0px)`;
        const brightness = 80 + 170 * Math.pow(1 - p, 4);
        scene.querySelectorAll(".card").forEach((card) => {
          card.style.transform = `rotate(${10 - 20 * p}deg)`;
          card.style.filter = `brightness(${brightness}%)`;
        });
      });
    };
    gsap.ticker.add(update);
    update();

    const ctx = gsap.context(() => {
      root.querySelectorAll(".scene").forEach((scene) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: scene,
              start: "top 50%",
              once: true
            }
          })
          .fromTo(
            scene.querySelector(".scene__kicker"),
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.5, ease: "power2.out" },
            0
          )
          .fromTo(
            scene.querySelectorAll(".char"),
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.04, stagger: 0.04, ease: "power2.out" },
            0
          );
      });
    }, root);

    const onResize = () => {
      layout();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
    }

    return () => {
      window.removeEventListener("resize", onResize);
      onClickers.forEach(([el, fn]) => el.removeEventListener("click", fn));
      gsap.ticker.remove(tick);
      gsap.ticker.remove(update);
      ctx.revert();
      if (window.__lenis === lenis) window.__lenis = null;
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <section className="ed-hero" style={{ cursor: "pointer" }}>
        <h1 className="ed-title" data-hero-rise>
          Editorials
        </h1>
        <p className="ed-lede" data-hero-rise>
          Fashion, concept and campaign photography by Studio 47, shot in
          Washington DC and New York with a film-inspired, editorial eye.
          Scroll to turn each series, or open one to see the frames.
        </p>
      </section>

      <div className="scene-wrapper" data-scene-wrapper ref={rootRef}>
        {SCENES.map((s) => (
          <section
            key={s.word}
            className="scene"
            data-href={s.href}
          >
            <h2 className="scene__title">
              <a href={s.href}>
                <span className="lab scene__kicker">{s.kicker}</span>
                <span className="disp scene__text">
                  {s.word.split("").map((ch, i) => (
                    <span key={i} className="char">
                      {ch === " " ? "\u00A0" : ch}
                    </span>
                  ))}
                </span>
              </a>
            </h2>

            <div className="carousel">
              {s.cards.map((card, i) => (
                <div key={i} className="carousel__cell">
                  <div className="card">
                    <div className="card__face card__face--front">
                      <img
                        className="ed-card-img"
                        src={srcOf(card)}
                        alt={card.alt}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          if (e.currentTarget.src !== PLACEHOLDER) {
                            e.currentTarget.src = PLACEHOLDER;
                          }
                        }}
                      />
                    </div>
                    <div className="card__face card__face--back" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="ed-outro">
        <p className="ed-lede" data-rise>
          Editorial commissions and concept collaborations are open for 2026–27.
        </p>
        <span className="lab ed-cta-tag" data-rise>Start here</span>
        <a className="disp ed-cta" href="/contact" data-rise
          onClick={(e) => { e.preventDefault(); if (onNavigate) onNavigate("contact"); }}>
          Inquire
        </a>
        <div className="ed-nav" data-rise>
          <a className="lab ed-prev" href="/commercial">← Previous · 03 Commercial</a>
          <a className="lab ed-next" href="/weddings">Up next · 01 Weddings →</a>
        </div>
      </section>
    </>
  );
}
