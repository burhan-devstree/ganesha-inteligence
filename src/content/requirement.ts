/**
 * Structured copy of docs/requirement.md.
 * Every bullet and every binding statement of the lead's brief is one Point.
 * The page renders its "covers" lists and the coverage index from this file,
 * so a point that is not shown somewhere on the page is visible as a gap.
 *
 * Point ids: "<clause>:<n>", e.g. "3.1:4". Numbering runs through a clause
 * across its groups, in the order of the brief.
 */

export type Point = {
  id: string;
  text: string;
  /** A sentence of the brief that is not a bullet but still binds the scope. */
  statement?: boolean;
};

export type Group = { title?: string; points: Point[] };

export type Clause = {
  id: string;
  title: string;
  /** id of the page section that demonstrates this clause */
  anchor: string;
  summary?: string;
  groups: Group[];
};

type Raw = string | { s: string };

function build(
  id: string,
  title: string,
  anchor: string,
  groups: { title?: string; points: Raw[] }[],
  summary?: string,
): Clause {
  let n = 0;
  return {
    id,
    title,
    anchor,
    summary,
    groups: groups.map((g) => ({
      title: g.title,
      points: g.points.map((p) => {
        n += 1;
        return typeof p === "string"
          ? { id: `${id}:${n}`, text: p }
          : { id: `${id}:${n}`, text: p.s, statement: true };
      }),
    })),
  };
}

