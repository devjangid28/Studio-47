import { SITE, NAV_LINKS } from "../data/content.js";

export default function Header({ onOpenMenu, onNavigate, activeSection }) {
  return (
    <header className="site-nav">
      <div className="h-left">
        <button
          className="menu-btn"
          id="menuOpen"
          onClick={onOpenMenu}
          aria-haspopup="dialog"
          aria-expanded="false"
          aria-controls="menu-overlay"
        >
          <span className="bars" aria-hidden="true">
            <span />
            <span />
          </span>
          <span className="lab h-link">Menu</span>
        </button>
      </div>

      <a href="#home" className="logo" onClick={(e) => { e.preventDefault(); onNavigate("home"); }}>
        {SITE.name}
      </a>

      <div className="h-right h-actions">
        {NAV_LINKS.slice(0, 2).map((l) => (
          <a
            key={l.section}
            href={`#${l.section}`}
            className={`lab h-link h-${l.section}`}
            style={{ color: activeSection === l.section ? "var(--red-hover)" : undefined }}
            onClick={(e) => { e.preventDefault(); onNavigate(l.section); }}
          >
            {l.label}
          </a>
        ))}
        <a
          href="https://app.krishnaphotography.in/login"
          rel="nofollow"
          className="lab h-link h-login h-login--desk"
        >
          Sign in
        </a>
        <a
          href="#contact"
          className="lab nav-cta cta-wired"
          onClick={(e) => { e.preventDefault(); onNavigate("contact"); }}
        >
          <span className="cta-fill" aria-hidden="true" />
          <span className="cta-roll">
            <span className="cta-roll-a">Inquire</span>
            <span className="cta-roll-b" aria-hidden="true">Inquire</span>
          </span>
        </a>
        <a
          href="https://app.krishnaphotography.in/login"
          rel="nofollow"
          className="lab h-login h-login--phone"
        >
          Sign in
        </a>
      </div>
    </header>
  );
}
