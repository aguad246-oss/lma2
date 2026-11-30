# الأكواد الكاملة لملف أعمال أغيد Aghiad

كل مربع أدناه يحتوي ملفا واحدا كاملا. انسخ محتوى المربع فقط إلى المسار المحدد فوقه، مع الحفاظ على امتداد الملف. عند التعديل، استبدل النسخة القديمة كاملة.

هذه نسخة React وTypeScript، وليست Java أو ملفات HTML تعمل وحدها دون بناء. لا تخلط TSX بملفات JavaScript. اتبع README-AR.md للتشغيل والنشر.

يجب نسخ public/images وsrc/assets/fonts وpublic/licenses من الحزمة أيضا. الصور والخطوط ملفات ثنائية لا تنسخ من مربعات نصية. ملف package-lock.json مرفق كاملا في الحزمة، أو يولد تلقائيا عند تنفيذ npm install.

## الملف 1: `index.html`

اللغة: **HTML**

امتداد الملف: **.html**

المكان: المجلد الرئيسي للموقع. ملف HTML الذي يشغل واجهة React.

```html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#f9f6f0" />
    <meta
      name="description"
      content="ملف أعمال أغيد Aghiad. إنشاء وتنفيذ المشاريع بمساعدة أدوات الذكاء الاصطناعي. استكشف مشاريعي الثلاثة ومواقعها الفعلية."
    />
    <meta property="og:title" content="Aghiad | أغيد - ملف الأعمال" />
    <meta
      property="og:description"
      content="من الفكرة إلى واقع رقمي. مشاريعي التي أنشأتها بمساعدة أدوات الذكاء الاصطناعي."
    />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="ar_AR" />
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
    <link rel="preload" as="image" href="./images/aghiad-studio.jpg" />
    <title>Aghiad | أغيد - ملف الأعمال</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

## الملف 2: `src/App.tsx`

اللغة: **TypeScript مع JSX (TSX)**

امتداد الملف: **.tsx**

المكان: داخل مجلد src. استبدل محتوى App.tsx كاملا بهذا الكود.

```tsx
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
```

## الملف 3: `src/content.ts`

اللغة: **TypeScript**

امتداد الملف: **.ts**

المكان: داخل مجلد src. البيانات الحقيقية للمشاريع والنصوص العربية والإنجليزية، دون تغيير روابط المشاريع.

```typescript
export type Language = "ar" | "en";
export type SectionId = "home" | "projects" | "about";

// Verified against the live pages. Keep these three URLs unchanged.
export const projects = [
  {
    id: "01",
    name: "Luxury Massage & Spa",
    nameLanguage: "en",
    url: "https://aguad246-oss.github.io/msag2/",
    image: "./images/msag2-preview.webp",
    tone: "sand",
    category: { ar: "مساج وسبا", en: "Massage & spa" },
    description: {
      ar: "موقع لمركز مساج وسبا، يعرض جلسات الاسترخاء والباقات، مع إمكانية طلب حجز موعد عبر واتساب.",
      en: "A massage and spa website presenting relaxation treatments and packages, with appointment requests via WhatsApp.",
    },
  },
  {
    id: "02",
    name: "كوكب الخدمات",
    nameLanguage: "ar",
    url: "https://aguad246-oss.github.io/kokb-alkadmat/",
    image: "./images/kokb-alkadmat-preview.webp",
    tone: "stone",
    category: { ar: "خدمات إلكترونية", en: "Electronic services" },
    description: {
      ar: "موقع للخدمات الإلكترونية الحكومية والتجارية، يعرّف بالخدمات المتاحة وخطوات طلبها ووسائل التواصل.",
      en: "A government and business e-services website presenting available services, the request process, and contact options.",
    },
  },
  {
    id: "03",
    name: "Massage & Relax",
    nameLanguage: "en",
    url: "https://aguad246-oss.github.io/msaag/",
    image: "./images/msaag-preview.webp",
    tone: "clay",
    category: { ar: "مساج واسترخاء", en: "Massage & relaxation" },
    description: {
      ar: "موقع لمركز مساج واسترخاء، يعرض أنواع الجلسات ومعلومات المركز، ويتيح طلب حجز موعد.",
      en: "A massage and relaxation website featuring treatment types, information about the center, and appointment requests.",
    },
  },
] as const;

