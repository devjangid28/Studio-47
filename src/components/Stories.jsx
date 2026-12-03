import { STORIES, thumb, full } from "../data/content.js";

export default function Stories({ onOpenLightbox }) {
  const items = STORIES.map((s, i) => ({
    id: s.id,
    src: thumb(s.id),
    full: full(s.id),
    index: i
  }));

  return (
    <section className="section" id="stories" aria-label="Stories">
      <div className="section-head">
        <span className="section-num">02 — Stories</span>
        <h2 className="section-title">Visual stories</h2>
        <p className="section-sub">Fully documented days, told frame by frame.</p>
      </div>

      <div className="st-grid">
        {STORIES.map((story, i) => (
          <article
            key={story.id}
            className="st-card"
            onClick={() => onOpenLightbox(items, i)}
          >
            <div className="st-card-img">
              <img src={thumb(story.id)} alt={story.title} loading="lazy" decoding="async" />
            </div>
            <h3 className="st-card-title">{story.title}</h3>
            <div className="st-card-meta">{story.location} · {story.date}</div>
            <p className="st-card-blurb">{story.blurb}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
