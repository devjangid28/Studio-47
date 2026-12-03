import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BurstGallery from "./BurstGallery.jsx";

gsap.registerPlugin(ScrollTrigger);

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

  useEffect(() => {
    const root = rootRef.current;
    const img = imgRef.current;
    if (!root || !img) return;
    if (REDUCED) return;

    const tween = gsap.fromTo(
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

    return () => {
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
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

    <BurstGallery />

    </>
  );
}
