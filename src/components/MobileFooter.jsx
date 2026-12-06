import { SITE } from "../data/content.js";

const INSTAGRAM_URL =
  "https://www.instagram.com/studio47__?lqvp=Z2t6b3o0dm5md251";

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
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
          <span className="sf-grp">Terms</span>
          <span className="sf-grp">Privacy</span>
        </span>
      </span>
    </footer>
  );
}
