import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const IMG_IDS = [
  "dsc08332", "dsc00729", "dsc-32", "dsc-38",
  "dsc00445", "dsc09294", "dsc00605", "dsc06753",
  "dsc06302", "dsc03654", "dsc06495", "dsc07186"
];

const IMG_BASE =
  "https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/wedmain";

const PLACEHOLDER = (() => {
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='800' viewBox='0 0 800 800'>" +
    "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0' stop-color='#e3ddcf'/><stop offset='1' stop-color='#cbc4b4'/>" +
    "</linearGradient></defs>" +
    "<rect width='800' height='800' fill='url(#g)'/>" +
    "<rect x='150' y='150' width='500' height='500' rx='28' fill='none' stroke='#ffffff' stroke-opacity='0.35' stroke-width='16'/>" +
    "<circle cx='400' cy='330' r='88' fill='none' stroke='#9a8f7c' stroke-width='16' opacity='0.7'/>" +
    "<path d='M306 520 L400 426 L494 520 Z' fill='none' stroke='#9a8f7c' stroke-width='16' opacity='0.7'/>" +
    "</svg>";
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
})();

const TILE_STYLE = {
  width: "100%",
  height: "100%",
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundColor: "#ddd8cc"
};

export default function BurstGallery({
  imgBase = IMG_BASE,
  imgIds = IMG_IDS,
  title = "Unscripted by design",
  desc = "Most of your day will happen without direction, so we photograph it that way. Close when it counts. Out of sight when the moment is yours. The portraits are the only part that's staged, and even those keep moving so they feel like something you lived rather than something you posed for."
} = {}) {
  const rootRef = useRef(null);
  const IMG_URL = (id) => `${imgBase}/${id}/w=1100,q=85,f=auto,fit=scale-down`;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const section = root.querySelector(".block-main");
    if (!section) return;
    if (root.__burstInit) return;
    root.__burstInit = true;

    const st = { lenis: null, tick: null, timers: [] };
    let built = false;

    if (!REDUCED) {
      const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1.4 });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      st.lenis = lenis;
      st.tick = tick;
      window.__lenis = lenis;
    }

    const ctx = gsap.context(() => {
      const wrapper = section.querySelector(".block-wrapper");
      const title = section.querySelector(".content__title");
      const desc = section.querySelector(".content__description");
      const more = section.querySelector(".content__more");
      const grid = section.querySelector(".gallery-grid");
      const items = [...section.querySelectorAll(".gg-col-item")];
      const imgs = items.map((it) => it.querySelector(".gg-col-img"));

      function build() {
        if (REDUCED) return;

        const fade = more ? [desc, more] : desc;
        gsap.set(fade, { opacity: 0, pointerEvents: "none" });

        const fullH = (el) =>
          el.offsetHeight + parseFloat(getComputedStyle(el).marginTop || "0");
        const textH = fullH(desc) + (more ? fullH(more) : 0);
        gsap.set(title, { y: textH / 2 });

        const cols = [[], [], []];
        items.forEach((el, i) => cols[i % 3].push(el));

        gsap.from(wrapper, {
          yPercent: -100,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true }
        });

        gsap.from(title, {
          opacity: 0,
          duration: 0.7,
          ease: "power1.out",
          scrollTrigger: { trigger: section, start: "top 57%", toggleActions: "play none none reset" }
        });

        function buildReveal() {
          const tl = gsap.timeline();
          const vh = window.innerHeight;
          const dist = vh - (vh - grid.offsetHeight) / 2;
          cols.forEach((col, ci) => {
            const fromAbove = ci % 2 === 0;
            tl.from(col, {
              y: dist * (fromAbove ? -1 : 1),
              stagger: { each: 0.06, from: fromAbove ? "end" : "start" },
              ease: "power1.inOut"
            }, 0);
          });
          return tl;
        }

        function buildBurst() {
          const mobile = window.matchMedia("(max-width: 860px)").matches;
          const scale = mobile ? 3 : 2.05;
          let yPct = mobile ? 90 : 40;
          if (
            !mobile &&
            window.matchMedia(
              "(min-width: 1025px) and (max-height: 940px) and (pointer: fine)"
            ).matches
          ) {
            const tileH = cols[1][0].offsetHeight;
            const rowGap = parseFloat(getComputedStyle(grid).rowGap) || 0;
            const f =
              ((title.offsetHeight + textH + 2 * 0.076 * window.innerHeight) /
                scale -
                rowGap) /
              (2 * tileH) *
              100;
            yPct = Math.max(40, f);
          }
          const tl = gsap.timeline({ defaults: { duration: 1, ease: "power3.inOut" } });
          tl.to(grid, { scale });
          tl.to(cols[0], { xPercent: -40 }, "<");
          tl.to(cols[2], { xPercent: 40 }, "<");
          tl.to(
            cols[1],
            {
              yPercent: (i) =>
                (i < Math.floor(cols[1].length / 2) ? -1 : 1) * yPct,
              duration: 0.5,
              ease: "power1.inOut"
            },
            "-=0.5"
          );
          return tl;
        }

        function revealText(show) {
          gsap.timeline({ defaults: { overwrite: "auto" } })
            .to(title, { y: show ? 0 : textH / 2, duration: 0.7, ease: "power2.inOut" })
            .to(fade, {
              opacity: show ? 1 : 0,
              duration: 0.4,
              ease: "power1." + (show ? "inOut" : "out"),
              pointerEvents: show ? "all" : "none"
            }, show ? "-=90%" : "<");
        }

        const master = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 25%",
            end: "bottom bottom",
            scrub: true
          }
        });
        master.add(buildReveal())
          .add(buildBurst(), "-=0.6")
          .add(() => revealText(master.scrollTrigger.direction === 1), "-=0.32");

        ScrollTrigger.refresh();
      }

      const urls = imgs.map((el) => {
        const m = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(
          el.style.backgroundImage || ""
        );
        return m ? m[1].trim() : "";
      });

      const jobs = urls.map((u, i) =>
        u
          ? new Promise((resolve) => {
              const img = new Image();
              let settled = false;
              let timer;
              const finish = (ok) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                if (!ok) imgs[i].style.backgroundImage = PLACEHOLDER;
                resolve();
              };
              timer = setTimeout(() => finish(false), 6000);
              st.timers.push(timer);
              img.onload = () => finish(true);
              img.onerror = () => finish(false);
              img.src = u;
            })
          : Promise.resolve()
      );

      Promise.all(jobs).then(() => {
        if (!root.isConnected || built) return;
        built = true;
        build();
      });
    }, root);

    const moreEl = root.querySelector(".content__more");
    const onClickMore = (e) => {
      e.preventDefault();
      const y =
        section.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      if (st.lenis) {
        st.lenis.scrollTo(y, {
          duration: 3.5,
          easing: (o) => 1 - Math.pow(1 - Math.pow(o, 1.6), 4)
        });
      } else {
        section.scrollIntoView({ behavior: "smooth", block: "end" });
      }
    };
    if (moreEl) moreEl.addEventListener("click", onClickMore);

    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      if (moreEl) moreEl.removeEventListener("click", onClickMore);
      st.timers.forEach((t) => clearTimeout(t));
      ctx.revert();
      if (st.lenis) {
        gsap.ticker.remove(st.tick);
        st.lenis.destroy();
      }
    };
  }, []);

  return (
    <div ref={rootRef} className="burst-root">
      <section className="block-main" style={{ height: "425vh", position: "relative" }}>
        <div
          className="block-wrapper"
          style={{
            position: "sticky",
            top: 0,
            padding: "0 1.7vw",
            overflow: "hidden",
            willChange: "transform"
          }}
        >
          <div
            className="content"
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              height: "100vh",
              textAlign: "center",
              zIndex: 1
            }}
          >
            <div
              className="content-title content__title lab"
              style={{ fontSize: "var(--lab)", color: "#9a8f7c" }}
            >
              {title}
            </div>
            <p
              className="content-desc content__description"
              style={{
                width: "min(46vw,720px)",
                marginTop: "1.7vw",
                fontFamily: "'Cormorant', serif",
                fontStyle: "italic",
                fontWeight: 300,
                fontSize: "clamp(20px,min(2.4vw,calc(3.1*var(--lap-vh))),29px)",
                lineHeight: 1.55,
                color: "#241a10",
                textWrap: "pretty"
              }}
            >
              {desc}
            </p>
            <div className="content__more" aria-hidden="true">
              <span className="cmore-line"></span>
              <span
                className="lab"
                style={{ fontSize: "var(--lab-nav)", color: "#9a8f7c" }}
              >
                Scroll
              </span>
            </div>
          </div>

          <div
            className="gallery-abs"
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate3d(-50%,-50%,0)",
              width: "51.1vw"
            }}
          >
            <div
              className="gallery-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: "2.78vw 2.22vw",
                willChange: "transform"
              }}
            >
              {imgIds.map((id) => (
                <div
                  key={id}
                  className="gg-col-item"
                  style={{ width: "100%", aspectRatio: "1 / 1", willChange: "transform" }}
                >
                  <div
                    className="gg-col-img"
                    style={{ ...TILE_STYLE, backgroundImage: `url('${IMG_URL(id)}')` }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