export const copy = {
  ar: {
    pageTitle: "Aghiad | أغيد - ملف الأعمال",
    pageDescription:
      "ملف أعمال أغيد Aghiad. إنشاء وتنفيذ المشاريع بمساعدة أدوات الذكاء الاصطناعي. استكشف مشاريعي الثلاثة ومواقعها الفعلية.",
    nav: { home: "الرئيسية", projects: "الأعمال", about: "عن أغيد" },
    skip: "انتقل إلى المحتوى",
    brandLabel: "أغيد، العودة إلى الرئيسية",
    navigationLabel: "التنقل الرئيسي",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    mobileNavigation: "قائمة التنقل للجوال",
    language: "التبديل إلى اللغة الإنجليزية",
    headerLink: "تصفّح الأعمال",
    heroEyebrow: "أغيد | مساحة للأفكار والتنفيذ",
    heroLine: "أفكار تتحوّل إلى",
    heroAccent: "تجارب رقمية.",
    heroDescription:
      "أستخدم أدوات الذكاء الاصطناعي لإنشاء وتنفيذ المشاريع. هنا، أشاركك ما أنجزته.",
    discover: "استكشف أعمالي",
    aboutLink: "تعرّف عليّ",
    scroll: "مرّر للاستكشاف",
    projectsLabel: "مجموعة الأعمال",
    projectsTitle: "ثلاثة مشاريع. تجارب مختلفة.",
    projectsIntro:
      "من الفكرة إلى الموقع. هذه مشاريعي التي أنشأتها بمساعدة الذكاء الاصطناعي.",
    projectsHint: "اضغط على الصورة لمعاينة المشروع بحجم أكبر.",
    projectVisit: "مشاهدة المشروع",
    preview: "تكبير المعاينة",
    previewAlt: "لقطة فعلية للصفحة الرئيسية لموقع",
    newTab: "يفتح في علامة تبويب جديدة",
    aboutLabel: "عن أغيد",
    aboutLine: "الفكرة هي البداية.",
    aboutAccent: "والتنفيذ يصنع التجربة.",
    aboutText:
      "أنا أغيد، أعمل على إنشاء وتنفيذ المشاريع باستخدام أدوات الذكاء الاصطناعي.",
    aboutDetail:
      "أعرض هنا مشاريعي الثلاثة كما هي، لتتعرف عليها وتستكشف كل تجربة بنفسك من خلال موقعها المباشر.",
    aboutCta: "شاهد مجموعة الأعمال",
    footerLine: "من الفكرة، إلى ما تراه.",
    footerCaption: "ملف أعمال شخصي",
    footerRights: "أغيد. جميع الحقوق محفوظة.",
    top: "العودة للأعلى",
    dialogLabel: "معاينة المشروع",
    closePreview: "إغلاق المعاينة",
    previousProject: "المشروع السابق",
    nextProject: "المشروع التالي",
    openWebsite: "زيارة الموقع",
  },
  en: {
    pageTitle: "Aghiad | Personal Portfolio",
    pageDescription:
      "Aghiad's personal portfolio. Projects created and implemented with the help of AI tools. Explore my three projects and their live websites.",
    nav: { home: "Home", projects: "Work", about: "About" },
    skip: "Skip to content",
    brandLabel: "Aghiad, back to home",
    navigationLabel: "Main navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    mobileNavigation: "Mobile navigation",
    language: "Switch to Arabic",
    headerLink: "Explore the work",
    heroEyebrow: "AGHIAD | IDEAS INTO REALITY",
    heroLine: "Ideas become",
    heroAccent: "digital experiences.",
    heroDescription:
      "I use AI tools to create and implement projects. This is a space to share what I've made.",
    discover: "Explore my work",
    aboutLink: "A little about me",
    scroll: "Scroll to explore",
    projectsLabel: "THE COLLECTION",
    projectsTitle: "Three projects. Different experiences.",
    projectsIntro:
      "From an idea to a live website. Explore the projects I've created with the help of AI.",
    projectsHint: "Select an image to take a closer look at the project.",
    projectVisit: "View project",
    preview: "Enlarge preview",
    previewAlt: "An actual homepage screenshot of",
    newTab: "Opens in a new tab",
    aboutLabel: "ABOUT AGHIAD",
    aboutLine: "It starts with an idea.",
    aboutAccent: "Then comes the experience.",
    aboutText:
      "I'm Aghiad. I create and implement projects using artificial intelligence tools.",
    aboutDetail:
      "Here are my three projects, just as they are. Take a closer look and explore each experience on its live website.",
    aboutCta: "Explore the collection",
    footerLine: "From an idea to something real.",
    footerCaption: "A personal portfolio",
    footerRights: "Aghiad. All rights reserved.",
    top: "Back to top",
    dialogLabel: "PROJECT PREVIEW",
    closePreview: "Close preview",
    previousProject: "Previous project",
    nextProject: "Next project",
    openWebsite: "Visit website",
  },
} as const;
```

## الملف 4: `src/components/ProjectPreview.tsx`

اللغة: **TypeScript مع JSX (TSX)**

امتداد الملف: **.tsx**

المكان: داخل مجلد components الموجود داخل src. نافذة تكبير الصور والتنقل بين المشاريع الثلاثة.

```tsx
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpLeft, ChevronLeft, ChevronRight, X } from "lucide-react";
import { copy, projects } from "../content";
import type { Language } from "../content";

type Props = {
  language: Language;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  onClose: () => void;
};

export default function ProjectPreview({
  language,
  selectedIndex,
  onSelect,
  onClose,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const isOpen = selectedIndex !== null;
  const project = projects[selectedIndex ?? 0];
  const t = copy[language];
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = dialog.current;
    if (!element || !isOpen) return;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (element.open) element.close();
    };
  }, [isOpen]);

  const move = (step: number) =>
    onSelect(((selectedIndex ?? 0) + step + projects.length) % projects.length);

  return (
    <dialog
      ref={dialog}
      className="preview-dialog"
      aria-labelledby="preview-title"
      aria-describedby="preview-description"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          const forward =
            language === "ar"
              ? event.key === "ArrowLeft"
              : event.key === "ArrowRight";
          move(forward ? 1 : -1);
        }
      }}
    >
      <div className="preview-header">
        <div>
          <p className="preview-label">{t.dialogLabel}</p>
          <h2 id="preview-title">
            <bdi lang={project.nameLanguage}>{project.name}</bdi>
          </h2>
        </div>
        <button
          type="button"
          className="preview-close"
          onClick={onClose}
          aria-label={t.closePreview}
          autoFocus
        >
          <X size={23} strokeWidth={1.4} />
        </button>
      </div>
      <div className="preview-image-area">
        <AnimatePresence mode="wait" initial={false}>
          {isOpen && (
            <motion.img
              key={project.id}
              src={project.image}
              alt={`${t.previewAlt} ${project.name}`}
              width={1440}
              height={1000}
              initial={reducedMotion ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
            />
          )}
        </AnimatePresence>
      </div>
      <div className="preview-bottom">
        <div className="preview-caption">
          <p id="preview-description">{project.description[language]}</p>
          <a
            className="preview-url"
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
          >
            {project.url.replace("https://", "")}
          </a>
        </div>
        <a
          className="button button-dark"
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t.openWebsite}: ${project.name}. ${t.newTab}`}
        >
          {t.openWebsite}
          <ArrowUpLeft
            size={18}
            strokeWidth={1.4}
            className="directional-icon"
            aria-hidden="true"
          />
        </a>
      </div>
      <div className="preview-controls">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label={t.previousProject}
        >
          {language === "ar" ? (
            <ChevronRight size={19} strokeWidth={1.4} />
          ) : (
            <ChevronLeft size={19} strokeWidth={1.4} />
          )}
          <span>{t.previousProject}</span>
        </button>
        <span
          className="preview-counter"
          dir="ltr"
          role="status"
          aria-live="polite"
        >
          {project.id}
          <span> / 03</span>
        </span>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label={t.nextProject}
        >
          <span>{t.nextProject}</span>
          {language === "ar" ? (
            <ChevronLeft size={19} strokeWidth={1.4} />
          ) : (
            <ChevronRight size={19} strokeWidth={1.4} />
          )}
        </button>
      </div>
    </dialog>
  );
}
```

## الملف 5: `src/index.css`

اللغة: **CSS**

امتداد الملف: **.css**

المكان: داخل مجلد src. استبدل محتوى index.css كاملا بهذا التنسيق.

