import type { Metadata } from "next";
import { Dispatch } from "@/components/dash/pages/Dispatch";

export const metadata: Metadata = { title: "Dispatch and logistics" };

export default function Page() {
  return <Dispatch />;
}
