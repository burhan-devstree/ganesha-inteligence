import type { Metadata } from "next";
import { HowItWorks } from "@/components/pages/HowItWorks";

export const metadata: Metadata = { title: "How the data gets in" };

export default function Page() {
  return <HowItWorks />;
}
