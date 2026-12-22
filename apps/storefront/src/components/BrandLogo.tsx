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

export function BrandLogo({ variant = "auto", size = "h-11 w-40 sm:h-14 sm:w-52 lg:w-60", href = "/" }: BrandLogoProps) {
  const content = (
    <span className={`logo-interactive relative -ml-4 block shrink-0 lg:-ml-8 ${size}`}>
        <Image
          src="/yarn/wordmark-dark.png"
          alt="k’s yarn tales"
          width={2048}
          height={700}
          className={`h-full w-full object-contain ${variant === "light" ? "hidden" : "dark:hidden"}`}
          priority
        />
        <Image
          src="/yarn/wordmark-light.png"
          alt=""
          width={2048}
          height={700}
          className={`absolute inset-0 h-full w-full object-contain ${variant === "light" ? "" : "hidden dark:block"}`}
          priority
        />
    </span>
  );

  if (href === false) return <span className="shrink-0">{content}</span>;

  return (
    <Link href={href} className="shrink-0" aria-label={`${brand.name} home`}>
      {content}
    </Link>
  );
}
