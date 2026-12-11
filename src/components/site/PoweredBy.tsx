/* eslint-disable @next/next/no-img-element */

/** "Powered by DevsTree", the studio that built this demo, with its mark. */
export function PoweredBy({ size = "sm", className = "" }: { size?: "sm" | "lg"; className?: string }) {
  const lg = size === "lg";
  return (
    <a
      href="https://www.devstree.com/"
      target="_blank"
      rel="noopener noreferrer"
      className={
        "group inline-flex items-center no-underline transition-opacity hover:opacity-100 " +
        (lg ? "gap-3 opacity-95" : "gap-1.5 opacity-80") +
        " " +
        className
      }
      aria-label="Powered by DevsTree (opens devstree.com in a new tab)"
    >
      <span className={(lg ? "t-small" : "text-[0.72rem] leading-none") + " text-[var(--fg-3)]"}>Powered by</span>
      <img src="/devstree-mark.png" alt="" width={lg ? 28 : 14} height={lg ? 28 : 14} className={lg ? "size-7" : "size-3.5"} />
      <span
        className={
          "font-[family-name:var(--font-heading)] font-bold text-[var(--fg)] group-hover:underline " +
          (lg ? "text-[1.15rem]" : "text-[0.78rem] leading-none")
        }
      >
        DevsTree
      </span>
    </a>
  );
}
