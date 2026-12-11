import type { Metadata } from "next";
import { Setup } from "@/components/pages/Setup";

export const metadata: Metadata = { title: "Setting up a plant" };

export default function Page() {
  return <Setup />;
}
