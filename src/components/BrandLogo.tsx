import { media } from "@/lib/media";
import Link from "next/link";
import Image from "next/image";
import { brand } from "@/lib/brand";

type BrandLogoProps = {
  /** "light" forces light text for always-dark surfaces such as the footer. */
  variant?: "auto" | "light";
  /** Tailwind size utilities for the round badge. */
  size?: string;
  href?: string | false;
};

export function BrandLogo({ variant = "auto", size = "h-11 w-11", href = "/" }: BrandLogoProps) {
  const content = (
    <span className="flex items-center gap-2.5">
      <Image src={media("/yarn/logo.jpg")} alt="" width={150} height={150} className={`${size} rounded-full`} priority />
      <span
        className={`font-display text-lg leading-none font-semibold whitespace-nowrap sm:text-xl ${
          variant === "light" ? "text-white" : "text-brand-ink dark:text-slate-100"
        }`}
      >
        {brand.name}
      </span>
    </span>
  );

  if (href === false) return <span className="shrink-0">{content}</span>;

  return (
    <Link href={href} className="shrink-0" aria-label={`${brand.name} home`}>
      {content}
    </Link>
  );
}
