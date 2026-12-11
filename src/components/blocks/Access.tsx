"use client";

import { MODULES, ROLES, ROLE_BY_ID, type Access as Level, type RoleId } from "@/content/roles";
import { useDemo } from "@/lib/demo";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Covers } from "@/components/ui/Covers";
import { Icon } from "@/components/ui/Icon";
import { SectionHead } from "@/components/ui/SectionHead";

const COLUMN: Record<RoleId, string> = {
  leadership: "Directors, CEO",
  finance: "CFO, finance",
  plantHead: "Plant head",
  production: "Production",
  sales: "Sales",
  maintenance: "HODs, maintenance",
  admin: "Administrator",
};

const WORD: Record<Level, string> = { full: "Full", limited: "Limited", none: "No access" };

function Glyph({ level, strong }: { level: Level; strong: boolean }) {
  if (level === "full")
    return (
      <span
        className={
          "grid size-5 place-items-center rounded-full " +
          (strong ? "bg-[var(--color-pet)] text-white" : "bg-[color-mix(in_oklab,var(--color-pet)_22%,transparent)] text-[var(--color-pet)]")
        }
      >
        <Icon name="check" size={12} strokeWidth={2.8} />
      </span>
    );
  if (level === "limited")
    return (
      <span
        className={
          "grid size-5 place-items-center rounded-full border-2 " +
          (strong ? "border-[var(--color-pet)]" : "border-[color-mix(in_oklab,var(--color-pet)_45%,transparent)]")
        }
      >
        <span className={"size-1.5 rounded-full " + (strong ? "bg-[var(--color-pet)]" : "bg-[color-mix(in_oklab,var(--color-pet)_55%,transparent)]")} />
      </span>
    );
  return <span className="block h-0.5 w-3 rounded-full bg-line" />;
}

export function Access() {
  const { role, setRole } = useDemo();
  const router = useRouter();
  const current = ROLE_BY_ID[role];

  return (
    <section id="matrix" data-field="paper" className="section-pad">
      <div className="wrap">
        <Covers ids={["5:1"]} dim={false}>
          <SectionHead title="The full access matrix">
            Access follows responsibility, department and manufacturing location. Pick a
            role to see what it opens. The same choice changes every dashboard on this site.
          </SectionHead>
        </Covers>

        <div className="mt-[clamp(40px,5vw,72px)] grid gap-10 xl:grid-cols-12 xl:gap-8">
          {/* the seven roles, in the brief's words */}
          <div
            role="radiogroup"
            aria-label="Role"
            className="md:max-xl:grid md:max-xl:grid-cols-2 md:max-xl:gap-x-8 md:max-xl:[&>*:nth-child(2)]:border-t xl:col-span-4"
          >
            {ROLES.map((r) => {
              const on = r.id === role;
              return (
                <Covers key={r.id} ids={[r.point]} dim={false} className="border-b border-line first:border-t">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setRole(r.id)}
                    className={
                      "flex w-full items-start gap-3 px-3 py-3.5 text-left transition-colors duration-200 " +
                      (on ? "bg-pet-soft" : "hover:bg-[color-mix(in_oklab,var(--color-ink)_4%,transparent)]")
                    }
                  >
                    <span
                      className={
                        "mt-1 grid size-4 shrink-0 place-items-center rounded-full border-2 transition-colors " +
                        (on ? "border-[var(--color-pet)]" : "border-ink-3")
                      }
                    >
                      {on ? <span className="size-2 rounded-full bg-[var(--color-pet)]" /> : null}
                    </span>
                    <span>
                      <span className="block t-h4 text-ink">{r.name}</span>
                      {on ? <span className="mt-1 block t-small text-ink-2">{r.access}</span> : null}
                    </span>
                  </button>
                </Covers>
              );
            })}
          </div>

          {/* the matrix */}
          <div className="xl:col-span-8">
            <div className="overflow-hidden rounded-[20px] border border-line bg-card">
              {/* wide: every role side by side */}
              <div className="hidden md:block">
                <div className="grid grid-cols-[minmax(170px,1.7fr)_repeat(7,minmax(0,1fr))] border-b border-line-2">
                  <div className="px-4 py-3 t-micro text-ink-3">Screen or action</div>
                  {ROLES.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      aria-pressed={r.id === role}
                      className={
                        "px-1.5 py-3 text-center t-micro leading-tight transition-colors " +
                        (r.id === role ? "bg-pet-soft font-semibold text-ink" : "text-ink-3 hover:text-ink")
                      }
                    >
                      {COLUMN[r.id]}
                    </button>
                  ))}
                </div>
                {MODULES.map((m) => (
                  <div
                    key={m.id}
                    className="grid grid-cols-[minmax(170px,1.7fr)_repeat(7,minmax(0,1fr))] border-b border-line-2 last:border-b-0"
                  >
                    <div className="px-4 py-2.5 t-small text-ink">{m.name}</div>
                    {ROLES.map((r) => {
                      const level = r.matrix[m.id];
                      const on = r.id === role;
                      return (
                        <div
                          key={r.id}
                          title={`${r.short}: ${WORD[level]}`}
                          className={
                            "flex flex-col items-center justify-center gap-0.5 py-2 transition-colors " +
                            (on ? "bg-pet-soft" : "")
                          }
                        >
                          <Glyph level={level} strong={on} />
                          {on ? (
                            <span className="t-micro text-ink-2">{WORD[level]}</span>
                          ) : (
                            <span className="sr-only">{WORD[level]}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* narrow: the selected role only */}
              <ul className="md:hidden">
                {MODULES.map((m) => {
                  const level = current.matrix[m.id];
                  return (
                    <li key={m.id} className="flex items-center justify-between gap-4 border-b border-line-2 px-4 py-3 last:border-b-0">
                      <span className="t-small text-ink">{m.name}</span>
                      <span className="flex shrink-0 items-center gap-2 t-micro text-ink-2">
                        <Glyph level={level} strong />
                        {WORD[level]}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
              <div className="max-w-[52ch]">
                <p className="t-h4 text-ink">{current.short}</p>
                {current.limitNote ? <p className="mt-1 t-small text-ink-2">{current.limitNote}</p> : null}
                <Covers ids={["5:9"]} dim={false} className="mt-3 flex items-start gap-2 t-small text-ink-3">
                  <Icon name="info" size={15} className="mt-0.5 shrink-0" />
                  <p>
                    This matrix is indicative. The final access permission matrix is defined with
                    you during discovery.
                  </p>
                </Covers>
              </div>
              <Button
                icon="arrowRight"
                onClick={() => router.push("/dashboards")}
                disabled={role === "maintenance" || role === "admin"}
                title={
                  role === "maintenance" || role === "admin"
                    ? "This role does not open the business dashboards"
                    : undefined
                }
              >
                Open the dashboards as this role
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
