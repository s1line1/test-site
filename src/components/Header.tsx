import { useState } from "react";
import { motion, useScroll } from "motion/react";
import { Menu } from "lucide-react";
import { useLocale } from "@/lib/locale";
import { getSections, type SectionId } from "@/lib/sections";
import { AppDialog } from "./AppDialog";
import { BrandMark } from "./BrandMark";
import { LocaleToggle } from "./LocaleToggle";
import { ThemeToggle } from "./ThemeToggle";

export function Header({ activeSection }: { activeSection: string }) {
  const { content } = useLocale();
  const { ui } = content;
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const sections = getSections(content);
  const topNav = content.topNav as SectionId[];

  return (
    <header className="site-header">
      <div className="site-header__inner container">
        <a className="brand" href="#top">
          <BrandMark />
          <span className="brand__name">agentcc</span>
          <span className="brand__tail">/ source notes</span>
          <span className="sr-only"> — {content.ui.homeLabel}</span>
        </a>

        <nav className="top-nav" aria-label={ui.primaryNav}>
          {topNav.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeSection === id ? "is-active" : undefined}
              aria-current={activeSection === id ? "location" : undefined}
            >
              {content.nav[id]}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <LocaleToggle />
          <ThemeToggle />
          <button
            type="button"
            className="icon-button header-menu-button"
            aria-label={ui.openMenu}
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={19} aria-hidden="true" />
          </button>
        </div>
      </div>
      <motion.div
        className="site-header__progress"
        style={{ scaleX: scrollYProgress }}
        aria-hidden="true"
      />

      <AppDialog
        open={menuOpen}
        onOpenChange={setMenuOpen}
        title={ui.menuTitle}
        ui={ui}
        className="mobile-menu"
      >
        <div className="mobile-menu__brand">
          <BrandMark size={20} />
          <span>agentcc / source notes</span>
        </div>
        <nav className="mobile-menu__nav" aria-label={ui.tocLabel}>
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={activeSection === section.id ? "is-active" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <span>{section.header.index}</span>
              {section.label}
            </a>
          ))}
        </nav>
        <div className="mobile-menu__footer">
          <LocaleToggle inDialog />
        </div>
      </AppDialog>
    </header>
  );
}
