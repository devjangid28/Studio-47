import { SITE, FOOTER_LINKS } from "../data/content.js";

export default function MobileFooter({ view }) {
  const fixed = view === "home";
  return (
    <footer className={`sf sf--mobile${fixed ? " sf--mobile--fixed" : " sf--mobile--static"}`}>
      <span className="lab sf-line sf-loc">
        <span className="sf-grp">{SITE.location}</span>
        <span className="sf-join"> · </span>
        <span className="sf-grp">{SITE.sub}</span>
      </span>
      <span className="lab sf-line sf-links">
        <span className="sf-grp">
          {FOOTER_LINKS.map((link) =>
            link.href.startsWith("#") ? (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => e.preventDefault()}
              >
                {link.label}
              </a>
            ) : (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.label}
              </a>
            )
          )}
        </span>
      </span>
    </footer>
  );
}
