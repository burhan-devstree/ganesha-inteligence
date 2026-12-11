import type { Metadata } from "next";
import { AccessPage } from "@/components/pages/AccessPage";

export const metadata: Metadata = { title: "Who sees what" };

export default function Page() {
  return <AccessPage />;
}
