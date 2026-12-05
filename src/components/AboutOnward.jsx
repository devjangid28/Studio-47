import { useEffect, useRef } from "react";
import gsap from "gsap";

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function SplitWord({ text }) {
  return (
    <span className="disp ab-onward-word" data-split>
      <span className="ab-onward-word-inner">
        {Array.from(text).map((ch, i) => (
          <span key={i} className="ab-onward-letter">{ch}</span>
        ))}
        <span className="ab-onward-word-ghost" aria-hidden="true">
          {Array.from(text).map((ch, i) => (
            <span key={i} className="ab-onward-letter">{ch}</span>
          ))}
        </span>
      </span>
    </span>
  );
}

function OnwardRow({ tag, word, href, onNavigate }) {
  const rowRef = useRef(null);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || REDUCED) return;

    const letters = Array.from(row.querySelectorAll(".ab-onward-word .ab-onward-letter"));
    const ghostLetters = Array.from(row.querySelectorAll(".ab-onward-word-ghost .ab-onward-letter"));
    if (!letters.length || !ghostLetters.length) return;

    gsap.set(letters, { yPercent: 0 });
    gsap.set(ghostLetters, { yPercent: 115 });

    const roll = (dir) => {
      gsap.to(letters, {
        yPercent: dir > 0 ? -115 : 0,
        duration: 0.45,
        ease: "power3.out",
        stagger: 0.025 * dir,
        overwrite: "auto"
      });
      gsap.to(ghostLetters, {
        yPercent: dir > 0 ? 0 : 115,
        duration: 0.45,
        ease: "power3.out",
        stagger: 0.025 * dir,
        overwrite: "auto"
      });
    };

    const onEnter = () => roll(1);
    const onLeave = () => roll(-1);

    row.addEventListener("mouseenter", onEnter);
    row.addEventListener("mouseleave", onLeave);
    row.addEventListener("focusin", onEnter);
    row.addEventListener("focusout", onLeave);

    return () => {
      row.removeEventListener("mouseenter", onEnter);
      row.removeEventListener("mouseleave", onLeave);
      row.removeEventListener("focusin", onEnter);
      row.removeEventListener("focusout", onLeave);
      gsap.killTweensOf(letters);
      gsap.killTweensOf(ghostLetters);
    };
  }, []);

  return (
    <a
      ref={rowRef}
      href={href}
      className="close-row close-row--next"
      data-rise
      aria-label={word}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(href.replace(/^\/+/, ""));
      }}
    >
      <span className="close-row-inner">
        <span className="lab next-tag">{tag}</span>
        <SplitWord text={word} />
      </span>
    </a>
  );
}

export default function AboutOnward({ onNavigate }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || REDUCED) return;

    const els = Array.from(root.querySelectorAll("[data-rise]"));
    if (!els.length) return;

    gsap.set(els, { autoAlpha: 0, y: 24 });

    let tw = null;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          tw = gsap.to(els, {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.1,
            overwrite: "auto"
          });
          io.disconnect();
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(root);

    return () => {
      io.disconnect();
      if (tw) tw.kill();
    };
  }, []);

  return (
    <section className="ab-onward" ref={rootRef}>
      <div className="lab ab-onward-kick" data-rise>Where to next</div>
      <div className="ab-onward-rows">
        <OnwardRow tag="Start here" word="Inquire" href="/contact" onNavigate={onNavigate} />
        <OnwardRow tag="The tool I built" word="Pricing" href="/pricing" onNavigate={onNavigate} />
      </div>
    </section>
  );
}
