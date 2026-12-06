import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const IMG_BASE =
  "https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/editorials";

const img = (id) =>
  `${IMG_BASE}/${id}/w=1100,q=85,f=auto,fit=scale-down`;

const SCENES = [
  {
    word: "Exchange",
    kicker: "Editorial Exchange 2 · Baltimore · July 2026",
    href: "/editorials/exchange",
    radius: 650,
    cards: [
      { id: "a7300839", pos: "center", alt: "Magenta hair mid toss, a hand at the collar, against a brown backdrop" },
      { id: "dsc08260", pos: "center", alt: "A Lattly Mocha Rose Water can among red roses and white lilies" },
      { id: "a7301220", pos: "center", alt: "Kyle Starling in a striped tank top and jeans sprawled on the leather sofa, sneakers on the striped rug" },
      { id: "dsc08474-edit", pos: "center", alt: "A mirrored double portrait, magenta hair on both sides" },
      { id: "dsc08420", pos: "center", alt: "Three Lattly bottles lying in a row on dark green" },
      { id: "a7301040", pos: "center", alt: "A can of Lattly held to her forehead in front of the vending machine" }
    ]
  },
  {
    word: "Capital",
    kicker: "Series 01 · Monuments · Washington DC",
    href: "#preview-capital",
    radius: 650,
    cards: [
      { id: "dsc06526", pos: "center", alt: "A figure in a sculptural white jacket and one long black glove, standing against a stone wall carved with the closing lines of the Gettysburg Address" },
      { id: "dsc06624", pos: "center", alt: "A lone figure dressed in white on the empty plaza at night, the lit obelisk of the Washington Monument rising behind them and repeating in the reflecting pool" },
      { id: "dsc06882-edit-edit", pos: "center", alt: "A woman in a draped blue gown holding a burning torch outside The Washington Post building at dusk" },
      { id: "dsc07100-2", pos: "center", alt: "A woman in a pale blue coat, jewelled cap and oversized black sunglasses, chin lifted, standing between the white steel spires of the Air Force Memorial" },
      { id: "dsc07110", pos: "center", alt: "The same woman in black with silver opera gloves, in profile against a white curved wall that throws her shadow twice her size" },
      { id: "dsc05305-edit", pos: "32% center", alt: "A woman in a teal suit standing alone at the top of a wide flight of marble steps under heavy grey cloud, an ornate cast iron lamppost at the edge of the frame" }
    ]
  },
  {
    word: "In Studio",
    kicker: "Series 02 · Campaign & color",
    href: "#preview-in-studio",
    radius: 650,
    cards: [
      { id: "dsc03012-edit", pos: "center", alt: "The same man seated on a director's chair with his legs crossed, against a teal wall of repeated brand lettering" },
      { id: "dsc03089", pos: "center", alt: "A woman in a cream ribbed knit holding a small bunch of orange and pink flowers against violet" },
      { id: "dsc03353", pos: "center", alt: "A woman in mustard yellow with her mouth wide open beneath a glittered cherry dangled above it, a purple ruffled cake in her other hand" },
      { id: "dsc03684-edit", pos: "center", alt: "Two women either side of a fluted plinth with a teal rotary telephone on it, one leaning in a yellow dress, the other holding up purple swatch cards" },
      { id: "dsc04581", pos: "center", alt: "A woman in black on a low stool in front of an enormous yellow disc, a pale blue rotary telephone at her feet and her shadow thrown across the light" },
      { id: "dsc06225-edit", pos: "center", alt: "A woman crowned and seated with a long sword held upright in her hand, a red silk cape sweeping out behind her into the black" }
    ]
  },
  {
    word: "Figures",
    kicker: "Series 03 · Studio noir",
    href: "#preview-figures",
    radius: 650,
    cards: [
      { id: "the-heel", pos: "center", alt: "A dancer in a grey draped dress braced against an enormous black stiletto on a white sweep, dwarfed by it" },
      { id: "dsc01429-edit", pos: "center", alt: "A man in a black suit thrown back across a tubular steel sling chair in a small pool of light" },
      { id: "dsc00670", pos: "center", alt: "A man in a tuxedo and heavy black glasses against deep teal, looking straight down the lens" },
      { id: "dsc08341-2", pos: "center", alt: "A woman in a navy sequinned gown sitting low on the floor, legs wide, held in a tight circle of light" },
      { id: "img-3364", pos: "center", alt: "A person in a red, white and black colour blocked puffer jacket, arms folded, against black" },
      { id: "dsc09933", pos: "center", alt: "Shot from the ground between a pair of denim clad legs, a man in dark glasses looks down into the lens against blue sky" }
    ]
  },
  {
    word: "Soft Light",
    kicker: "Series 04 · At home & afield",
    href: "#preview-soft-light",
    cards: [
      { id: "dsc08382", pos: "center", alt: "A woman in a red patterned dress sitting on the grass in front of a bank of hydrangeas, a black dog leaning into her" },
      { id: "dsc08749", pos: "center", alt: "A woman reclining on a fur throw with her legs kicked up, backlit by sheer curtains" },
      { id: "dsc08850", pos: "center", alt: "A woman on a yellow sofa with a black French bulldog asleep beside her, late light coming through the curtains" },
      { id: "img-1953", pos: "center", alt: "A woman in an orange dress standing in the stubble with one arm raised to a wide, clouded sky" }
    ]
  }
];

