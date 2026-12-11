import type { Metadata } from "next";
import { Sales } from "@/components/dash/pages/Sales";

export const metadata: Metadata = { title: "Sales performance" };

export default function Page() {
  return <Sales />;
}
