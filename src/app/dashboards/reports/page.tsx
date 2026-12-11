import type { Metadata } from "next";
import { Reports } from "@/components/dash/pages/Reports";

export const metadata: Metadata = { title: "Reports and export" };

export default function Page() {
  return <Reports />;
}
