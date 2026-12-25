import { useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useLocale } from "@/lib/locale";
import { getSections } from "@/lib/sections";

export function ChapterRail({ activeSection }: { activeSection: string }) {
  const { content } = useLocale();
  const { ui } = content;
  const sections = getSections(content);
  const { scrollYProgress } = useScroll();
  const [percent, setPercent] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setPercent(Math.round(Math.min(1, Math.max(0, value)) * 100));
  });

  return (
    <aside className="chapter-rail" aria-label={ui.tocLabel}>
      <div className="chapter-rail__sticky">
        <div className="chapter-rail__label">
          <span>{ui.tocLabel}</span>
          <span>{percent}%</span>
        </div>
        <div className="chapter-rail__track" aria-hidden="true">
          <motion.span style={{ scaleY: scrollYProgress }} />
        </div>
        <ol className="chapter-rail__list">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={activeSection === section.id ? "is-active" : undefined}
                aria-current={activeSection === section.id ? "location" : undefined}
              >
                <span className="chapter-rail__index">{section.header.index}</span>
                <span>{section.label}</span>
              </a>
            </li>
          ))}
        </ol>
        <a className="chapter-rail__top" href="#top" aria-label={ui.homeLabel}>
          ↑ {ui.homeLabel}
        </a>
      </div>
    </aside>
  );
}
