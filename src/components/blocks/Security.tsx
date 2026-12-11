import { Covers } from "@/components/ui/Covers";
import { Icon, type IconName } from "@/components/ui/Icon";
import { SectionHead } from "@/components/ui/SectionHead";

type Row = { id: string; icon: IconName; title: string; body: string };

const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: "Who gets in, and to what",
    rows: [
      {
        id: "10:1",
        icon: "user",
        title: "Secure user authentication",
        body: "Every user signs in with their own account. The sign in method is agreed with your IT team.",
      },
      {
        id: "10:2",
        icon: "users",
        title: "Role based access control",
        body: "Screens and actions follow the role, as in the access matrix above.",
      },
      {
        id: "10:3",
        icon: "factory",
        title: "Department and location restrictions",
        body: "A user sees the plants, lines and departments assigned to them, and no others.",
      },
      {
        id: "10:4",
        icon: "lock",
        title: "Restricted pricing and commercial information",
        body: "Contract prices, spot prices and rupee values open only for authorised roles.",
      },
    ],
  },
  {
    title: "How data is connected and kept",
    rows: [
      {
        id: "10:5",
        icon: "database",
        title: "Secure ERP and machinery data integration",
        body: "Read only connections to Dynamics 365 and to the machine network, kept apart from control logic.",
      },
      {
        id: "10:7",
        icon: "camera",
        title: "Secure storage of maintenance evidence",
        body: "Arrival photographs and repair videos are stored with their incident and open only to permitted roles.",
      },
      {
        id: "10:8",
        icon: "calendar",
        title: "Configurable data retention policies",
        body: "How long records and evidence are kept is a setting your administrator controls.",
      },
      {
        id: "10:10",
        icon: "reset",
        title: "Data backup and recovery provisions",
        body: "Scheduled backups and a documented restore procedure, to the targets your IT team sets.",
      },
    ],
  },
  {
    title: "What is recorded, and how it grows",
    rows: [
      {
        id: "10:6",
        icon: "history",
        title: "User activity and operational audit records",
        body: "Who viewed, exported, acknowledged or approved what, and when.",
      },
      {
        id: "10:9",
        icon: "layers",
        title: "Scalable architecture",
        body: "New plants, lines and business divisions are added as configuration on the same platform.",
      },
    ],
  },
];

const AUDIT = [
  { t: "09:12", who: "Sales manager", what: "Viewed contract position, Customer C" },
  { t: "09:14", who: "CFO", what: "Exported sales and contract report" },
  { t: "10:02", who: "Mechanical HOD", what: "Confirmed arrival with photo, BD-2612-0031" },
  { t: "10:41", who: "Production shift supervisor", what: "Approved closure, BD-2612-0031" },
];

export function Security() {
  return (
    <section id="security" data-field="paper-2" className="section-pad">
      <div className="wrap grid gap-x-10 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+40px)]">
            <SectionHead title="Security and room to grow" clauses={["10"]}>
              Ten provisions from the brief, in plain terms.
            </SectionHead>
            <Covers ids={["10:11"]} dim={false} className="mt-8 flex items-start gap-2.5 t-small text-[var(--fg-2)]">
              <Icon name="info" size={16} className="mt-0.5 shrink-0 text-[var(--fg-3)]" />
              <p>
                Hosting, security and infrastructure details are finalised with the Ganesha
                Ecosphere IT team.
              </p>
            </Covers>
          </div>
        </div>

        <div className="lg:col-span-8">
          {GROUPS.map((g) => (
            <div key={g.title} className="mb-10 last:mb-0">
              <h3 className="t-h4 text-[var(--fg-3)]">{g.title}</h3>
              <ul className="mt-3 border-t border-[var(--rule)]">
                {g.rows.map((r) => (
                  <Covers
                    key={r.id}
                    ids={[r.id]}
                    as="li"
                    dim={false}
                    className="grid items-baseline gap-x-6 gap-y-1 border-b border-[var(--rule)] py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]"
                  >
                    <p className="flex items-start gap-3 text-[1.1rem] leading-snug font-medium text-[var(--fg)]">
                      <Icon name={r.icon} size={18} className="mt-1 shrink-0 text-[var(--color-pet)]" />
                      {r.title}
                    </p>
                    <p className="t-small text-[var(--fg-2)] md:pl-0">{r.body}</p>
                  </Covers>
                ))}
              </ul>

              {g.rows.some((r) => r.id === "10:6") ? (
                <div className="mt-5 overflow-hidden rounded-[20px] border border-[var(--rule)] bg-card">
                  <p className="border-b border-line-2 px-5 py-3 t-micro text-ink-3">
                    Audit record, sample entries
                  </p>
                  <ul>
                    {AUDIT.map((a) => (
                      <li
                        key={a.t + a.who}
                        className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 border-b border-line-2 px-5 py-2.5 last:border-b-0 sm:grid-cols-[3.5rem_13rem_minmax(0,1fr)]"
                      >
                        <span className="t-small t-num text-ink-3">{a.t}</span>
                        <span className="t-small font-medium text-ink">{a.who}</span>
                        <span className="col-start-2 t-small text-ink-2 sm:col-start-3">{a.what}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