```css
@import "tailwindcss" source(none);
@source "./";

@font-face {
  font-family: "Zain";
  src: url("./assets/fonts/zain-300.woff2") format("woff2");
  font-weight: 300;
  font-display: swap;
}
@font-face {
  font-family: "Zain";
  src: url("./assets/fonts/zain-400.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: "Zain";
  src: url("./assets/fonts/zain-700.woff2") format("woff2");
  font-weight: 700;
  font-display: swap;
}
@font-face {
  font-family: "Zain";
  src: url("./assets/fonts/zain-800.woff2") format("woff2");
  font-weight: 800;
  font-display: swap;
}
@font-face {
  font-family: "Manrope";
  src: url("./assets/fonts/manrope-400-800.woff2") format("woff2");
  font-weight: 400 800;
  font-display: swap;
}
@font-face {
  font-family: "Cormorant Garamond";
  src: url("./assets/fonts/cormorant-garamond-latin.woff2") format("woff2");
  font-weight: 400 600;
  font-display: swap;
}

@theme {
  --font-sans: "Zain", "Manrope", sans-serif;
  --color-cream: #f9f6f0;
  --color-clay: #9a4e32;
  --color-ink: #302c27;
}

:root {
  font-family: "Zain", "Manrope", sans-serif;
  color: #302c27;
  background: #f9f6f0;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  --cream: #f9f6f0;
  --ink: #302c27;
  --clay: #9a4e32;
  --muted: #716b62;
  --line: #dfd8cd;
}
* {
  box-sizing: border-box;
}
html {
  scroll-behavior: smooth;
  scroll-padding-top: 108px;
}
body {
  margin: 0;
  min-width: 320px;
}
button,
a {
  -webkit-tap-highlight-color: transparent;
}
button {
  font: inherit;
  cursor: pointer;
}
button,
a,
img {
  -webkit-user-drag: none;
}
button,
h1,
h2,
h3,
p {
  margin: 0;
}
a {
  color: inherit;
  text-decoration: none;
}
img {
  display: block;
  max-width: 100%;
}
button:focus-visible,
a:focus-visible {
  outline: 2px solid var(--clay);
  outline-offset: 5px;
}
::selection {
  color: var(--cream);
  background: var(--clay);
}
main:focus {
  outline: none;
}
.shell {
  width: calc(100% - 128px);
  max-width: 1280px;
  margin-inline: auto;
}
.skip-link {
  position: fixed;
  top: 12px;
  inset-inline-start: 16px;
  z-index: 150;
  padding: 10px 22px;
  background: var(--ink);
  color: var(--cream);
  transform: translateY(-160%);
  font-size: 18px;
}
.skip-link:focus {
  transform: translateY(0);
}
.eyebrow {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--clay);
  font-size: 17px;
  line-height: 1.5;
}
.eyebrow > span {
  display: block;
  width: 29px;
  height: 1px;
  background: currentColor;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 70;
  background: rgba(249, 246, 240, 0.98);
  border-bottom: 1px solid rgba(76, 62, 47, 0.08);
  transition:
    box-shadow 0.35s,
    background 0.35s;
}
.site-header.is-scrolled {
  background: rgba(249, 246, 240, 0.94);
  backdrop-filter: blur(16px);
  box-shadow: 0 4px 24px rgba(52, 38, 20, 0.05);
}
.header-inner {
  height: 88px;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  align-items: center;
  gap: 24px;
}
.wordmark {
  justify-self: start;
  font:
    600 43px/1 "Cormorant Garamond",
    Georgia,
    serif;
  letter-spacing: -1.8px;
}
.wordmark span {
  color: var(--clay);
}
.desktop-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 38px;
}
.desktop-nav a {
  position: relative;
  padding-block: 30px;
  font-size: 18px;
  white-space: nowrap;
  color: #71685e;
  transition: color 0.25s;
}
.desktop-nav a::after {
  content: "";
  position: absolute;
  bottom: 24px;
  inset-inline-start: 0;
  width: 100%;
  height: 1px;
  background: var(--clay);
  transform: scaleX(0);
  transform-origin: right center;
  transition: transform 0.3s;
}
.desktop-nav a:hover,
.desktop-nav a[aria-current] {
  color: var(--clay);
}
.desktop-nav a:hover::after,
.desktop-nav a[aria-current]::after {
  transform: scaleX(1);
}
.header-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 22px;
}
.header-work-link {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-size: 17px;
  white-space: nowrap;
  transition: color 0.25s;
}
.header-work-link:hover {
  color: var(--clay);
}
.header-separator {
  height: 17px;
  width: 1px;
  background: #d6cec2;
}
.language-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: var(--ink);
}
.language-toggle span {
  font:
    500 11px "Manrope",
    sans-serif;
  letter-spacing: 0.4px;
}
.language-toggle span:lang(ar) {
  font-family: "Zain", sans-serif;
  font-size: 17px;
  letter-spacing: 0;
}
.language-toggle:hover {
  color: var(--clay);
}
.menu-toggle,
.mobile-nav,
.menu-backdrop {
  display: none;
}

.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #e2d9c9;
}
.hero-image {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 62%;
}
.hero-wash {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(
    90deg,
    transparent 38%,
    rgba(232, 224, 211, 0.08) 62%,
    rgba(232, 224, 211, 0.18) 100%
  );
}
.hero-inner {
  min-height: 682px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  direction: ltr;
  padding-block: 62px 80px;
}
.hero-copy {
  width: 480px;
  max-width: 44%;
}
.hero-eyebrow {
  color: #705b45;
  font-size: 16px;
}
.hero-name {
  margin: 5px 0 9px;
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: clamp(100px, 10vw, 144px);
  font-weight: 500;
  letter-spacing: -6px;
  line-height: 1.05;
}
.hero-name > span {
  color: var(--clay);
}
.hero-copy[dir="rtl"] .hero-name {
  text-align: right;
}
.hero-headline {
  font-size: 42px;
  line-height: 1.18;
  font-weight: 400;
  letter-spacing: -0.3px;
}
.hero-headline > span {
  color: var(--clay);
}
.hero-description {
  max-width: 365px;
  margin-top: 23px;
  font-size: 19px;
  line-height: 1.65;
  color: #63594e;
}
.hero-actions {
  display: flex;
  align-items: center;
  gap: 30px;
  margin-top: 28px;
}
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 27px;
  min-height: 51px;
  padding: 12px 25px;
  border: 1px solid transparent;
  border-radius: 2px;
  font-size: 17px;
  white-space: nowrap;
  transition:
    background 0.3s,
    transform 0.3s;
}
.button-clay {
  color: #fffaf3;
  background: var(--clay);
}
.button-clay:hover {
  background: #7f3d26;
  transform: translateY(-2px);
}
.button-dark {
  color: var(--cream);
  background: var(--ink);
}
.button-dark:hover {
  background: var(--clay);
}
.button svg {
  transition: transform 0.3s;
}
.button:hover svg {
  transform: translateX(-3px);
}
.quiet-link {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  flex-shrink: 0;
  white-space: nowrap;
  font-size: 17px;
  padding-block: 7px;
  border-bottom: 1px solid #9e9180;
  transition:
    color 0.25s,
    border-color 0.25s;
}
.quiet-link:hover {
  color: var(--clay);
  border-color: var(--clay);
}
.hero-scroll {
  position: absolute;
  bottom: 27px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  color: #625445;
  font-size: 14px;
}
.hero-scroll svg {
  transition: transform 0.3s;
}
.hero-scroll:hover svg {
  transform: translateY(3px);
}

.projects-section {
  padding-block: 87px 73px;
  background: var(--cream);
}
.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 50px;
  margin-bottom: 43px;
}
.section-eyebrow {
  margin-bottom: 14px;
}
.section-heading h2 {
  font-size: 42px;
  line-height: 1.3;
  font-weight: 400;
  letter-spacing: -0.6px;
}
.section-intro {
  max-width: 310px;
  font-size: 18px;
  line-height: 1.7;
  color: var(--muted);
  padding-bottom: 3px;
}
.projects-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 30px;
}
.project-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.project-preview {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  width: 100%;
  aspect-ratio: 1.27;
  padding: 24px 20px;
  border: 0;
  border-radius: 3px;
}
.preview-sand {
  background: #e5ddd0;
}
.preview-stone {
  background: #e1e5e1;
}
.preview-clay {
  background: #e9ddd2;
}
.project-preview > img {
  width: 100%;
  height: auto;
  border: 1px solid rgba(58, 47, 35, 0.08);
  box-shadow: 0 10px 24px rgba(44, 32, 19, 0.1);
  transition:
    transform 0.7s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.7s;
}
.project-preview:hover > img,
.project-preview:focus-visible > img {
  transform: scale(1.035);
  box-shadow: 0 14px 30px rgba(44, 32, 19, 0.18);
}
.preview-zoom {
  position: absolute;
  bottom: 14px;
  inset-inline-end: 14px;
  display: grid;
  place-items: center;
  width: 37px;
  height: 37px;
  border-radius: 50%;
  background: rgba(249, 246, 240, 0.96);
  color: var(--ink);
  opacity: 0;
  transform: translateY(5px);
  transition:
    opacity 0.3s,
    transform 0.3s;
}
.project-preview:hover .preview-zoom,
.project-preview:focus-visible .preview-zoom {
  opacity: 1;
  transform: translateY(0);
}
.project-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding-top: 22px;
}
.project-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: #826a54;
  font-size: 15px;
}
.project-index {
  font:
    400 10px "Manrope",
    sans-serif;
  color: #75695b;
  letter-spacing: 0.7px;
}
.project-title {
  margin-top: 10px;
  margin-bottom: 13px;
  min-height: 32px;
  font-size: 27px;
  font-weight: 700;
  line-height: 1.2;
}
.project-title bdi:lang(en) {
  display: inline-block;
  font:
    500 21px/1.45 "Manrope",
    sans-serif;
  letter-spacing: -0.65px;
}
.project-title bdi:lang(ar),
.preview-header h2 bdi:lang(ar) {
  font-family: "Zain", sans-serif;
}
.project-description {
  flex: 1;
  min-height: 77px;
  font-size: 18px;
  line-height: 1.65;
  color: #776c60;
}
.project-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 19px 0 11px;
  margin-top: 17px;
  border-bottom: 1px solid #cdc3b6;
  font-size: 17px;
  color: var(--ink);
  transition:
    color 0.25s,
    border-color 0.25s;
}
.project-link:hover {
  color: var(--clay);
  border-color: var(--clay);
}
.project-link svg {
  transition: transform 0.3s;
}
.project-link:hover svg {
  transform: translate(-3px, -3px);
}
.projects-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 31px;
  font-size: 15px;
  color: #6e6356;
}

.about-section {
  padding-block: 77px 82px;
  background: #9a4e32;
  color: #fff3e1;
}
.about-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 118px;
  align-items: center;
}
.about-heading > .eyebrow {
  color: #fbe6d0;
  margin-bottom: 22px;
}
.about-heading h2 {
  font-size: 44px;
  line-height: 1.4;
  font-weight: 400;
  letter-spacing: -0.4px;
}
.about-heading h2 > span {
  color: #f4cfb6;
}
.about-lead {
  font-size: 26px;
  line-height: 1.65;
}
.about-detail {
  margin-top: 12px;
  font-size: 19px;
  line-height: 1.7;
  color: #f3dcca;
}
.about-link {
  display: inline-flex;
  align-items: center;
  gap: 28px;
  margin-top: 23px;
  padding-bottom: 5px;
  border-bottom: 1px solid rgba(255, 243, 225, 0.55);
  font-size: 18px;
  transition: border-color 0.2s;
}
.about-link:hover {
  border-color: #fff3e1;
}
.about-link:focus-visible {
  outline-color: #fff3e1;
}

.site-footer {
  background: #f3eee5;
  padding-top: 38px;
}
.footer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  padding-bottom: 34px;
}
.footer-brand {
  display: flex;
  align-items: center;
  gap: 25px;
}
.footer-wordmark {
  font-size: 43px;
}
.footer-brand > span {
  padding-inline-start: 23px;
  border-inline-start: 1px solid #d2c6b7;
  font-size: 15px;
  color: #776959;
}
.footer-line {
  font-size: 22px;
  color: #716456;
}
.back-to-top {
  display: inline-flex;
  align-items: center;
  gap: 17px;
  font-size: 16px;
}
.top-arrow {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid #cfc1b1;
  border-radius: 50%;
  transition:
    color 0.25s,
    background 0.25s,
    border-color 0.25s;
}
.back-to-top:hover .top-arrow {
  color: #fff3e1;
  background: var(--clay);
  border-color: var(--clay);
}
.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  min-height: 57px;
  border-top: 1px solid #ded4c7;
  font-size: 14px;
  color: #706250;
}
.footer-bottom p > span {
  font:
    11px "Manrope",
    sans-serif;
  margin-inline-end: 5px;
}
.footer-signature {
  font:
    400 9px "Manrope",
    sans-serif;
  letter-spacing: 1.8px;
}

.preview-dialog {
  position: fixed;
  width: min(1120px, calc(100% - 64px));
  max-width: none;
  max-height: calc(100dvh - 48px);
  padding: 0;
  margin: auto;
  border: 0;
  border-radius: 4px;
  background: var(--cream);
  color: var(--ink);
  overscroll-behavior: contain;
  box-shadow: 0 30px 100px rgba(32, 22, 14, 0.3);
}
.preview-dialog:not([open]) {
  display: none;
}
.preview-dialog::backdrop {
  background: rgba(33, 29, 24, 0.72);
  backdrop-filter: blur(6px);
}
.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 19px 28px;
}
.preview-label {
  font-size: 14px;
  color: #7d6953;
  margin-bottom: 4px;
}
.preview-header h2 {
  font-size: 27px;
  line-height: 1.3;
  font-weight: 700;
}
.preview-header h2 bdi:lang(en) {
  font:
    500 23px/1.4 "Manrope",
    sans-serif;
  letter-spacing: -0.5px;
}
.preview-close {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border: 1px solid #d9d0c2;
  border-radius: 50%;
  background: transparent;
  color: var(--ink);
  transition: background 0.25s;
}
.preview-close:hover {
  background: #e8dfd1;
}
.preview-image-area {
  height: min(52vh, 560px);
  display: grid;
  place-items: center;
  background: #e7e0d5;
  padding: 16px 28px;
  overflow: hidden;
}
.preview-image-area img {
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
}
.preview-bottom {
  padding: 19px 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 40px;
}
.preview-caption {
  max-width: 680px;
}
.preview-caption p {
  font-size: 18px;
  line-height: 1.6;
  color: #675a4b;
}
.preview-url {
  display: inline-block;
  margin-top: 8px;
  font:
    11px/1.6 "Manrope",
    sans-serif;
  color: var(--clay);
  overflow-wrap: anywhere;
}
.preview-url:hover {
  text-decoration: underline;
}
.preview-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid var(--line);
  padding: 13px 28px;
}
.preview-controls > button {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  border: 0;
  padding: 7px 0;
  color: #685948;
  background: transparent;
  font-size: 17px;
}
.preview-controls > button:hover {
  color: var(--clay);
}
.preview-counter {
  font:
    500 12px "Manrope",
    sans-serif;
}
.preview-counter > span {
  color: #716250;
}

html[lang="en"] {
  font-family: "Manrope", sans-serif;
}
html[lang="en"] .directional-icon {
  scale: -1 1;
}
html[lang="en"] .desktop-nav a {
  font-size: 13px;
}
html[lang="en"] .header-work-link {
  font-size: 12px;
}
html[lang="en"] .eyebrow {
  font-size: 10px;
  letter-spacing: 1.8px;
}
html[lang="en"] .hero-headline {
  font-size: 35px;
  line-height: 1.3;
  letter-spacing: -1.4px;
  font-weight: 400;
}
html[lang="en"] .hero-description {
  font-size: 14px;
  line-height: 1.9;
}
html[lang="en"] .button,
html[lang="en"] .quiet-link {
  font-size: 12px;
}
html[lang="en"] .hero-scroll {
  font-size: 10px;
}
html[lang="en"] .section-heading h2 {
  font-size: 31px;
  letter-spacing: -1px;
  max-width: 560px;
}
html[lang="en"] .section-intro {
  font-size: 12px;
  line-height: 1.9;
}
html[lang="en"] .project-meta {
  font-size: 10px;
}
html[lang="en"] .project-description {
  font-size: 12px;
  line-height: 1.9;
  min-height: 88px;
}
html[lang="en"] .project-link {
  font-size: 12px;
}
html[lang="en"] .projects-hint {
  font-size: 11px;
}
html[lang="en"] .about-heading h2 {
  font-size: 35px;
  line-height: 1.5;
  letter-spacing: -1.1px;
}
html[lang="en"] .about-lead {
  font-size: 20px;
  line-height: 1.8;
}
html[lang="en"] .about-detail {
  font-size: 13px;
  line-height: 1.9;
}
html[lang="en"] .about-link {
  font-size: 12px;
}
html[lang="en"] .footer-brand > span,
html[lang="en"] .back-to-top {
  font-size: 11px;
}
html[lang="en"] .footer-line {
  font-size: 14px;
}
html[lang="en"] .footer-bottom {
  font-size: 10px;
}
html[lang="en"] .preview-label {
  font-size: 10px;
  letter-spacing: 1px;
}
html[lang="en"] .preview-caption p {
  font-size: 13px;
  line-height: 1.8;
}
html[lang="en"] .preview-controls > button {
  font-size: 12px;
}

@media (min-width: 1600px) {
  .shell {
    max-width: 1370px;
  }
  .hero-inner {
    min-height: 760px;
  }
  .hero-copy {
    width: 520px;
  }
  .hero-name {
    font-size: 153px;
  }
  .hero-headline {
    font-size: 47px;
  }
}
@media (max-width: 1150px) {
  .shell {
    width: calc(100% - 80px);
  }
  .header-inner {
    gap: 18px;
    grid-template-columns: 0.8fr 1fr 1fr;
  }
  .header-actions {
    gap: 15px;
  }
  .desktop-nav {
    gap: 27px;
  }
  .hero-copy {
    max-width: 45%;
  }
  .hero-name {
    font-size: 117px;
  }
  .hero-headline {
    font-size: 37px;
  }
  .hero-description {
    font-size: 18px;
  }
  .hero-actions {
    gap: 22px;
  }
  .button {
    padding-inline: 19px;
    gap: 18px;
  }
  .projects-grid {
    gap: 23px;
  }
  .project-preview {
    aspect-ratio: 1.17;
    padding-inline: 14px;
  }
  .project-title bdi:lang(en) {
    font-size: 17px;
  }
  .project-description {
    font-size: 17px;
    min-height: 85px;
  }
  .about-inner {
    gap: 70px;
  }
  .about-heading h2 {
    font-size: 38px;
  }
  .about-lead {
    font-size: 23px;
  }
  .footer-brand > span {
    display: none;
  }
}
@media (min-width: 801px) and (max-width: 960px) {
  .shell {
    width: calc(100% - 56px);
  }
  .header-work-link {
    display: none;
  }
  .header-separator {
    display: none;
  }
  .header-inner {
    grid-template-columns: 1fr 1.3fr 0.7fr;
  }
  .hero-inner {
    min-height: 660px;
  }
  .hero-copy {
    max-width: 46%;
  }
  .hero-name {
    font-size: 101px;
  }
  .hero-headline {
    font-size: 35px;
  }
  .hero-actions {
    gap: 18px;
  }
  .button {
    font-size: 16px;
    padding-inline: 15px;
    gap: 14px;
  }
  .quiet-link {
    font-size: 16px;
    gap: 5px;
  }
  .section-heading {
    gap: 35px;
  }
  .section-heading h2 {
    font-size: 36px;
  }
  .section-intro {
    max-width: 255px;
    font-size: 17px;
  }
  .project-title bdi:lang(en) {
    font-size: 14px;
    letter-spacing: -0.5px;
  }
  .project-title {
    font-size: 24px;
  }
  .project-description {
    font-size: 16px;
    min-height: 105px;
  }
  .project-preview {
    padding-inline: 12px;
  }
  .about-inner {
    gap: 35px;
  }
  .about-heading h2 {
    font-size: 33px;
  }
  html[lang="en"] .hero-headline {
    font-size: 28px;
  }
  html[lang="en"] .hero-actions {
    gap: 15px;
  }
  html[lang="en"] .button,
  html[lang="en"] .quiet-link {
    font-size: 11px;
  }
  html[lang="en"] .about-heading h2 {
    font-size: 27px;
  }
}
@media (max-width: 800px) {
  html {
    scroll-padding-top: 92px;
  }
  .shell {
    width: calc(100% - 48px);
  }
  .header-inner {
    display: flex;
    justify-content: space-between;
    height: 75px;
  }
  .wordmark {
    font-size: 39px;
  }
  .desktop-nav,
  .header-work-link,
  .header-separator {
    display: none;
  }
  .header-actions {
    gap: 24px;
  }
  .menu-toggle {
    display: grid;
    place-items: center;
    width: 30px;
    height: 38px;
    border: 0;
    padding: 0;
    color: var(--ink);
    background: transparent;
  }
  .language-toggle {
    gap: 7px;
  }
  .mobile-nav {
    display: flex;
    flex-direction: column;
    position: absolute;
    inset: 74px 0 auto;
    padding: 18px 26px 24px;
    background: var(--cream);
    border-bottom: 1px solid #d0c1af;
  }
  .mobile-nav a {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 17px 0;
    border-bottom: 1px solid var(--line);
    font-size: 25px;
  }
  .mobile-nav a[aria-current] {
    color: var(--clay);
  }
  .nav-index {
    font:
      400 10px "Manrope",
      sans-serif;
    color: #73604d;
  }
  .menu-backdrop {
    display: block;
    position: fixed;
    z-index: 60;
    inset: 75px 0 0;
    width: 100%;
    height: calc(100dvh - 75px);
    border: 0;
    background: rgba(38, 31, 23, 0.3);
    backdrop-filter: blur(3px);
  }
  .hero-inner {
    min-height: 842px;
    align-items: flex-start;
    padding-block: 47px 380px;
  }
  .hero-copy {
    width: 100%;
    max-width: none;
  }
  .hero-image {
    object-position: 19% bottom;
  }
  .hero-wash {
    background: linear-gradient(
      180deg,
      rgba(232, 225, 213, 0.98) 0%,
      rgba(232, 225, 213, 0.95) 34%,
      rgba(232, 225, 213, 0.6) 52%,
      rgba(232, 225, 213, 0) 70%
    );
  }
  .hero-eyebrow {
    font-size: 15px;
  }
  .hero-name {
    font-size: clamp(105px, 24vw, 145px);
    margin-block: 1px 6px;
    letter-spacing: -4px;
  }
  .hero-headline {
    font-size: 37px;
    line-height: 1.14;
  }
  .hero-headline br {
    display: initial;
  }
  .hero-description {
    max-width: 340px;
    font-size: 19px;
    line-height: 1.6;
    margin-top: 19px;
  }
  .hero-actions {
    margin-top: 24px;
    gap: 22px;
  }
  .button {
    min-height: 50px;
    padding: 11px 18px;
    font-size: 16px;
    gap: 17px;
  }
  .quiet-link {
    font-size: 17px;
    gap: 9px;
  }
  .quiet-link svg {
    display: none;
  }
  .hero-scroll {
    bottom: 23px;
    padding: 5px 12px;
    font-size: 14px;
    color: #40372d;
  }
  .projects-section {
    padding-block: 57px 45px;
  }
  .section-heading {
    display: block;
    margin-bottom: 30px;
  }
  .section-eyebrow {
    font-size: 16px;
    margin-bottom: 13px;
  }
  .section-heading h2 {
    font-size: 34px;
    line-height: 1.3;
    letter-spacing: -0.4px;
  }
  .section-intro {
    margin-top: 16px;
    max-width: 420px;
    font-size: 18px;
  }
  .projects-grid {
    grid-template-columns: 1fr;
    gap: 42px;
  }
  .project-preview {
    aspect-ratio: 1.25;
    padding: 24px 19px;
  }
  .project-preview > img {
    border-radius: 1px;
  }
  .preview-zoom {
    opacity: 1;
    transform: none;
    width: 34px;
    height: 34px;
    bottom: 12px;
    inset-inline-end: 12px;
  }
  .project-info {
    padding-top: 20px;
  }
  .project-meta {
    font-size: 16px;
  }
  .project-title {
    font-size: 29px;
    margin-top: 12px;
    margin-bottom: 12px;
  }
  .project-title bdi:lang(en) {
    font-size: 22px;
  }
  .project-description {
    font-size: 19px;
    min-height: auto;
    line-height: 1.6;
  }
  .project-link {
    margin-top: 10px;
    padding-top: 15px;
    padding-bottom: 11px;
    font-size: 18px;
  }
  .projects-hint {
    font-size: 14px;
    text-align: center;
    gap: 7px;
    margin-top: 27px;
  }
  .projects-hint svg {
    flex-shrink: 0;
  }
  .about-section {
    padding-block: 53px 57px;
  }
  .about-inner {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  .about-heading > .eyebrow {
    font-size: 16px;
    margin-bottom: 19px;
  }
  .about-heading h2 {
    font-size: 37px;
    line-height: 1.35;
  }
  .about-lead {
    font-size: 24px;
  }
  .about-detail {
    font-size: 19px;
    margin-top: 10px;
  }
  .about-link {
    font-size: 18px;
    margin-top: 22px;
  }
  .site-footer {
    padding-top: 28px;
  }
  .footer-top {
    flex-wrap: wrap;
    gap: 18px;
    padding-bottom: 24px;
  }
  .footer-brand {
    width: auto;
  }
  .footer-wordmark {
    font-size: 40px;
  }
  .footer-line {
    width: 100%;
    order: 3;
    font-size: 20px;
    color: #70604f;
  }
  .back-to-top {
    gap: 12px;
    font-size: 15px;
  }
  .top-arrow {
    width: 37px;
    height: 37px;
  }
  .footer-bottom {
    min-height: 62px;
    gap: 15px;
    font-size: 12px;
  }
  .footer-bottom p > span {
    font-size: 9px;
  }
  .footer-signature {
    font-size: 7px;
    letter-spacing: 1px;
  }
  .preview-dialog {
    width: calc(100% - 28px);
    max-height: calc(100dvh - 32px);
  }
  .preview-header {
    padding: 17px 18px;
  }
  .preview-header h2 bdi:lang(en) {
    font-size: 18px;
  }
  .preview-header h2 {
    font-size: 26px;
  }
  .preview-close {
    width: 34px;
    height: 34px;
  }
  .preview-label {
    font-size: 13px;
  }
  .preview-image-area {
    height: auto;
    aspect-ratio: 1.35;
    padding: 12px;
  }
  .preview-bottom {
    display: block;
    padding: 18px;
  }
  .preview-caption p {
    font-size: 18px;
  }
  .preview-url {
    font-size: 9px;
  }
  .preview-bottom .button {
    width: 100%;
    margin-top: 15px;
    min-height: 43px;
  }
  .preview-controls {
    padding: 10px 18px;
  }
  .preview-controls > button {
    font-size: 15px;
    gap: 3px;
  }
  .preview-counter {
    font-size: 11px;
  }
  html[lang="en"] .mobile-nav a {
    font-size: 20px;
  }
  html[lang="en"] .hero-headline {
    font-size: 32px;
    line-height: 1.35;
  }
  html[lang="en"] .hero-headline br {
    display: initial;
  }
  html[lang="en"] .hero-description {
    max-width: 350px;
    font-size: 13px;
  }
  html[lang="en"] .section-heading h2 {
    font-size: 29px;
  }
  html[lang="en"] .section-intro {
    font-size: 13px;
  }
  html[lang="en"] .project-meta {
    font-size: 11px;
  }
  html[lang="en"] .project-description {
    font-size: 13px;
    min-height: auto;
  }
  html[lang="en"] .project-link {
    font-size: 13px;
  }
  html[lang="en"] .about-heading h2 {
    font-size: 29px;
  }
  html[lang="en"] .about-lead {
    font-size: 20px;
  }
  html[lang="en"] .about-detail {
    font-size: 13px;
  }
  html[lang="en"] .footer-line {
    font-size: 13px;
  }
  html[lang="en"] .footer-bottom {
    font-size: 8px;
  }
  html[lang="en"] .preview-controls > button {
    font-size: 10px;
    gap: 3px;
  }
}
@media (min-width: 540px) and (max-width: 800px) {
  .shell {
    width: calc(100% - 72px);
  }
  .hero-inner {
    min-height: 880px;
  }
  .hero-copy {
    width: 490px;
  }
  .hero-name {
    font-size: 140px;
  }
  .hero-headline {
    font-size: 44px;
  }
  .hero-description {
    max-width: 380px;
  }
  .projects-grid {
    gap: 47px;
  }
  .project-preview {
    aspect-ratio: 1.5;
    padding: 30px;
  }
  .project-preview > img {
    max-height: 100%;
    width: auto;
    object-fit: contain;
  }
  .project-title bdi:lang(en) {
    font-size: 25px;
  }
}
@media (max-width: 370px) {
  .shell {
    width: calc(100% - 36px);
  }
  .hero-inner {
    min-height: 810px;
    padding-top: 38px;
    padding-bottom: 330px;
  }
  .hero-name {
    font-size: 99px;
  }
  .hero-headline {
    font-size: 34px;
  }
  .hero-description {
    font-size: 18px;
  }
  .hero-actions {
    gap: 16px;
  }
  .button {
    gap: 12px;
    padding-inline: 14px;
    font-size: 15px;
  }
  .quiet-link {
    font-size: 15px;
    gap: 7px;
  }
  .preview-controls {
    padding-inline: 14px;
  }
  .preview-controls > button {
    font-size: 13px;
    gap: 2px;
  }
  .section-heading h2 {
    font-size: 31px;
  }
  .project-title bdi:lang(en) {
    font-size: 19px;
  }
  .project-preview {
    padding-inline: 15px;
  }
  .about-heading h2 {
    font-size: 34px;
  }
  html[lang="en"] .hero-actions {
    gap: 15px;
  }
  html[lang="en"] .button,
  html[lang="en"] .quiet-link {
    font-size: 10px;
  }
  html[lang="en"] .hero-headline {
    font-size: 28px;
  }
  html[lang="en"] .footer-signature {
    font-size: 6px;
    letter-spacing: 0.5px;
  }
}
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## الملف 6: `src/main.tsx`

اللغة: **TypeScript مع JSX (TSX)**

امتداد الملف: **.tsx**

المكان: داخل مجلد src. ملف تشغيل React واستيراد التنسيق.

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

## الملف 7: `package.json`

اللغة: **JSON**

امتداد الملف: **.json**

المكان: المجلد الرئيسي. تعريف المكتبات وأوامر التشغيل.

```json
{
  "name": "react-vite-tailwind",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "clsx": "2.1.1",
    "framer-motion": "^14.14.0",
    "lucide-react": "^1.84.0",
    "react": "19.2.6",
    "react-dom": "19.2.6",
    "tailwind-merge": "3.4.0"
  },
  "devDependencies": {
    "@axe-core/playwright": "^4.13.0",
    "@playwright/test": "^1.65.1",
    "@tailwindcss/vite": "4.1.17",
    "@types/node": "22.19.17",
    "@types/react": "19.2.7",
    "@types/react-dom": "19.2.3",
    "@vitejs/plugin-react": "5.1.1",
    "tailwindcss": "4.1.17",
    "typescript": "5.9.3",
    "vite": "7.3.7",
    "vite-plugin-singlefile": "2.3.0"
  }
}
```

## الملف 8: `vite.config.ts`

اللغة: **TypeScript**

امتداد الملف: **.ts**

المكان: المجلد الرئيسي. إعدادات أداة البناء Vite.

```typescript
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
```

## الملف 9: `tsconfig.json`

اللغة: **JSON مع تعليقات**

امتداد الملف: **.json**

المكان: المجلد الرئيسي. إعدادات TypeScript.

```jsonc
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "types": ["node"],

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    /* Path mapping */
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    },

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src", "vite.config.ts"]
}
```

## الملف 10: `public/favicon.svg`

اللغة: **SVG (XML)**

امتداد الملف: **.svg**

المكان: داخل مجلد public. أيقونة الموقع.

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#f9f6f0"/>
  <path d="m13 47 15-32h7l15 32h-8l-3-8H24l-3 8Zm14-15h9l-4.5-11Z" fill="#9a4e32"/>
  <circle cx="53" cy="47" r="3" fill="#9a4e32"/>
</svg>
```

