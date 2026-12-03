import { useEffect, useRef } from "react";

export default function Lightbox({ items, index, onClose, onNav }) {
  const closeRef = useRef(null);
  const item = items[index];

  useEffect(() => {
    closeRef.current?.focus();
  }, [index]);

  return (
    <div className="lb is-open" role="dialog" aria-modal="true" aria-label="Photo lightbox">
      <button className="lb-close" ref={closeRef} onClick={onClose} aria-label="Close lightbox">
        ✕
      </button>
      <button className="lb-nav lb-prev" onClick={() => onNav(-1)} aria-label="Previous photo">
        ←
      </button>
      <img src={item.full} alt={`Photo ${index + 1} of ${items.length}`} />
      <button className="lb-nav lb-next" onClick={() => onNav(1)} aria-label="Next photo">
        →
      </button>
      <span className="lb-count">
        {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
      </span>
    </div>
  );
}
