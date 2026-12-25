import type { ReactNode } from "react";
import type { SectionHeader } from "@/content/types";
import { InlineText } from "./InlineText";

export function SectionShell({
  id,
  header,
  children,
}: {
  id: string;
  header: SectionHeader;
  children: ReactNode;
}) {
  return (
    <section id={id} className="chapter" aria-labelledby={`${id}-title`}>
      <header className="chapter-head">
        <div className="chapter-head__meta">
          <span className="chapter-head__number">{header.index}</span>
          <span className="chapter-head__kicker">{header.kicker}</span>
        </div>
        <h2 id={`${id}-title`} className="chapter-head__title">
          {header.title}
        </h2>
        <p className="chapter-head__lede">
          <InlineText text={header.lede} />
        </p>
      </header>
      {children}
    </section>
  );
}
