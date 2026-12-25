import { interpolate } from "@/content";
import { useLocale } from "@/lib/locale";
import type { SectionId } from "@/lib/sections";
import { BrandMark } from "./BrandMark";

export function Footer() {
  const { content } = useLocale();
  const { footer, ui } = content;
  const links = content.topNav as SectionId[];

  return (
    <footer className="site-footer">
      <div className="site-footer__inner container">
        <div className="site-footer__brand">
          <a href="#top" className="brand brand--footer">
            <BrandMark size={24} />
            <span className="brand__name">agentcc</span>
            <span className="brand__tail">/ source notes</span>
            <span className="sr-only"> — {ui.homeLabel}</span>
          </a>
          <p className="site-footer__statement">{footer.statement}</p>
          <p className="site-footer__baseline">{interpolate(footer.builtLine)}</p>
        </div>
        <div className="site-footer__links">
          <p className="site-footer__label">{ui.footerLinks}</p>
          {links.map((id) => (
            <a key={id} href={`#${id}`}>
              {content.nav[id]}
            </a>
          ))}
        </div>
      </div>
      <div className="site-footer__bottom container">
        <span>{footer.sourceLine}</span>
        <span>{ui.footerIndependent}</span>
        <span>{ui.footerLicense}</span>
        <a href="#top">{ui.homeLabel} ↑</a>
      </div>
    </footer>
  );
}
