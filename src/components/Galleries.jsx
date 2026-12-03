import { useMemo, useState } from "react";
import { CATEGORIES, thumb, full } from "../data/content.js";

const BATCH = 18;

export default function Galleries({ filter, setFilter, onOpenLightbox }) {
  const [shown, setShown] = useState(BATCH);

  const cat = CATEGORIES.find((c) => c.key === filter) || CATEGORIES[0];
  const items = useMemo(
    () => cat.gallery.map((id, i) => ({ id, src: thumb(id), full: full(id), index: i })),
    [cat]
  );

  const visible = items.slice(0, shown);
  const hasMore = shown < items.length;

  const openLb = (i) => onOpenLightbox(items, i);

  return (
    <section className="section" id="galleries" aria-label="Galleries">
      <div className="section-head">
        <span className="section-num">01 — Galleries</span>
        <h2 className="section-title">Collections</h2>
        <p className="section-sub">
          Every category in one grid. Filter below, open any frame large.
        </p>
      </div>

      <div className="g-filters" role="tablist" aria-label="Category filters">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            role="tab"
            aria-selected={c.key === filter}
            className={`g-filter ${c.key === filter ? "is-on" : ""}`}
            onClick={() => {
              setFilter(c.key);
              setShown(BATCH);
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="g-grid">
        {visible.map((it) => (
          <div
            key={it.id}
            className="g-cell"
            role="button"
            tabIndex={0}
            aria-label={`${cat.label} photo ${it.index + 1}`}
            onClick={() => openLb(it.index)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(it.index); }
            }}
          >
            <img
              src={it.src}
              alt={`${cat.label} — photo ${it.index + 1}`}
              loading="lazy"
              decoding="async"
            />
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="g-more">
          <button className="lab g-filter" onClick={() => setShown((s) => s + BATCH)}>
            Load more photos ({items.length - shown} remaining)
          </button>
        </div>
      )}
    </section>
  );
}
