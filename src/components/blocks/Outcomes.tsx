import { ButtonLink } from "@/components/ui/Button";
import { Covers } from "@/components/ui/Covers";
import { Icon, type IconName } from "@/components/ui/Icon";
import { SectionHead } from "@/components/ui/SectionHead";

const GAINS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "eye",
    title: "Management visibility",
    body: "Directors open one screen each morning in place of several ERP reports.",
  },
  {
    icon: "trend",
    title: "Operational efficiency",
    body: "Yield, utilisation and losses are visible for each line, every day.",
  },
  {
    icon: "users",
    title: "Departmental accountability",
    body: "Every breakdown has a clock, a response time for each department and a record.",
  },
  {
    icon: "check",
    title: "Business decision making",
    body: "Sales commit against stock that is free, and inventory is managed by its age.",
  },
];

export function Outcomes() {
  return (
    <section id="outcomes" data-field="bottle" className="section-pad">
      <div className="wrap">
        <SectionHead title="What the business gains from Phase 1" clauses={["14"]} wide>
          One digital ecosystem, proven on PET Chips before it reaches the rest of the group.
        </SectionHead>

        <Covers ids={["14:1"]} dim={false} className="mt-[clamp(40px,5vw,72px)]">
          <ul className="grid border-t border-[var(--rule)] md:grid-cols-2">
            {GAINS.map((g, i) => (
              <li
                key={g.title}
                className={
                  "flex gap-4 border-b border-[var(--rule)] py-6 md:py-8 " +
                  (i % 2 === 0 ? "md:border-r md:pr-10" : "md:pl-10")
                }
              >
                <Icon name={g.icon} size={24} className="mt-1 shrink-0 text-mint" />
                <div>
                  <h3 className="t-h3">{g.title}</h3>
                  <p className="mt-2 max-w-[42ch] text-[1.1rem] leading-relaxed text-[var(--fg-2)]">{g.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Covers>

        <Covers ids={["14:2"]} dim={false} className="mt-10">
          <ol className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
            {["Start with PET Chips at one plant", "Validate it with the business", "Extend it plant by plant"].map(
              (step, i, all) => (
                <li key={step} className="flex items-center gap-3 md:gap-4">
                  <span className="rounded-full border border-[var(--rule)] px-4 py-2 font-medium">{step}</span>
                  {i < all.length - 1 ? (
                    <Icon name="arrowRight" size={18} className="hidden shrink-0 text-[var(--fg-3)] md:block" />
                  ) : null}
                </li>
              ),
            )}
          </ol>
        </Covers>

        <div className="mt-[clamp(56px,8vw,120px)] grid items-end gap-8 border-t border-[var(--rule)] pt-10 lg:grid-cols-12">
          <p className="t-h2 max-w-[20ch] lg:col-span-8">
            The next step is Stage 1: discovery with your teams.
          </p>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <ButtonLink href="#discovery" icon="arrowRight">
              Start discovery
            </ButtonLink>
            <ButtonLink href="/coverage" variant="outline">
              Check the requirement list
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
