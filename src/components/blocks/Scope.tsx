import { pointsOf } from "@/content/requirement";
import { Covers } from "@/components/ui/Covers";
import { SectionHead } from "@/components/ui/SectionHead";
import { StatusChip, type Status } from "@/components/ui/StatusChip";
import type { IconName } from "@/components/ui/Icon";

const GROUPS: { label: string; status: Status; icon: IconName; ids: string[] }[] = [
  { label: "In Phase 1", status: "good", icon: "check", ids: ["13:1", "13:2"] },
  { label: "Depends on discovery", status: "warn", icon: "clock", ids: ["13:3", "13:4", "13:5"] },
  { label: "Phase 2", status: "info", icon: "arrowRight", ids: ["13:6"] },
  { label: "Not included", status: "neutral", icon: "x", ids: ["13:7"] },
  { label: "Agreed after discovery", status: "neutral", icon: "calendar", ids: ["13:8"] },
];

export function Scope() {
  const text = Object.fromEntries(pointsOf("13").map((p) => [p.id, p.text]));
  return (
    <section id="scope" data-field="paper" className="section-pad">
      <div className="wrap grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHead title="Scope, assumptions and boundaries" clauses={["13"]}>
            What is in, what waits, and what this proposal does not touch.
          </SectionHead>
        </div>
        <ul className="border-t border-[var(--rule)] lg:col-span-8">
          {GROUPS.flatMap((g) =>
            g.ids.map((id) => (
              <Covers
                key={id}
                ids={[id]}
                as="li"
                dim={false}
                className="grid items-start gap-x-6 gap-y-2 border-b border-[var(--rule)] py-4 sm:grid-cols-[12.5rem_minmax(0,1fr)]"
              >
                <StatusChip status={g.status} icon={g.icon} className="justify-self-start">
                  {g.label}
                </StatusChip>
                <p className="text-[1.1rem] leading-snug text-[var(--fg)]">{text[id]}</p>
              </Covers>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
