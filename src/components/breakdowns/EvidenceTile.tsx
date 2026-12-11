import { Icon } from "@/components/ui/Icon";

/**
 * A stand-in for a photo or video taken at the machine: a drawn machine bay
 * with the capture time on a strip. Real evidence replaces it in the product.
 */
export function EvidenceTile({
  kind,
  label,
  time,
  className = "",
}: {
  kind: "photo" | "video";
  /** what the evidence is, e.g. "Arrival photo" */
  label: string;
  /** plant clock time of capture; without it the tile shows as not yet attached */
  time?: string | null;
  className?: string;
}) {
  const pending = !time;
  return (
    <figure className={`w-[104px] shrink-0 ${className}`}>
      <div
        className={
          "relative aspect-[16/10] overflow-hidden rounded-lg " +
          (pending ? "border border-dashed border-[var(--fg-3)]" : "border border-[var(--rule)] bg-floor-3")
        }
      >
        {pending ? (
          <div className="grid h-full place-items-center text-[var(--fg-3)]">
            <Icon name={kind === "video" ? "video" : "camera"} size={18} />
          </div>
        ) : (
          <>
            <svg viewBox="0 0 96 60" className="block h-full w-full" aria-hidden focusable="false">
              <rect width="96" height="60" fill="var(--color-floor-3)" />
              <rect y="44" width="96" height="16" fill="var(--color-floor)" />
              <g fill="none" stroke="var(--fg-2)" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
                <path d="M30 14h14l-3.500 10h-7L30 14Z" />
                <rect x="20" y="24" width="50" height="11" rx="2" />
                <path d="M70 27h8v5h-8" />
                <rect x="8" y="22" width="12" height="15" rx="1.500" />
                <path d="M27 35v9M63 35v9M12 37v7" />
                <path d="M4 44h88" />
                <path d="M30 29.500h30" strokeDasharray="2.500 3" />
              </g>
              <g stroke="var(--color-warn)" strokeWidth="2.200" strokeLinecap="butt" opacity="0.85">
                <path d="M2 53l5-6M10 53l5-6M18 53l5-6M26 53l5-6" />
              </g>
            </svg>
            {kind === "video" ? (
              <span className="absolute top-1/2 left-1/2 grid size-7 -translate-x-1/2 -translate-y-[70%] place-items-center rounded-full bg-[var(--fg)] text-[var(--bg)]">
                <Icon name="play" size={12} strokeWidth={2.4} />
              </span>
            ) : null}
            <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-floor px-1.5 py-0.5 text-[0.68rem] leading-tight font-semibold text-[var(--fg)] t-num">
              <Icon name={kind === "video" ? "video" : "camera"} size={10} strokeWidth={2.2} />
              {time}
            </span>
          </>
        )}
      </div>
      <figcaption className="mt-1 t-micro text-[var(--fg-3)]">
        {label}
        {pending ? <span className="sr-only">, not attached yet</span> : null}
      </figcaption>
    </figure>
  );
}
