/**
 * What Ganesha Ecosphere says about itself, taken from its public website.
 * Read on 11 December 2026. Wording is paraphrased unless it sits in quotes.
 * Verify against the live site before this page is sent to the client: some
 * figures differ between pages of the site (capacity and plant count), so this
 * file uses only statements that appear once and unambiguously.
 */

import type { DashId } from "./roles";

export const CLIENT = {
  name: "Ganesha Ecosphere Limited",
  short: "Ganesha Ecosphere",
  site: "ganeshaecosphere.com",
  readOn: "11 December 2026",
} as const;

export type Published = {
  id: string;
  /** what the client has published */
  said: string;
  /** the page of their site it comes from */
  source: string;
  /** what the platform does about it */
  answer: string;
  link: { label: string; href: string; dash?: DashId; point?: string };
};

export const PUBLISHED: Published[] = [
  {
    id: "scale",
    said: "A vision to recycle every PET bottle thrown into waste, with 2027 set as the year to recycle 30% of India's PET bottle waste.",
    source: "About us, Our journey",
    answer:
      "Growth on that scale means more lines and more plants to watch. Phase 1 covers five lines at one plant, and the same platform takes on each plant after it.",
    link: { label: "See how it grows", href: "/growth" },
  },
  {
    id: "gorewise",
    said: "Go Rewise launched in 2022 with 40,000 TPA of capacity. Phase 2 takes it to 1,00,000 TPA in 2025.",
    source: "Our journey",
    answer:
      "Phase 1 sits in the PET Chips business: output against installed capacity, utilisation, yield and grade mix for each line, every day.",
    link: { label: "Open production and yield", href: "/dashboards/production" },
  },
  {
    id: "trace",
    said: "“Full Traceability” is a Go Rewise promise, and governance commits to auditable, end to end traceability of recycled materials and supply chains.",
    source: "Go Rewise, Sustainability",
    answer:
      "Stock is held lot by lot. A contract, its invoices and its trucks are one record. Every user action is written to an audit record.",
    link: { label: "Open the lot register", href: "/dashboards/inventory" },
  },
  {
    id: "foodgrade",
    said: "Food grade rPET chips, certified by USFDA, EFSA and FSSAI.",
    source: "rPET chips and resins",
    answer:
      "Grade 1, Grade 2 and reprocessed quantities by line, with lots on hold, in Phase 1. Quality parameters and rejection reasons follow in Phase 2.",
    link: { label: "See the Phase 2 quality module", href: "/growth" },
  },
  {
    id: "integrity",
    said: "Integrity and transparency, as a core value.",
    source: "About us",
    answer:
      "Each role sees its own data and prices stay restricted. During a breakdown, every department's response time is recorded with a photograph and a timestamp.",
    link: { label: "See who sees what", href: "/access" },
  },
  {
    id: "presence",
    said: "Plants at Kanpur, Rudrapur, Bilaspur and Temra, and Warangal in India, and at Ramgram in Nepal.",
    source: "Our presence",
    answer:
      "One group view, with production and cost compared across locations. The brief adds Nigeria as the next country.",
    link: { label: "See the group view", href: "/growth" },
  },
];

/** Locations as published on "Our presence". Nigeria comes from the brief. */
export const LOCATIONS = {
  india: ["Kanpur", "Rudrapur", "Bilaspur and Temra", "Warangal"],
  nepal: ["Ramgram"],
  nigeria: ["Upcoming"],
} as const;
