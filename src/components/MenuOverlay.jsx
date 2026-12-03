import { useEffect, useRef } from "react";
import { CATEGORIES, SITE, thumb, full } from "../data/content.js";

function GridIcon() {
  return (
    <svg
      className="mgrid-ico"
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
      style={{ flex: "none" }}
    >
      <rect x="0" y="0" width="2.5" height="2.5" />
      <rect x="4.75" y="0" width="2.5" height="2.5" />
      <rect x="9.5" y="0" width="2.5" height="2.5" />
      <rect x="0" y="4.75" width="2.5" height="2.5" />
      <rect x="4.75" y="4.75" width="2.5" height="2.5" />
      <rect x="9.5" y="4.75" width="2.5" height="2.5" />
      <rect x="0" y="9.5" width="2.5" height="2.5" />
      <rect x="4.75" y="9.5" width="2.5" height="2.5" />
      <rect x="9.5" y="9.5" width="2.5" height="2.5" />
    </svg>
  );
}

function rowItems(cat) {
  return cat.gallery.map((id, i) => ({ id, src: thumb(id), full: full(id), index: i }));
}

export default function MenuOverlay({
  open,
  preview,
  onClose,
  onSelect,
  onPreview,
  onClosePreview,
  onOpenLightbox
}) {
  const rootRef = useRef(null);
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    prevFocusRef.current = document.activeElement;
    const root = rootRef.current;
    if (!root) return;
    const first = root.querySelector("#menuClose");
    if (first) first.focus();
  }, [open]);

  useEffect(() => {
    if (open) return;
    const prev = prevFocusRef.current;
    if (prev && prev.focus) prev.focus();
  }, [open]);

  const trapTab = (e) => {
    if (e.key !== "Tab") return;
    const root = rootRef.current;
    if (!root) return;
    const focusables = root.querySelectorAll(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const openLb = (cat, i) => {
    onOpenLightbox(rowItems(cat), i);
  };

  const previewCat = CATEGORIES.find((c) => c.key === preview);

  return (
    <div
      className={`mo ${open ? "is-open" : ""}`}
      id="menu-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      ref={rootRef}
      onKeyDown={trapTab}
      hidden={!open}
    >
      <div className="mo-head">
        <div className="mo-head-left">
          <button id="menuClose" className="mo-close" onClick={onClose}>
            <span style={{ fontSize: 15, lineHeight: 1 }} aria-hidden="true">✕</span>
            <span className="lab">Close</span>
          </button>
          <button
            className="mo-home"
            aria-label="Home"
            onClick={() => {
              onClose();
              document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
              focusable="false">
              <path d="M4 12 12 5l8 7" />
              <path d="M6 10.5V20h12v-9.5" />
            </svg>
          </button>
        </div>
        <a href="#home" className="mo-logo" onClick={(e) => { e.preventDefault(); onClose(); }}>
          {SITE.name}
        </a>
        <a href="#contact" className="lab mo-inquire" onClick={(e) => { e.preventDefault(); onClose(); }}>
          Inquire
        </a>
      </div>

      <div className="mrows">
        {CATEGORIES.map((cat) => {
          const items = rowItems(cat);
          return (
            <div key={cat.key} className="mrow" data-mrow data-key={cat.key} data-label={cat.label}>
              <div className="oh">
                <span className="oh__inner m-item">
                  <span className="lab" style={{ color: "var(--red)" }}>{cat.num}</span>
                  {cat.label}
                </span>
              </div>

              <div className="mrow-imgs">
                {items.slice(0, 5).map((it) => (
                  <div
                    key={it.id}
                    className="mcell"
                    role="button"
                    tabIndex={0}
                    aria-label={`${cat.label} photo ${it.index + 1}`}
                    onClick={() => openLb(cat, it.index)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(cat, it.index); }
                    }}
                  >
                    <div
                      className="mcell-in"
                      style={{ backgroundImage: `url(${it.src})` }}
                    />
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 6 }}>
                <button className="mview lab" onClick={() => onPreview(cat.key)}>
                  <GridIcon />
                  View grid
                </button>
              </div>
            </div>
          );
        })}

        <div style={{ borderTop: "1px solid var(--line)" }} />

        <div className="mi-wrap">
          <div className="mi-links">
            <a className="m-sub m-sub--cta" href="#contact"
              onClick={(e) => { e.preventDefault(); onClose(); }}>
              <span className="m-sub-num">05</span>Inquire
            </a>
            <a className="m-sub" href="#pricing"
              onClick={(e) => { e.preventDefault(); onClose(); }}>
              <span className="m-sub-num">06</span>Pricing
            </a>
            <a className="m-sub" href="#about"
              onClick={(e) => { e.preventDefault(); onClose(); }}>
              <span className="m-sub-num">07</span>About
            </a>
            <a className="m-sub" href="#galleries"
              onClick={(e) => { e.preventDefault(); onSelect(CATEGORIES[0].key); }}>
              <span className="m-sub-num">08</span>Galleries
            </a>
            <span className="m-sub" style={{ color: "var(--muted)", cursor: "default" }}>
              <span className="m-sub-num">09</span>Krishna
            </span>
          </div>
        </div>
      </div>

      {/* grid preview overlay inside the menu */}
      <div className={`mprev ${previewCat ? "is-open" : ""}`} data-mprev>
        {previewCat && (
          <>
            <div className="mprev-head">
              <div>
                <div className="oh">
                  <span className="oh__inner mprev-title">{previewCat.label}</span>
                </div>
                <p className="mprev-note">The full collection in one grid. Any frame opens large.</p>
              </div>
              <button className="mprev-close" onClick={onClosePreview} aria-label="Close grid preview">
                ✕
              </button>
            </div>

            <div style={{ padding: "18px 24px 0" }}>
              <a
                className="lab mprev-link"
                href="#galleries"
                onClick={(e) => {
                  e.preventDefault();
                  onSelect(previewCat.key);
                }}
              >
                Open the gallery →
              </a>
            </div>

            <div className="mgrid">
              {rowItems(previewCat).map((it) => (
                <div
                  key={it.id}
                  className="mcell"
                  role="button"
                  tabIndex={0}
                  aria-label={`${previewCat.label} photo ${it.index + 1}`}
                  onClick={() => openLb(previewCat, it.index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(previewCat, it.index); }
                  }}
                >
                  <div className="mcell-in" style={{ backgroundImage: `url(${it.src})` }} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
