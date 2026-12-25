import { useEffect } from "react";
import { SECTION_IDS } from "@/content/graphs";
import { useActiveSection } from "@/lib/hooks";
import { useLocale } from "@/lib/locale";
import { ArchitectureSection } from "@/components/ArchitectureSection";
import { BoundariesSection } from "@/components/BoundariesSection";
import { ChapterRail } from "@/components/ChapterRail";
import { CollaborationSection } from "@/components/CollaborationSection";
import { EvidenceSection } from "@/components/EvidenceSection";
import { ExecutionSection } from "@/components/ExecutionSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ModelsSection } from "@/components/ModelsSection";
import { OverviewSection } from "@/components/OverviewSection";
import { RunSection } from "@/components/RunSection";
import { StateSection } from "@/components/StateSection";

export default function App() {
  const { content } = useLocale();
  const activeSection = useActiveSection(SECTION_IDS);

  useEffect(() => {
    if (!window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const element = document.getElementById(id);
    if (!element) return;
    const frame = window.requestAnimationFrame(() => element.scrollIntoView());
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        {content.ui.skipToContent}
      </a>
      <Header activeSection={activeSection} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <div className="reading-grid container">
          <ChapterRail activeSection={activeSection} />
          <div className="reading-flow">
            <OverviewSection />
            <ArchitectureSection />
            <ExecutionSection />
            <CollaborationSection />
            <StateSection />
            <BoundariesSection />
            <ModelsSection />
            <EvidenceSection />
            <RunSection />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
