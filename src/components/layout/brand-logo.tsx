import Image from "next/image";
import { cn } from "@/lib/utils";

export const BRAND_LOGO = {
  horizontal: "/brand/manpower/horizontal.svg",
  horizontalDark: "/brand/manpower/horizontal-dark.svg",
  stacked: "/brand/manpower/stacked.svg",
  stackedDark: "/brand/manpower/stacked-dark.svg",
  emblem: "/brand/manpower/emblem.svg",
  emblemDark: "/brand/manpower/emblem-dark.svg",
} as const;

const INTRINSIC = {
  horizontal: { width: 1100, height: 404 },
  stacked: { width: 1090, height: 862 },
  emblem: { width: 344, height: 246 },
} as const;

type LogoVariant = keyof typeof INTRINSIC;

export function BrandLogo({
  variant = "horizontal",
  alt,
  className,
  eager = false,
}: {
  variant?: LogoVariant;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const { width, height } = INTRINSIC[variant];
  const light =
    variant === "horizontal"
      ? BRAND_LOGO.horizontal
      : variant === "stacked"
        ? BRAND_LOGO.stacked
        : BRAND_LOGO.emblem;
  const dark =
    variant === "horizontal"
      ? BRAND_LOGO.horizontalDark
      : variant === "stacked"
        ? BRAND_LOGO.stackedDark
        : BRAND_LOGO.emblemDark;

  return (
    <>
      <Image
        src={light}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : undefined}
        className={cn("dark:hidden", className)}
      />
      <Image
        src={dark}
        alt=""
        aria-hidden
        width={width}
        height={height}
        loading={eager ? "eager" : undefined}
        className={cn("hidden dark:block", className)}
      />
    </>
  );
}
