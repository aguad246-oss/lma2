import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Variants } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpLeft,
  Globe2,
  Maximize2,
  Menu,
  X,
} from "lucide-react";
import { copy, projects } from "./content";
import type { Language, SectionId } from "./content";
import ProjectPreview from "./components/ProjectPreview";

const sectionIds: SectionId[] = ["home", "projects", "about"];
const reveal: Variants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
  },
};
const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.08 } },
};

function initialLanguage(): Language {
  try {
    return localStorage.getItem("aghiad-language") === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

function Wordmark({
  label,
  onNavigate,
  footer = false,
}: {
  label: string;
  onNavigate?: () => void;
  footer?: boolean;
}) {
  return (
    <a
      href="#home"
      className={`wordmark${footer ? " footer-wordmark" : ""}`}
      dir="ltr"
      aria-label={label}
      onClick={onNavigate}
    >
      Aghiad<span>.</span>
    </a>
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const t = copy[language];
  const direction = language === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
    document.title = t.pageTitle;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t.pageDescription);
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", t.pageTitle);
    document
      .querySelector('meta[property="og:locale"]')
      ?.setAttribute("content", language === "ar" ? "ar_AR" : "en_US");
    try {
      localStorage.setItem("aghiad-language", language);
    } catch {
      /* Navigation still works when browser storage is unavailable. */
    }
  }, [language, direction, t]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      setScrolled(window.scrollY > 20);
      let current: SectionId = "home";
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (
          element &&
          element.getBoundingClientRect().top <= window.innerHeight * 0.4
        )
          current = id;
      }
      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 4
      )
        current = "about";
      setActiveSection(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [language]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 800) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const navigate = (id: SectionId) => {
    setActiveSection(id);
    setMenuOpen(false);
  };
  const toggleLanguage = () => {
    setLanguage((current) => (current === "ar" ? "en" : "ar"));
    setMenuOpen(false);
  };

  return (
    <div className="portfolio" dir={direction}>
      <a className="skip-link" href="#main-content">
        {t.skip}
      </a>
      <header
        className={`site-header${scrolled ? " is-scrolled" : ""}${menuOpen ? " menu-is-open" : ""}`}
      >
        <div className="shell header-inner">
          <Wordmark label={t.brandLabel} onNavigate={() => navigate("home")} />
          <nav className="desktop-nav" aria-label={t.navigationLabel}>
            {sectionIds.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? "location" : undefined}
                onClick={() => navigate(id)}
              >
                {t.nav[id]}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <a
              className="header-work-link"
              href="#projects"
              onClick={() => navigate("projects")}
            >
              {t.headerLink}
              <ArrowUpLeft
                size={17}
                strokeWidth={1.4}
                className="directional-icon"
                aria-hidden="true"
              />
            </a>
            <span className="header-separator" aria-hidden="true" />
            <button
              className="language-toggle"
              type="button"
              onClick={toggleLanguage}
              aria-label={t.language}
            >
              <Globe2 size={16} strokeWidth={1.4} aria-hidden="true" />
              <span lang={language === "ar" ? "en" : "ar"}>
                {language === "ar" ? "EN" : "العربية"}
              </span>
            </button>
            <button
              ref={menuButton}
              className="menu-toggle"
              type="button"
              aria-label={menuOpen ? t.closeMenu : t.openMenu}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? "mobile-navigation" : undefined}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X size={23} strokeWidth={1.4} />
              ) : (
                <Menu size={23} strokeWidth={1.4} />
              )}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="mobile-navigation"
              className="mobile-nav"
              aria-label={t.mobileNavigation}
              initial={reduceMotion ? false : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
            >
              {sectionIds.map((id, index) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={activeSection === id ? "location" : undefined}
                  onClick={() => navigate(id)}
                >
                  <span>{t.nav[id]}</span>
                  <span className="nav-index" aria-hidden="true">
                    0{index + 1}
                  </span>
                </a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      {menuOpen && (
        <button
          type="button"
          tabIndex={-1}
          className="menu-backdrop"
          aria-label={t.closeMenu}
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main id="main-content" tabIndex={-1}>
        <section id="home" className="hero" aria-labelledby="hero-heading">
          <motion.img
            className="hero-image"
            src="./images/aghiad-studio.jpg"
            width={1280}
            height={720}
            alt=""
            fetchPriority="high"
            initial={reduceMotion ? false : { scale: 1.045 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2, ease: "easeOut" }}
          />
          <div className="hero-wash" aria-hidden="true" />
          <div className="shell hero-inner">
            <motion.div
              className="hero-copy"
              dir={direction}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              variants={stagger}
            >
              <motion.p className="eyebrow hero-eyebrow" variants={reveal}>
                <span aria-hidden="true" />
                {t.heroEyebrow}
              </motion.p>
              <motion.h1
                id="hero-heading"
                className="hero-name"
                dir="ltr"
                variants={reveal}
              >
                Aghiad<span>.</span>
              </motion.h1>
              <motion.p className="hero-headline" variants={reveal}>
                {t.heroLine} <br />
                <span>{t.heroAccent}</span>
              </motion.p>
              <motion.p className="hero-description" variants={reveal}>
                {t.heroDescription}
              </motion.p>
              <motion.div className="hero-actions" variants={reveal}>
                <a className="button button-clay" href="#projects">
                  {t.discover}
                  <ArrowLeft
                    className="directional-icon"
                    size={19}
                    strokeWidth={1.4}
                    aria-hidden="true"
                  />
                </a>
                <a className="quiet-link" href="#about">
                  {t.aboutLink}
                  <ArrowUpLeft
                    className="directional-icon"
                    size={17}
                    strokeWidth={1.4}
                    aria-hidden="true"
                  />
                </a>
              </motion.div>
            </motion.div>
          </div>
          <a className="hero-scroll" href="#projects">
            <span>{t.scroll}</span>
            <ArrowDown size={15} strokeWidth={1.4} aria-hidden="true" />
          </a>
        </section>

        <section
          id="projects"
          className="projects-section"
          aria-labelledby="projects-heading"
        >
          <div className="shell">
            <motion.div
              className="section-heading"
              variants={stagger}
              initial={reduceMotion ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
            >
              <motion.div variants={reveal}>
                <p className="eyebrow section-eyebrow">
                  <span aria-hidden="true" />
                  {t.projectsLabel}
                </p>
                <h2 id="projects-heading">{t.projectsTitle}</h2>
              </motion.div>
              <motion.p className="section-intro" variants={reveal}>
                {t.projectsIntro}
              </motion.p>
            </motion.div>

            <motion.div
              className="projects-grid"
              variants={stagger}
              initial={reduceMotion ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
            >
              {projects.map((project, index) => (
                <motion.article
                  key={project.id}
                  className="project-card"
                  variants={reveal}
                >
                  <button
                    className={`project-preview preview-${project.tone}`}
                    type="button"
                    onClick={() => setPreviewIndex(index)}
                    aria-label={`${t.preview}: ${project.name}`}
                    aria-haspopup="dialog"
                  >
                    <img
                      src={project.image}
                      alt={`${t.previewAlt} ${project.name}`}
                      width={1440}
                      height={1000}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="preview-zoom" aria-hidden="true">
                      <Maximize2 size={18} strokeWidth={1.4} />
                    </span>
                  </button>
                  <div className="project-info">
                    <p className="project-meta">
                      <span>{project.category[language]}</span>
                      <span className="project-index" dir="ltr">
                        {project.id}
                      </span>
                    </p>
                    <h3 className="project-title">
                      <bdi lang={project.nameLanguage}>{project.name}</bdi>
                    </h3>
                    <p className="project-description">
                      {project.description[language]}
                    </p>
                    <a
                      className="project-link"
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t.projectVisit}: ${project.name}. ${t.newTab}`}
                    >
                      <span>{t.projectVisit}</span>
                      <ArrowUpLeft
                        className="directional-icon"
                        size={21}
                        strokeWidth={1.25}
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </motion.article>
              ))}
            </motion.div>
            <p className="projects-hint">
              <Maximize2 size={12} strokeWidth={1.3} aria-hidden="true" />
              {t.projectsHint}
            </p>
          </div>
        </section>

        <section
          id="about"
          className="about-section"
          aria-labelledby="about-heading"
        >
          <motion.div
            className="shell about-inner"
            variants={stagger}
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            <motion.div className="about-heading" variants={reveal}>
              <p className="eyebrow">
                <span aria-hidden="true" />
                {t.aboutLabel}
              </p>
              <h2 id="about-heading">
                {t.aboutLine}
                <br />
                <span>{t.aboutAccent}</span>
              </h2>
            </motion.div>
            <motion.div className="about-copy" variants={reveal}>
              <p className="about-lead">{t.aboutText}</p>
              <p className="about-detail">{t.aboutDetail}</p>
              <a className="about-link" href="#projects">
                {t.aboutCta}
                <ArrowUpLeft
                  size={18}
                  strokeWidth={1.3}
                  className="directional-icon"
                  aria-hidden="true"
                />
              </a>
            </motion.div>
          </motion.div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell">
          <div className="footer-top">
            <div className="footer-brand">
              <Wordmark label={t.brandLabel} footer />
              <span>{t.footerCaption}</span>
            </div>
            <p className="footer-line">{t.footerLine}</p>
            <a className="back-to-top" href="#home">
              <span>{t.top}</span>
              <span className="top-arrow">
                <ArrowUp size={20} strokeWidth={1.3} aria-hidden="true" />
              </span>
            </a>
          </div>
          <div className="footer-bottom">
            <p>
              <span dir="ltr">&copy; {new Date().getFullYear()}</span>{" "}
              {t.footerRights}
            </p>
            <span dir="ltr" className="footer-signature">
              AGHIAD / PORTFOLIO
            </span>
          </div>
        </div>
      </footer>

      <ProjectPreview
        language={language}
        selectedIndex={previewIndex}
        onSelect={setPreviewIndex}
        onClose={() => setPreviewIndex(null)}
      />
    </div>
  );
}
