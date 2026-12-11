import type { Metadata } from "next";
import { ControlRoom } from "@/components/breakdowns/ControlRoom";

export const metadata: Metadata = {
  title: "Maintenance control room",
  description: "Live breakdowns, department response and the month's downtime history, in one view for the plant head.",
};

export default function Page() {
  return <ControlRoom />;
}
