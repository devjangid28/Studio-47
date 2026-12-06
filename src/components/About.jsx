import { thumb } from "../data/content.js";

export default function About() {
  return (
    <section className="section" id="about" aria-label="About">
      <div className="section-head">
        <span className="section-num">03 — About</span>
        <h2 className="section-title">The photographer</h2>
      </div>

      <div className="about-grid">
        <div className="about-img">
          <img src={thumb("about-01")} alt="Studio 47 behind the camera" loading="lazy" decoding="async" />
        </div>
        <div className="about-body">
          <p>
            I am Studio 47 — a documentary-leaning photographer working between Kolkata and
            New Delhi. I shoot weddings, engagements, commercial work and editorial
            stories, always looking for the honest in-between moments rather than the
            posed ones.
          </p>
          <p>
            My approach is quiet and observational. I work with natural light, a
            restrained palette, and a lot of patience. The result is photography that
            feels like memory — warm, unvarnished, and full of life.
          </p>
          <p>
            Whether it is a two-hundred-guest wedding or a small product set, every
            commission gets the same care: preparation, attention, and delivery you
            will want to print and keep.
          </p>
        </div>
      </div>
    </section>
  );
}
