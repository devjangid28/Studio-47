import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import FooterBar from "./components/FooterBar.jsx";
import Hero from "./components/Hero.jsx";
import MenuOverlay from "./components/MenuOverlay.jsx";
import Galleries from "./components/Galleries.jsx";
import Stories from "./components/Stories.jsx";
import About from "./components/About.jsx";
import Pricing from "./components/Pricing.jsx";
import Contact from "./components/Contact.jsx";
import Lightbox from "./components/Lightbox.jsx";
import Modal from "./components/Modal.jsx";
import { CATEGORIES } from "./data/content.js";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPreview, setMenuPreview] = useState(null);
  const [galleryFilter, setGalleryFilter] = useState(CATEGORIES[0].key);
  const [lightbox, setLightbox] = useState(null);
  const [modal, setModal] = useState(null);
  const [activeSection, setActiveSection] = useState("home");

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const openGallery = useCallback(
    (key) => {
      setGalleryFilter(key);
      setMenuOpen(false);
      setMenuPreview(null);
      setTimeout(() => scrollTo("galleries"), 60);
    },
    [scrollTo]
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

  /* Escape closes the top layer first: lightbox → grid → menu → modal */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (lightbox) setLightbox(null);
      else if (menuPreview) setMenuPreview(null);
      else if (menuOpen) setMenuOpen(false);
      else if (modal) setModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, menuPreview, menuOpen, modal]);

  /* Lock page scroll while any overlay is open */
  useEffect(() => {
    const locked = menuOpen || lightbox || modal;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, lightbox, modal]);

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
        onNavigate={scrollTo}
        activeSection={activeSection}
      />

      <main>
        <Hero
          menuOpen={menuOpen}
          onSelect={openGallery}
          onNavigate={scrollTo}
        />

        <Galleries
          filter={galleryFilter}
          setFilter={setGalleryFilter}
          onOpenLightbox={openLightbox}
        />

        <Stories onOpenLightbox={openLightbox} />

        <About />

        <Pricing onNavigate={scrollTo} />

        <Contact onNavigate={scrollTo} />
      </main>

      <MenuOverlay
        open={menuOpen}
        preview={menuPreview}
        onClose={() => setMenuOpen(false)}
        onSelect={openGallery}
        onPreview={(key) => setMenuPreview(key)}
        onClosePreview={() => setMenuPreview(null)}
        onOpenLightbox={openLightbox}
      />

      {lightbox && (
        <Lightbox
          items={lightbox.items}
          index={lightbox.index}
          onClose={closeLightbox}
          onNav={navLb}
        />
      )}

      <Modal kind={modal} onClose={() => setModal(null)} />

      <FooterBar onOpenModal={setModal} />

      <div className="grain" aria-hidden="true" />
    </div>
  );
}
