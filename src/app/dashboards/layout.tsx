import { ConsoleShell } from "@/components/console/Shell";

export default function DashboardsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="in-dash pt-[var(--nav-h)] [--hero-top:0px] [--hero-pad:clamp(36px,4.5vw,64px)] [--sub-h:105px] [--screen-pad:clamp(40px,4.5vw,72px)] lg:[--sub-h:57px]">
      <ConsoleShell>{children}</ConsoleShell>
    </div>
  );
}
