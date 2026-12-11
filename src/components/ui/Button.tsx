import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "outline" | "quiet";
type Size = "md" | "sm";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold " +
  " whitespace-nowrap select-none transition-[background-color,border-color,color,transform] " +
  "duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.975] disabled:opacity-45 disabled:active:scale-100";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--accent-fill)] text-[var(--on-accent)] hover:bg-[color-mix(in_oklab,var(--accent-fill)_86%,var(--fg))]",
  outline:
    "border border-[var(--rule)] text-[var(--fg)] hover:border-[var(--fg-3)] hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]",
  quiet:
    "text-[var(--fg-2)] hover:text-[var(--fg)] hover:bg-[color-mix(in_oklab,var(--fg)_7%,transparent)]",
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-5 text-[1rem]",
  sm: "min-h-9 px-3.5 text-[0.9rem]",
};

type Common = {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  /** the icon nudges on hover; the button itself stays still */
  iconSide?: "start" | "end";
  children: ReactNode;
  className?: string;
};

function Inner({ icon, iconSide = "end", children, size = "md" }: Common) {
  const glyph = icon ? (
    <Icon
      name={icon}
      size={size === "sm" ? 15 : 17}
      className={
        "shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] " +
        (icon === "arrowRight"
          ? "group-hover/btn:translate-x-1"
          : icon === "arrowDown"
            ? "group-hover/btn:translate-y-0.5"
            : "")
      }
    />
  ) : null;
  return (
    <>
      {iconSide === "start" ? glyph : null}
      <span>{children}</span>
      {iconSide === "end" ? glyph : null}
    </>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { icon, iconSide, children, ...rest } = props;
  return (
    <button
      type="button"
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      <Inner icon={icon} iconSide={iconSide} size={size}>
        {children}
      </Inner>
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { icon, iconSide, children, href = "#", ...rest } = props;
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  const inner = (
    <Inner icon={icon} iconSide={iconSide} size={size}>
      {children}
    </Inner>
  );
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls} {...rest}>
        {inner}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} {...rest}>
      {inner}
    </a>
  );
}
