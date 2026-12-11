import type { Metadata } from "next";
import { Executive } from "@/components/dash/pages/Executive";

export const metadata: Metadata = { title: "Executive daily MIS" };

export default function Page() {
  return <Executive />;
}
