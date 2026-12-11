import type { Metadata } from "next";
import { Contracts } from "@/components/dash/pages/Contracts";

export const metadata: Metadata = { title: "Contracts and free stock" };

export default function Page() {
  return <Contracts />;
}
