import type { Metadata } from "next";
import { Inventory } from "@/components/dash/pages/Inventory";

export const metadata: Metadata = { title: "Inventory" };

export default function Page() {
  return <Inventory />;
}