## الملف 11: `.gitignore`

اللغة: **نص إعدادات Git**

امتداد الملف: **دون امتداد مستقل (.gitignore)**

المكان: المجلد الرئيسي. يستثني الملفات المولدة من Git.

```text
node_modules/
dist/
artifacts/
test-results/
playwright-report/
*.local
```

## الملف 12: `playwright.config.ts`

اللغة: **TypeScript**

امتداد الملف: **.ts**

المكان: المجلد الرئيسي. إعداد اختبارات المتصفح، وليس مطلوبا لعرض الصفحة.

```typescript
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 2,
  reporter: "list",
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    browserName: "chromium",
    viewport: { width: 1440, height: 1000 },
    ignoreHTTPSErrors: true,
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4173",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
  },
});
```

## الملف 13: `tests/portfolio.spec.ts`

اللغة: **TypeScript**

امتداد الملف: **.ts**

المكان: داخل مجلد tests. اختبارات المحتوى والتنقل والروابط والتجاوب وإمكانية الوصول.

```typescript
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

const expectedProjects = [
  {
    name: "Luxury Massage & Spa",
    url: "https://aguad246-oss.github.io/msag2/",
  },
  {
    name: "كوكب الخدمات",
    url: "https://aguad246-oss.github.io/kokb-alkadmat/",
  },
  { name: "Massage & Relax", url: "https://aguad246-oss.github.io/msaag/" },
];

test("only the requested sections and three authentic projects are present", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle("Aghiad | أغيد - ملف الأعمال");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("main > section")).toHaveCount(3);
  await expect(page.locator("h1")).toHaveText("Aghiad.");
  await expect(page.locator(".project-card")).toHaveCount(3);
  await expect(page.locator("body")).not.toContainText(
    /مهارات|شهادات|مبرمج محترف|سنوات من الخبرة|سلة المشتريات|إتمام الدفع|Checkout|Supellex|سوباليكس/,
  );
  await expect(
    page.locator('a[href^="mailto:"], a[href^="tel:"], form'),
  ).toHaveCount(0);

  for (const [index, project] of expectedProjects.entries()) {
    const card = page.locator(".project-card").nth(index);
    await expect(card.locator("h3")).toHaveText(project.name);
    const link = card.locator(".project-link");
    await expect(link).toHaveAttribute("href", project.url);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await card.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        card
          .locator("img")
          .evaluate(
            (image: HTMLImageElement) =>
              image.complete && image.naturalWidth > 0,
          ),
      )
      .toBe(true);
  }
  expect(errors).toEqual([]);
});

test("desktop navigation, calls to action and back-to-top work", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "استكشف أعمالي", exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(
    page.locator('.desktop-nav a[href="#projects"]'),
  ).toHaveAttribute("aria-current", "location");
  await page.getByRole("link", { name: "العودة للأعلى", exact: true }).click();
  await expect(page).toHaveURL(/#home$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.getByRole("link", { name: "تعرّف عليّ", exact: true }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator('.desktop-nav a[href="#about"]')).toHaveAttribute(
    "aria-current",
    "location",
  );
});

test("mobile menu opens, navigates and closes with escape or backdrop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.locator(".menu-toggle");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".mobile-nav")).toBeVisible();
  await page.locator('.mobile-nav a[href="#projects"]').click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".mobile-nav")).toHaveCount(0);
  await toggle.click();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.locator(".menu-backdrop").click({ position: { x: 20, y: 600 } });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

for (const [index, project] of expectedProjects.entries()) {
  test(`project ${index + 1} opens its unchanged live URL`, async ({
    page,
  }) => {
    await page.goto("/");
    const opened = page.waitForEvent("popup");
    await page.locator(".project-link").nth(index).click();
    const popup = await opened;
    await popup.waitForLoadState("domcontentloaded");
    expect(popup.url()).toBe(project.url);
    expect(await popup.title()).toContain(project.name);
    await popup.close();
  });
}

test("responsive layouts have no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 360, 390, 520, 768, 820, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator(".project-card")).toHaveCount(3);
  }
});

test("keyboard users can skip navigation and motion preferences are respected", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe("auto");
});

test("real project previews open, cycle through exactly three projects and restore focus", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.locator(".project-preview").first();
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[0].name,
  );
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await dialog
    .getByRole("button", { name: "المشروع التالي", exact: true })
    .click();
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[1].name,
  );
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[2].name,
  );
  await dialog
    .getByRole("button", { name: "المشروع التالي", exact: true })
    .click();
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[0].name,
  );
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#preview-title")).toHaveText(
    expectedProjects[2].name,
  );
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("preview links retain the original URL and backdrop dismisses the dialog", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".project-preview").nth(1).click();
  await expect(page.locator(".preview-bottom .button")).toHaveAttribute(
    "href",
    expectedProjects[1].url,
  );
  await expect(page.locator(".preview-url")).toHaveAttribute(
    "href",
    expectedProjects[1].url,
  );
  await page.mouse.click(5, 5);
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("language switch translates content, changes direction, and remembers the preference", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".language-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page).toHaveTitle("Aghiad | Personal Portfolio");
  await expect(page.locator(".hero-description")).toContainText("AI tools");
  await expect(page.locator(".project-card")).toHaveCount(3);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.locator(".language-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("mobile gallery remains usable and English has no horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".project-preview").nth(2).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "إغلاق المعاينة", exact: true })
    .click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.locator(".language-toggle").click();
  for (const width of [320, 390, 768, 900, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("desktop and mobile menu pass WCAG A and AA automated checks", async ({
  page,
}) => {
  await page.goto("/");
  for (const target of [
    "#about-heading",
    "#projects-heading",
    ".projects-grid",
  ])
    await page.locator(target).scrollIntoViewIfNeeded();
  let audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator(".menu-toggle").click();
  audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("enlarged image dialog passes automated accessibility checks", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".project-preview").first().click();
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("English content and navigation pass automated accessibility checks", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".language-toggle").click();
  for (const target of ["#projects-heading", "#about-heading"])
    await page.locator(target).scrollIntoViewIfNeeded();
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("delivery page provides separate complete files and working copy buttons", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/downloads/copy-code.html");
  await expect(page.locator(".file")).toHaveCount(13);
  await expect(page.locator("pre > code")).toHaveCount(13);
  await expect(page.locator(".file").nth(1)).toContainText("src/App.tsx");
  await expect(page.locator(".file").nth(1)).toContainText(
    "TypeScript مع JSX (TSX)",
  );
  for (const [number, path] of [
    [1, "index.html"],
    [2, "src/App.tsx"],
  ] as const) {
    await page.locator(`[data-code="code-${number}"]`).click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(readFileSync(path, "utf8").trimEnd() + "\n");
  }
});
```
