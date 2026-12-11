import type { Metadata } from "next";
import { Plan } from "@/components/pages/Plan";

export const metadata: Metadata = { title: "How we get there" };

export default function Page() {
  return <Plan />;
}
