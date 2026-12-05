import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import MenuOverlay from "./components/MenuOverlay.jsx";
import Lightbox from "./components/Lightbox.jsx";
import WeddingsPage from "./components/WeddingsPage.jsx";
import EngagementsPage from "./components/EngagementsPage.jsx";
import CommercialPage from "./components/CommercialPage.jsx";
import EditorialsPage from "./components/EditorialsPage.jsx";
import AboutPage from "./components/AboutPage.jsx";

const PAGE_HASHES = {
  "#weddings": "weddings",
  "#engagements": "engagements",
  "#commercial": "commercial",
  "#editorials": "editorials",
  "#about": "about"
};

function hashView() {
  return typeof window !== "undefined" && PAGE_HASHES[window.location.hash]
    ? PAGE_HASHES[window.location.hash]
    : "home";
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPreview, setMenuPreview] = useState(null);
  const [view, setView] = useState(hashView);
  const [lightbox, setLightbox] = useState(null);
  const [activeSection, setActiveSection] = useState("home");

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const clearHash = useCallback(() => {
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    const onHash = () => setView(hashView());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const openGallery = useCallback(
    (key) => {
      setMenuOpen(false);
      setMenuPreview(null);

      if (
        key === "weddings" ||
        key === "engagements" ||
        key === "commercial" ||
        key === "editorials"
      ) {
        if (window.location.hash !== `#${key}`) {
          window.location.hash = key;
        } else {
          setView(key);
        }
        return;
      }

      if (view !== "home") {
        clearHash();
        setView("home");
        setTimeout(() => scrollTo("galleries"), 60);
      } else {
        setTimeout(() => scrollTo("galleries"), 60);
      }
    },
    [view, scrollTo, clearHash]
  );

  const navigateHome = useCallback(
    (id) => {
      setMenuOpen(false);
      setMenuPreview(null);
      if (id === "about") {
        clearHash();
        setView("about");
        return;
      }
      if (view !== "home") {
        clearHash();
        setView("home");
      }
      if (id) setTimeout(() => scrollTo(id), 60);
    },
    [view, scrollTo, clearHash]
  );

  const openLightbox = useCallback((items, index) => {
    setLightbox({ items, index });
  }, []);

  const closeLightbox = useCallback(() => setLightbox(null), []);

  const navLb = useCallback(
    (dir) => {
      setLightbox((lb) => {
        if (!lb) return lb;
        const n = lb.items.length;
        return { ...lb, index: (lb.index + dir + n) % n };
      });
    },
    []
  );

  /* Escape closes the top layer first: lightbox → grid → menu */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (lightbox) setLightbox(null);
      else if (menuPreview) setMenuPreview(null);
      else if (menuOpen) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, menuPreview, menuOpen]);

  /* Lock page scroll while any overlay is open */
  useEffect(() => {
    const locked = menuOpen || lightbox;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, lightbox]);

  /* Highlight current section while scrolling */
  useEffect(() => {
    const ids = ["home", "galleries", "stories", "about", "pricing", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-38% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="page-shell">
      <Header
        onOpenMenu={() => setMenuOpen(true)}
        onNavigate={navigateHome}
        activeSection={activeSection}
      />

      <main>
        {view === "weddings" ? (
          <WeddingsPage
            onNavigate={navigateHome}
            onOpenLightbox={openLightbox}
          />
        ) : view === "engagements" ? (
          <EngagementsPage
            onNavigate={navigateHome}
            onOpenLightbox={openLightbox}
          />
        ) : view === "commercial" ? (
          <CommercialPage
            onNavigate={navigateHome}
            onOpenLightbox={openLightbox}
          />
        ) : view === "editorials" ? (
          <EditorialsPage />
        ) : view === "about" ? (
          <AboutPage
            onNavigate={navigateHome}
            onOpenLightbox={openLightbox}
          />
        ) : (
          <Hero
            menuOpen={menuOpen}
            onSelect={openGallery}
            onNavigate={scrollTo}
          />
        )}
      </main>

      <MenuOverlay
        open={menuOpen}
        preview={menuPreview}
        onClose={() => setMenuOpen(false)}
        onSelect={openGallery}
        onPreview={(key) => setMenuPreview(key)}
        onClosePreview={() => setMenuPreview(null)}
        onOpenLightbox={openLightbox}
        onNavigate={navigateHome}
      />

      {lightbox && (
        <Lightbox
          items={lightbox.items}
          index={lightbox.index}
          onClose={closeLightbox}
          onNav={navLb}
        />
      )}

      <div className="grain" aria-hidden="true" />
    </div>
  );
}
