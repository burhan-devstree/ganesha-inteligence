import { BreakdownTabs } from "@/components/breakdowns/BreakdownTabs";

export default function BreakdownsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt-[var(--nav-h)] [--hero-top:0px] [--hero-pad:clamp(36px,4.5vw,64px)] [--sub-h:56px]">
      <BreakdownTabs />
      {children}
    </div>
  );
}
