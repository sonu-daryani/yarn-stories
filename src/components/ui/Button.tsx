import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-primary text-white shadow-lg shadow-brand-primary/25 hover:bg-brand-primary-dark",
  secondary:
    "border-2 border-brand-primary bg-white text-brand-primary hover:bg-brand-primary/5 dark:bg-[#2c1f1b]",
  outline:
    "border border-slate-200 text-brand-ink hover:border-brand-primary hover:text-brand-primary dark:border-[#3b2a24] dark:text-slate-100",
  ghost:
    "text-brand-ink hover:bg-brand-surface dark:text-slate-100",
};

type ButtonProps = {
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
  href?: string;
} & Omit<ComponentProps<"button">, "className">;

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-200 disabled:opacity-50";

export function Button({
  variant = "primary",
  children,
  className = "",
  href,
  ...props
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
