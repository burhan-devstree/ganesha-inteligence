import type { Metadata } from "next";
import { Production } from "@/components/dash/pages/Production";

export const metadata: Metadata = { title: "Production and yield" };

export default function Page() {
  return <Production />;
}
