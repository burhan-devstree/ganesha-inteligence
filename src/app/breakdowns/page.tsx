import type { Metadata } from "next";
import { BreakdownStory } from "@/components/breakdowns/BreakdownStory";

export const metadata: Metadata = {
  title: "A breakdown, start to finish",
  description: "How a breakdown is reported, answered, repaired, checked and closed, with the downtime clock running throughout.",
};

export default function Page() {
  return <BreakdownStory />;
}
