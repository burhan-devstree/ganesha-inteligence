import type { Metadata } from "next";
import { Growth } from "@/components/pages/Growth";

export const metadata: Metadata = { title: "Built to grow" };

export default function Page() {
  return <Growth />;
}
