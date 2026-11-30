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
