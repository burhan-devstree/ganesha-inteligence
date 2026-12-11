import type { SVGProps } from "react";

/**
 * One authored icon set: 24px grid, 1.75 stroke, round caps and joins.
 * Icons are decorative by default; pass `title` when an icon stands alone.
 */
const PATHS = {
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  arrowDown: (
    <>
      <path d="M12 4v15" />
      <path d="m6 13 6 6 6-6" />
    </>
  ),
  arrowUpRight: (
    <>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </>
  ),
  maximize: (
    <>
      <path d="M4 9V4h5" />
      <path d="M20 9V4h-5" />
      <path d="M4 15v5h5" />
      <path d="M20 15v5h-5" />
    </>
  ),
  table: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10" />
    </>
  ),
  sidebar: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path d="M9 4.5v15" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.5v4h-4" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4 2.8 19.5h18.4L12 4Z" />
      <path d="M12 10v4.5" />
      <path d="M12 17.2v.3" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2Z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8.5h3.2L8.8 6h6.4l1.6 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13.5" r="3.3" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="6.5" width="13" height="11" rx="2" />
      <path d="m16 10.5 5-3v9l-5-3" />
    </>
  ),
  wrench: (
    <path d="M14.5 6.2a4 4 0 0 0-5.2 5.1L3.8 16.8a1.9 1.9 0 0 0 2.7 2.7l5.5-5.5a4 4 0 0 0 5.1-5.2l-2.6 2.6-2.3-.6-.6-2.3 2.9-2.3Z" />
  ),
  bolt: <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />,
  factory: (
    <>
      <path d="M3 20V10l5 3v-3l5 3V6h4l1 14" />
      <path d="M3 20h18" />
      <path d="M8 17h2" />
      <path d="M13 17h2" />
    </>
  ),
  flask: (
    <>
      <path d="M9.5 3.5h5" />
      <path d="M10.5 3.5v5.2L5 18a1.6 1.6 0 0 0 1.4 2.5h11.2A1.6 1.6 0 0 0 19 18l-5.5-9.3V3.5" />
      <path d="M8 14.5h8" />
    </>
  ),
  truck: (
    <>
      <path d="M2.5 6.5h11v10h-11z" />
      <path d="M13.5 10h4l3 3.2v3.3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  box: (
    <>
      <path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" />
      <path d="m4 7.2 8 4.3 8-4.3" />
      <path d="M12 11.5V21" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 16v-4" />
      <path d="M12 16V8" />
      <path d="M16 16v-6" />
    </>
  ),
  trend: (
    <>
      <path d="m3 16 5.5-5.5 4 4L21 6" />
      <path d="M15.5 6H21v5.5" />
    </>
  ),
  file: (
    <>
      <path d="M6 3h8l4 4v14H6V3Z" />
      <path d="M14 3v4h4" />
      <path d="M9 12.5h6" />
      <path d="M9 16h6" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11" />
      <path d="m7 10.5 5 5 5-5" />
      <path d="M5 20h14" />
    </>
  ),
  filter: <path d="M4 5.5h16l-6.2 7.3V19l-3.6-1.8v-4.4L4 5.5Z" />,
  user: (
    <>
      <circle cx="12" cy="8.2" r="3.7" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3.3" />
      <path d="M2.8 19.5a6.2 6.2 0 0 1 12.4 0" />
      <path d="M16 5.6a3.2 3.2 0 0 1 0 6" />
      <path d="M17.5 14.2a6 6 0 0 1 3.7 5.3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 5.8v5.4c0 4.3 2.8 7.9 7 9.8 4.2-1.9 7-5.5 7-9.8V5.8L12 3Z" />
      <path d="m9 12 2.2 2.2L15.2 10" />
    </>
  ),
  play: <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />,
  pause: (
    <>
      <path d="M8.5 5.5v13" />
      <path d="M15.5 5.5v13" />
    </>
  ),
  reset: (
    <>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" />
      <path d="M4 4.5v4.2h4.2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M4 4l16 16" />
      <path d="M9.6 5.9A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.7" />
      <path d="M6.2 7.6A15.7 15.7 0 0 0 2.5 12S6 18.5 12 18.5c1.300 0 2.500-.300 3.600-.800" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7.5" ry="2.8" />
      <path d="M4.5 6v6c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800V6" />
      <path d="M4.5 12v6c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800v-6" />
    </>
  ),
  cpu: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />
      <rect x="10" y="10" width="4" height="4" />
      <path d="M9.5 3v3.500M14.500 3v3.500M9.500 17.500V21M14.500 17.500V21M3 9.500h3.500M3 14.500h3.500M17.500 9.500H21M17.500 14.500H21" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3.500 9 4.500-9 4.500-9-4.500 9-4.500Z" />
      <path d="m3.500 12.500 8.500 4.200 8.500-4.200" />
      <path d="m3.500 16.500 8.500 4.200 8.500-4.200" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M3.500 12h17" />
      <path d="M12 3.500c2.600 2.400 3.800 5.200 3.800 8.500s-1.200 6.100-3.800 8.500c-2.600-2.400-3.800-5.200-3.800-8.500s1.200-6.100 3.800-8.500Z" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M12 11v5.500" />
      <path d="M12 7.600v.300" />
    </>
  ),
  rupee: (
    <>
      <path d="M7 5h10" />
      <path d="M7 9h10" />
      <path d="M7 5h3.500a4 4 0 0 1 0 8H7l7.500 7" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.500" width="16" height="14.500" rx="2" />
      <path d="M4 10h16" />
      <path d="M8.500 3.500v4M15.500 3.500v4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.500" cy="10.500" r="6" />
      <path d="m15 15 5 5" />
    </>
  ),
  chevronDown: <path d="m6 9.500 6 6 6-6" />,
  chevronRight: <path d="m9.500 6 6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  dot: <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />,
  signal: (
    <>
      <path d="M4.500 15.500a10.500 10.500 0 0 1 15 0" />
      <path d="M7.800 18.500a6 6 0 0 1 8.400 0" />
      <path d="M12 21.200v.100" />
      <path d="M1.800 12a14.500 14.500 0 0 1 20.400 0" />
    </>
  ),
  hand: (
    <>
      <path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11" />
      <path d="M11 10.500V4.500a1.500 1.500 0 0 1 3 0V11" />
      <path d="M14 10.500V6a1.500 1.500 0 0 1 3 0v8.500c0 3.600-2.400 6-6 6-2.800 0-4.300-1.200-5.600-3.600L3.700 13a1.500 1.500 0 0 1 2.600-1.500L8 14" />
    </>
  ),
  history: (
    <>
      <path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500" />
      <path d="M4 4.500v4.200h4.200" />
      <path d="M12 8v4.200l2.800 1.800" />
    </>
  ),
  settings: (
    <>
      <path d="M5 7h9" />
      <path d="M18 7h1" />
      <circle cx="16" cy="7" r="2" />
      <path d="M5 17h1" />
      <path d="M10 17h9" />
      <circle cx="8" cy="17" r="2" />
      <path d="M5 12h5" />
      <path d="M14 12h5" />
      <circle cx="12" cy="12" r="2" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

type Props = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  title?: string;
};

export function Icon({ name, size = 18, title, ...rest }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {PATHS[name]}
    </svg>
  );
}
