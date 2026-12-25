import type { SectionHeader, SiteCopy } from "@/content/types";
import { SECTION_IDS } from "@/content/graphs";

export type SectionId = (typeof SECTION_IDS)[number];

export interface SectionDescriptor {
  id: SectionId;
  label: string;
  header: SectionHeader;
}

export function getSections(content: SiteCopy): SectionDescriptor[] {
  return SECTION_IDS.map((id) => ({
    id,
    label: content.nav[id],
    header: content[id].header,
  }));
}
