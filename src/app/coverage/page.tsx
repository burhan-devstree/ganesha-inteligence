import type { Metadata } from "next";
import { CoverageIndex } from "@/components/blocks/CoverageIndex";

export const metadata: Metadata = { title: "Requirement checklist" };

export default function Page() {
  return <CoverageIndex />;
}