export const CLAUSES: Clause[] = [
  build("1", "Project overview", "overview", [
    {
      points: [
        {
          s: "A centralised digital platform with visibility into manufacturing, production, sales, inventory, supply chain and maintenance across divisions and locations.",
        },
        {
          s: "Consolidates information from Microsoft Dynamics 365, manufacturing systems and machinery into one management platform, for operations across India, Nepal and Nigeria.",
        },
        { s: "The initial implementation focuses on the PET Chips business at a single manufacturing location." },
        { s: "After successful implementation and business validation, the platform extends gradually to other divisions and locations." },
      ],
    },
  ]),
  build("2", "Project objectives", "overview", [
    {
      points: [
        "Establish a single source of operational and business intelligence.",
        "Provide management with a consolidated daily MIS dashboard.",
        "Reduce dependency on manual reporting and individual ERP reports.",
        "Improve visibility into production efficiency, capacity utilisation and material losses.",
        "Prevent sales overcommitments through accurate inventory and contract visibility.",
        "Optimise inventory management and reduce ageing stock.",
        "Improve coordination and accountability across manufacturing departments.",
        "Reduce machinery downtime through structured maintenance workflows.",
        "Establish a scalable digital foundation for future manufacturing expansion.",
      ],
    },
  ]),
  build("3", "Phase 1: PET Chips business intelligence platform", "dashboards", [
    {
      points: [
        { s: "An integrated management dashboard for the PET Chips division, covering five production lines at the selected manufacturing location." },
      ],
    },
  ]),
  build(
    "3.1",
    "Executive management summary dashboard",
    "dashboards",
    [
      {
        title: "Key functionalities",
        points: [
          "Previous day net production.",
          "Overall production yield percentage.",
          "Daily and monthly production performance.",
          "Total dispatch quantity and financial value.",
          "Dispatch value in INR and crores.",
          "Current plant inventory position.",
          "Raw material and finished goods availability.",
          "Total contracted sales quantity.",
          "Lifted and outstanding contract quantities.",
          "Available uncommitted quantity for sales.",
          "Contract pricing versus spot pricing.",
          "Overall business performance indicators.",
          "Historical performance and comparative analysis.",
          "Daily management MIS summary.",
          { s: "Authorised management users reach essential business information without navigating multiple reports in the ERP." },
        ],
      },
    ],
    "For promoters, directors, CEO, CFO and senior management: the whole PET Chips business on one screen.",
  ),
  build(
    "3.2",
    "Production and yield intelligence dashboard",
    "dashboards",
    [
      {
        title: "Production monitoring",
        points: [
          "Individual monitoring of five PET Chips production lines.",
          "Daily and monthly production quantities.",
          "Production output by manufacturing line.",
          "Predefined production capacity for each line.",
          "Actual production versus installed capacity.",
          "Line utilisation percentage.",
          "Material consumption by production line.",
          "Flakes and chips consumption analysis.",
        ],
      },
      {
        title: "Yield and loss analysis",
        points: [
          "Daily and monthly production yield percentages.",
          "Individual line yield performance.",
          "Identification of production and material losses.",
          "Reprocessing quantities.",
          "Input material versus finished output comparison.",
          "Production efficiency comparison across manufacturing lines.",
        ],
      },
      {
        title: "Grade mix analysis",
        points: [
          "Grade 1 production quantity.",
          "Grade 2 production quantity.",
          "Reprocessed material quantity.",
          "Grade wise production distribution.",
          "Grade mix percentage by production line.",
          "Historical grade mix and production trends.",
        ],
      },
    ],
    "For plant heads, production managers, HODs and shift supervisors: efficiency and performance, line by line.",
  ),
  build(
    "3.3",
    "Sales and contract intelligence dashboard",
    "dashboards",
    [
      {
        title: "Contract management visibility",
        points: [
          "Total contracted quantities.",
          "Customer wise contracted quantities.",
          "Lifted or dispatched quantities against contracts.",
          "Outstanding and open contract quantities.",
          "Contract fulfilment status.",
          "Remaining customer commitments.",
          "Monthly available quantity for additional sales.",
          "Visibility into committed and uncommitted inventory.",
        ],
      },
      {
        title: "Sales and pricing intelligence",
        points: [
          "Daily and monthly sales performance.",
          "Product wise sales quantity and value.",
          "Customer wise sales performance.",
          "Identification of regular and high value customers.",
          "Contract pricing information.",
          "Spot pricing information.",
          "Contract price versus spot price comparison.",
          "Historical pricing trends, subject to data availability.",
          "Restricted access to sensitive commercial information.",
          { s: "Sales teams commit against available stock and existing contracts, reducing overcommitment and delayed deliveries." },
        ],
      },
    ],
    "For management, product managers and sales teams: commitments, available stock and sales performance together.",
  ),
  build(
    "3.4",
    "Dispatch and logistics dashboard",
    "dashboards",
    [
      {
        title: "Key functionalities",
        points: [
          "Daily and monthly dispatch quantities.",
          "Customer wise dispatch information.",
          "Product and grade wise dispatches.",
          "State wise and region wise dispatch analysis.",
          "Dispatch quantities in kilograms and metric tonnes.",
          "Dispatch value in INR and crores.",
          "Associated invoice information.",
          "Truck and transportation details.",
          "Freight information.",
          "Historical dispatch performance.",
          "Integrated visibility of sales contracts, invoices and dispatch records.",
        ],
      },
    ],
    "Dispatch activity, customer deliveries and logistics in one view.",
  ),
  build(
    "3.5",
    "Inventory intelligence dashboard",
    "dashboards",
    [
      {
        title: "Finished goods inventory",
        points: [
          "Current finished goods stock.",
          "Production line wise inventory.",
          "Grade wise inventory.",
          "Lot wise stock information.",
          "Available and committed inventory.",
          "Uncommitted stock available for sales.",
          "Material lots currently on hold.",
        ],
      },
      {
        title: "Inventory ageing and movement",
        points: [
          "Stock ageing analysis.",
          "Ageing classification based on agreed business rules.",
          "Identification of moving and slow moving inventory.",
          "Identification of ageing and nonmoving stock.",
          "Inventory movement trends.",
          "Inventory valuation, subject to available ERP information.",
        ],
      },
      {
        title: "Raw material inventory",
        points: [
          "Current raw material stock.",
          "Material availability by category.",
          "Raw material consumption trends.",
          "Estimated days of production coverage.",
          "Raw material stock position against production requirements.",
          { s: "Supports production planning, inventory utilisation and sales decisions, and helps minimise storage cost and material degradation." },
        ],
      },
    ],
    "Material availability, stock movement and ageing.",
  ),
  build(
    "3.6",
    "Reports and analytics",
    "dashboards",
    [
      {
        title: "Reports",
        points: [
          "Daily management MIS reports.",
          "Daily and monthly production reports.",
          "Yield and production efficiency reports.",
          "Sales and contract position reports.",
          "Dispatch and logistics reports.",
          "Inventory ageing reports.",
          "Raw material coverage reports.",
        ],
      },
      {
        title: "Filters, drill-down and export",
        points: [
          "Date range based filtering.",
          "Manufacturing line based filtering.",
          "Product and grade based filtering.",
          "Customer and geographical filtering.",
          "Detailed data exploration from summary dashboards.",
          "Excel and PDF report export, subject to final confirmation.",
        ],
      },
    ],
    "Every dashboard as a report, filtered and exported.",
  ),
  build("4", "Smart maintenance and breakdown management system", "maintenance", [
    {
      points: [
        { s: "A dedicated module for breakdown reporting, departmental communication, maintenance activities and downtime accountability." },
        { s: "Plant heads get centralised visibility into breakdown incidents and the performance of responsible departments." },
      ],
    },
  ]),
  build("4.1", "Machinery and department configuration", "maintenance", [
    {
      points: [
        "Manufacturing plant configuration.",
        "Production line configuration.",
        "Machinery and equipment registration.",
        "Machinery identification and categorisation.",
        "Department configuration.",
        "Responsible personnel assignment.",
        "Department wise notification configuration.",
        "Breakdown response time configuration.",
      ],
    },
  ]),
  build("4.2", "Breakdown detection and incident management", "maintenance", [
    {
      points: [
        "Automatic breakdown detection through available machinery signals, subject to technical feasibility.",
        "Manual breakdown reporting where automatic detection is unavailable.",
        "Automatic generation of breakdown incidents.",
        "Machinery and production line identification.",
        "Breakdown occurrence date and time.",
        "Automatic initiation of the downtime timer.",
        "Notification to relevant departments and responsible personnel.",
        "Centralised visibility of active breakdown incidents.",
      ],
    },
  ]),
  build("4.3", "Department notification and response management", "maintenance", [
    {
      title: "Departments notified",
      points: [
        "Mechanical Department.",
        "Electrical Department.",
        "Production Department.",
        "Quality Department.",
        "Other applicable maintenance personnel.",
        { s: "A 15 minute response timer monitors the arrival of the required personnel at the breakdown location." },
      ],
    },
    {
      title: "Response management",
      points: [
        "Breakdown notification acknowledgement.",
        "Department wise response tracking.",
        "Personnel arrival confirmation.",
        "Photographic evidence of arrival.",
        "Arrival timestamp recording.",
        "Response time monitoring.",
        "Identification of delayed departmental responses.",
      ],
    },
  ]),
  build("4.4", "Maintenance and repair management", "maintenance", [
    {
      points: [
        "Maintenance activity initiation.",
        "Recording of identified machinery issues.",
        "Recording of repair activities.",
        "Department wise maintenance updates.",
        "Uploading photographs and videos as repair evidence.",
        "Maintenance progress tracking.",
        "Recording maintenance completion.",
        "Continuous downtime tracking throughout the repair process.",
        { s: "The downtime timer stays active even after maintenance personnel mark the repair as completed." },
      ],
    },
  ]),
  build("4.5", "Production verification and breakdown closure", "maintenance", [
    {
      points: [
        { s: "After maintenance completion, the production team verifies that the machinery is operating correctly." },
        "Production verification request.",
        "Machinery functionality confirmation.",
        "Production team approval or rejection.",
        "Additional maintenance request if the issue remains unresolved.",
        "Final breakdown closure upon production approval.",
        "Automatic termination of the downtime timer.",
        "Recording of total machinery downtime.",
        "Complete incident activity and approval history.",
      ],
    },
  ]),
  build("4.6", "Maintenance management dashboard", "maintenance", [
    {
      points: [
        "Total active breakdown incidents.",
        "Machinery currently experiencing downtime.",
        "Department wise response status.",
        "Response time compliance.",
        "Delayed responses.",
        "Maintenance activities in progress.",
        "Incidents awaiting production verification.",
        "Resolved breakdown incidents.",
        "Machinery wise breakdown history.",
        "Total and average downtime.",
        "Department wise response performance.",
        "Historical maintenance and breakdown analytics.",
      ],
    },
  ]),
  build("5", "User roles and access management", "access", [
    {
      points: [
        { s: "Controlled access based on user responsibilities, departments and manufacturing locations." },
        "Promoters, Directors and CEO: consolidated business performance, production, sales, inventory and management MIS information.",
        "CFO and Finance Management: authorised commercial information, contract pricing, spot pricing, dispatch values, inventory valuation and relevant financial indicators.",
        "Plant Heads: manufacturing performance, production lines, inventory, machinery breakdowns and departmental activities.",
        "Production Managers and Shift Supervisors: assigned production lines, production output, yield, capacity utilisation, grade mix and production verification activities.",
        "Sales and Product Managers: sales performance, customer contracts, available inventory, dispatch information and authorised pricing information.",
        "Department HODs and Maintenance Teams: assigned breakdown incidents, maintenance activities, response tracking and departmental performance.",
        "System Administrator: management of users, roles, permissions, departments, manufacturing locations and platform configurations.",
        { s: "The final access permission matrix is defined during the discovery phase." },
      ],
    },
  ]),
  build("6", "Microsoft Dynamics 365 integration", "integration", [
    {
      title: "Potential integration areas",
      points: [
        "Product and material master data.",
        "Customer master data.",
        "Production records.",
        "Sales orders and contracts.",
        "Inventory records.",
        "Warehouse information.",
        "Dispatch and shipment records.",
        "Invoice information.",
        "Pricing information.",
        "Raw material stock information.",
        "Freight and transportation information.",
        { s: "The integration approach follows the existing Dynamics 365 implementation, available APIs, data entities, reporting infrastructure and access permissions." },
        { s: "Dynamics 365 continues as the ERP. The platform is an intelligence and operational management layer on top of it." },
      ],
    },
  ]),
  build("7", "Machinery, HMI and PLC integration", "integration", [
    {
      title: "Potential data integration areas",
      points: [
        "Machinery operating status.",
        "Production line operating status.",
        "Production output.",
        "Machinery runtime.",
        "Machine stoppages.",
        "Breakdown signals.",
        "Available sensor information.",
        "Machinery downtime events.",
        { s: "In Phase 1, machinery integration is limited to the data required for the agreed PET Chips production indicators and maintenance workflows." },
        { s: "The methodology is finalised after assessing HMI systems, PLC infrastructure, OEM protocols, network connectivity and available data interfaces." },
        { s: "The platform collects data and gives visibility without modifying existing machinery control logic." },
      ],
    },
  ]),
  build("8", "Phase 2: Advanced manufacturing intelligence", "phase-2", [
    {
      points: [
        { s: "After Phase 1 is implemented and validated, the platform may extend to additional manufacturing and operational areas." },
        { s: "The detailed functional scope and technical requirements of Phase 2 are established separately, after Phase 1 is validated." },
      ],
    },
  ]),
  build("8.1", "Quality and rejection management", "phase-2", [
    {
      points: [
        "Product quality monitoring.",
        "Quality parameter analysis.",
        "Grade wise quality performance.",
        "Rejection quantity and percentage.",
        "Rejection reason analysis.",
        "Quality related production losses.",
        "Historical quality trends.",
      ],
    },
  ]),
  build("8.2", "Raw material procurement intelligence", "phase-2", [
    {
      points: [
        "Daily raw material procurement.",
        "Supplier wise procurement information.",
        "Procurement quantities.",
        "Raw material purchase pricing.",
        "Procurement cost analysis.",
        "Material availability and consumption comparison.",
      ],
    },
  ]),
  build("8.3", "Washing plant and machinery integration", "phase-2", [
    {
      points: [
        "Integration with washing plant machinery.",
        "Section wise manufacturing monitoring.",
        "Machinery and component level data collection.",
        "Available sensor data integration.",
        "Washing line production performance.",
        "Machinery runtime and downtime analysis.",
        "Material consumption and output analysis.",
        "Washing plant efficiency monitoring.",
      ],
    },
  ]),
  build("8.4", "Manufacturing cost intelligence", "phase-2", [
    {
      points: [
        "Production cost per kilogram.",
        "Raw material cost analysis.",
        "Manufacturing cost breakdown.",
        "Production line wise cost analysis.",
        "Plant wise manufacturing cost comparison.",
        "Cost efficiency and performance trends.",
      ],
    },
  ]),
  build("9", "Future enterprise expansion", "expansion", [
    {
      points: [
        "Additional PET Chips manufacturing locations.",
        "More than ten washing lines.",
        "Approximately six to seven rPET granule lines.",
        "Fibre and textile manufacturing operations.",
        "Additional manufacturing facilities across India.",
        "Nepal manufacturing operations.",
        "Upcoming Nigeria manufacturing operations.",
        "Consolidated global management dashboards.",
        "Cross location production and cost comparisons.",
        "Additional operational and business intelligence modules.",
      ],
    },
  ]),
  build("10", "Platform security and scalability", "security", [
    {
      points: [
        "Secure user authentication.",
        "Role based access control.",
        "Department and location based data restrictions.",
        "Restricted access to sensitive pricing and commercial information.",
        "Secure ERP and machinery data integration.",
        "User activity and operational audit records.",
        "Secure storage of maintenance evidence.",
        "Configurable data retention policies.",
        "Scalable architecture supporting additional manufacturing locations and business divisions.",
        "Data backup and recovery provisions.",
        { s: "Detailed security, hosting and infrastructure requirements are finalised with the Ganesha Ecosphere IT team." },
      ],
    },
  ]),
  build("11", "Proposed implementation approach", "approach", [
    {
      points: [
        "Stage 1: Discovery and requirement validation.",
        "Stage 2: Technical assessment.",
        "Stage 3: Dashboard design and prototyping.",
        "Stage 4: Platform development and integration.",
        "Stage 5: Testing and business validation.",
        "Stage 6: Pilot deployment.",
        "Stage 7: Future expansion.",
      ],
    },
  ]),
  build("12", "Information required for technical discovery", "discovery", [
    {
      points: [
        "Existing daily management MIS reports.",
        "Sample production and yield reports.",
        "Sample sales and contract position reports.",
        "Inventory and stock ageing reports.",
        "Dispatch and logistics reports.",
        "Existing Microsoft Dynamics 365 configuration and integration documentation.",
        "Manufacturing line and machinery inventory.",
        "HMI and PLC manufacturers and technical specifications.",
        "Existing machinery communication infrastructure.",
        "KPI definitions and calculation methodologies.",
        "Contract allocation and available stock calculation rules.",
        "Spot pricing data sources.",
        "Existing maintenance and breakdown reporting procedures.",
        "Departmental hierarchy and approval workflows.",
        "Expected dashboard data refresh frequency.",
        "Preferred hosting and infrastructure environment.",
      ],
    },
  ]),
  build("13", "Scope assumptions and boundaries", "scope", [
    {
      points: [
        "The initial dashboard implementation focuses on the PET Chips division at one manufacturing location.",
        "Microsoft Dynamics 365 remains the existing ERP system.",
        "The availability and accuracy of dashboard information depends on accessible source data and agreed business rules.",
        "Direct machinery integration is subject to OEM interfaces, technical accessibility and infrastructure assessment.",
        "The maintenance management system is assessed as an independent work package, with its schedule mutually agreed.",
        "Advanced quality management, procurement intelligence, comprehensive washing plant integration and manufacturing cost intelligence form part of Phase 2.",
        "ERP replacement, machinery control modifications and additional hardware procurement are not included in the preliminary scope.",
        "Final deliverables, implementation timeline and commercial investment are established after technical discovery and mutual scope approval.",
      ],
    },
  ]),
  build("14", "Expected business outcomes", "outcomes", [
    {
      points: [
        { s: "A unified digital ecosystem that improves management visibility, operational efficiency, departmental accountability and business decision making." },
        { s: "A focused PET Chips start validates the platform before it expands across manufacturing operations, as the foundation for enterprise wide manufacturing intelligence." },
      ],
    },
  ]),
];

export const CLAUSE_BY_ID: Record<string, Clause> = Object.fromEntries(
  CLAUSES.map((c) => [c.id, c]),
);

export function clause(id: string): Clause {
  const c = CLAUSE_BY_ID[id];
  if (!c) throw new Error(`Unknown clause ${id}`);
  return c;
}

export function pointsOf(...ids: string[]): Point[] {
  return ids.flatMap((id) => clause(id).groups.flatMap((g) => g.points));
}

export const ALL_POINTS: Point[] = CLAUSES.flatMap((c) =>
  c.groups.flatMap((g) => g.points),
);

export const POINT_COUNT = ALL_POINTS.length;

/** "3.1:4" -> "3.1" */
export function clauseOfPoint(pointId: string): string {
  return pointId.split(":")[0];
}
