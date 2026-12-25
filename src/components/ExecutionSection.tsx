import { useLocale } from "@/lib/locale";
import { PlanPipeline } from "./PlanPipeline";
import { ScenarioLab } from "./ScenarioLab";
import { SectionShell } from "./SectionShell";

export function ExecutionSection() {
  const { content } = useLocale();
  return (
    <SectionShell id="execution" header={content.execution.header}>
      <ScenarioLab />
      <PlanPipeline />
    </SectionShell>
  );
}
