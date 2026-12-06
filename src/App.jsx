import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import MenuOverlay from "./components/MenuOverlay.jsx";
import Lightbox from "./components/Lightbox.jsx";
import MobileDock from "./components/MobileDock.jsx";
import MobileFooter from "./components/MobileFooter.jsx";
import "./mobile.css";
import WeddingsPage from "./components/WeddingsPage.jsx";
import EngagementsPage from "./components/EngagementsPage.jsx";
import CommercialPage from "./components/CommercialPage.jsx";
import EditorialsPage from "./components/EditorialsPage.jsx";
import AboutPage from "./components/AboutPage.jsx";
import ContactPage from "./components/ContactPage.jsx";
import PricingPage from "./components/PricingPage.jsx";

const PAGE_HASHES = {
  "#weddings": "weddings",
  "#engagements": "engagements",
  "#commercial": "commercial",
  "#editorials": "editorials",
  "#about": "about"
};

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function hashView() {
  return typeof window !== "undefined" && PAGE_HASHES[window.location.hash]
    ? PAGE_HASHES[window.location.hash]
    : "home";
}

function pathView() {
  if (typeof window === "undefined") return null;
  const p = window.location.pathname.replace(/\/+$/, "");
  if (p === "/contact" || p === "/inquire" || p === "/inquire.html") return "contact";
  if (p === "/pricing") return "pricing";
  return null;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPreview, setMenuPreview] = useState(null);
  const [view, setView] = useState(() => pathView() || hashView());
  const [lightbox, setLightbox] = useState(null);
  const [activeSection, setActiveSection] = useState("home");
  const [overlay, setOverlay] = useState(false);
  const [contactNonce, setContactNonce] = useState(0);

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const clearHash = useCallback(() => {
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  /* Redirect legacy /inquire and /inquire.html to /contact */
  useEffect(() => {
    const p = window.location.pathname.replace(/\/+$/, "");
    if (p === "/inquire" || p === "/inquire.html") {
      window.history.replaceState(null, "", "/contact");
      setView("contact");
    }
  }, []);

  useEffect(() => {
    const onHash = () => setView(pathView() || hashView());
    const onPop = () => setView(pathView() || hashView());
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  /* Fade overlay to /contact */
  const goContact = useCallback(() => {
    setMenuOpen(false);
    setMenuPreview(null);
    if (view === "contact") {
      window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" });
      setContactNonce((n) => n + 1);
      return;
    }
    setOverlay(true);
    window.setTimeout(() => {
      window.history.pushState(null, "", "/contact");
      setView("contact");
      window.scrollTo(0, 0);
      window.setTimeout(() => setOverlay(false), 150);
    }, 360);
  }, [view]);

  /* Fade overlay to /pricing */
  const goPricing = useCallback(() => {
    setMenuOpen(false);
    setMenuPreview(null);
    if (view === "pricing") {
      window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" });
      return;
    }
    setOverlay(true);
    window.setTimeout(() => {
      window.history.pushState(null, "", "/pricing");
      setView("pricing");
      window.scrollTo(0, 0);
      window.setTimeout(() => setOverlay(false), 150);
    }, 360);
  }, [view]);

  const openGallery = useCallback(
    (key) => {
      setMenuOpen(false);
      setMenuPreview(null);

      if (view === "contact" || view === "pricing") {
        window.history.replaceState(null, "", window.location.pathname.replace(/\/contact\/?$/, "").replace(/\/pricing\/?$/, "") || "/");
      }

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
      if (id === "contact") {
        goContact();
        return;
      }
      if (id === "pricing") {
        goPricing();
        return;
      }
      if (view === "contact" || view === "pricing") {
        window.history.replaceState(null, "", window.location.pathname.replace(/\/contact\/?$/, "").replace(/\/pricing\/?$/, "") || "/");
      }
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
    [view, goContact, goPricing, scrollTo, clearHash]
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
        contactActive={view === "contact"}
        pricingActive={view === "pricing"}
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
          <EditorialsPage onNavigate={navigateHome} />
        ) : view === "contact" ? (
          <ContactPage key={contactNonce} />
        ) : view === "pricing" ? (
          <PricingPage />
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
        onInquire={goContact}
      />

      {lightbox && (
        <Lightbox
          items={lightbox.items}
          index={lightbox.index}
          onClose={closeLightbox}
          onNav={navLb}
        />
      )}

      <MobileDock
        view={view}
        menuOpen={menuOpen}
        onHome={() => navigateHome()}
        onGallery={openGallery}
        onPricing={goPricing}
        onAbout={() => navigateHome("about")}
        onInquire={goContact}
        onStories={() => navigateHome("stories")}
      />
      <MobileFooter view={view} />

      <div className={`transition-overlay${overlay ? " is-on" : ""}`} aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </div>
  );
}