export default function EditorialsPage({ onNavigate }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const tweens = [];
    const triggers = [];
    const onClickers = [];

    root.querySelectorAll(".scene").forEach((scene) => {
      const cells = scene.querySelectorAll(".carousel__cell");
      const radius = +scene.dataset.radius || 500;
      cells.forEach((c, i) => {
        c.style.transform =
          `rotateY(${i * 360 / cells.length}deg) translateZ(${radius}px)`;
      });

      if (scene.dataset.href) {
        const onClick = (e) => {
          if (!e.target.closest("a")) window.location.href = scene.dataset.href;
        };
        scene.addEventListener("click", onClick);
        onClickers.push([scene, onClick]);
      }

      if (REDUCED) return;

      const scrub = (ease) => ({
        ease,
        scrollTrigger: {
          trigger: scene,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      });

      const car = scene.querySelector(".carousel");
      const cards = scene.querySelectorAll(".card");

      const t1 = gsap.fromTo(
        car,
        { z: -550, rotationX: 3, rotationY: 0, rotation: 3 },
        { z: -550, rotationX: -3, rotationY: -180, rotation: -3, ...scrub("sine.inOut") }
      );
      const t2 = gsap.fromTo(
        cards,
        { rotation: 10 },
        { rotation: -10, ...scrub("none") }
      );
      const t3 = gsap.fromTo(
        cards,
        { filter: "brightness(250%)" },
        { filter: "brightness(80%)", ...scrub("power3.out") }
      );
      const t4 = gsap.fromTo(
        scene.querySelector(".scene__title"),
        { y: "7vh" },
        { y: "-7vh", ...scrub("none") }
      );

      const tl = gsap
        .timeline({
          scrollTrigger: {
            trigger: scene,
            start: "top 45%",
            toggleActions: "play none none reverse"
          }
        })
        .fromTo(
          scene.querySelector(".scene__kicker"),
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.6, ease: "power1.out" },
          0
        )
        .fromTo(
          scene.querySelectorAll(".char"),
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.025, stagger: 0.04, ease: "none" },
          0
        );

      tweens.push(t1, t2, t3, t4, tl);
      triggers.push(
        t1.scrollTrigger,
        t2.scrollTrigger,
        t3.scrollTrigger,
        t4.scrollTrigger,
        tl.scrollTrigger
      );
    });

    return () => {
      onClickers.forEach(([el, fn]) => el.removeEventListener("click", fn));
      tweens.forEach((t) => t.kill());
      triggers.forEach((tr) => tr && tr.kill());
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
          {...(s.radius ? { "data-radius": s.radius } : {})}
          data-href={s.href || undefined}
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
              <div
                key={card.id}
                className="carousel__cell"
                style={{
                  transform: `rotateY(${i * 360 / s.cards.length}deg) translateZ(${s.radius || 500}px)`
                }}
              >
                <div
                  className="card"
                  style={{
                    "--img": `url(${img(card.id)})`,
                    "--pos": card.pos
                  }}
                >
                  <div className="card__face card__face--front">
                    <img
                      className="ed-card-img"
                      src={img(card.id)}
                      alt={card.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="card__face card__face--back" />
                </div>
              </div>
            ))}
          </div>

          <div className="scene-grid">
            {s.cards.map((card) => (
              <img
                key={card.id}
                src={img(card.id)}
                alt={card.alt}
                loading="lazy"
                decoding="async"
              />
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
