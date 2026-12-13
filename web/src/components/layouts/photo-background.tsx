"use client";

import Image from "next/image";
import { useSiteAppearance } from "@/features/site-appearance/client/components/site-appearance-provider";
import type { SiteAppearance } from "@/features/site-appearance/shared/types";

/**
 * 写真の見え方（配置・切り抜き・透明度）のプリセット
 * - scenery: 全面に薄く敷く風景写真
 * - contain: 全体が切れないように右寄せで表示
 * - contain-strong: contain より濃く表示
 * - banner: 右半分に縦長バナーとして表示
 * - full: 枠全体に敷く
 */
export type PhotoVariant =
  | "scenery"
  | "contain"
  | "contain-strong"
  | "banner"
  | "full";

export type PhotoPage =
  | "bills"
  | "committees"
  | "politicians"
  | "mayor"
  | "topics";

export const DEFAULT_PHOTO_URL = "/img/placeholder-photo.png";

function getPageHeaderImageUrl(
  page: PhotoPage | undefined,
  appearance: SiteAppearance
): string | undefined {
  switch (page) {
    case "bills":
      return appearance.billsHeaderImageUrl;
    case "committees":
      return appearance.committeesHeaderImageUrl;
    case "politicians":
      return appearance.politiciansHeaderImageUrl;
    case "mayor":
      return appearance.mayorHeaderImageUrl;
    case "topics":
      return appearance.topicsHeaderImageUrl;
    default:
      return undefined;
  }
}

function resolvePhotoUrl({
  imageUrl,
  page,
  appearance,
}: {
  imageUrl?: string;
  page?: PhotoPage;
  appearance: SiteAppearance;
}): string {
  if (imageUrl) return imageUrl;
  const perPageUrl = getPageHeaderImageUrl(page, appearance);
  if (perPageUrl && perPageUrl !== DEFAULT_PHOTO_URL) return perPageUrl;
  if (
    appearance.pageHeaderImageUrl &&
    appearance.pageHeaderImageUrl !== DEFAULT_PHOTO_URL
  ) {
    return appearance.pageHeaderImageUrl;
  }
  return DEFAULT_PHOTO_URL;
}

function getFrameClassName(variant: PhotoVariant, tone: "white" | "pink") {
  if (variant === "full") return "absolute inset-0";
  if (tone === "pink") return "absolute inset-y-0 right-0 w-full sm:w-1/2";
  if (variant === "banner") return "absolute inset-y-0 right-0 w-1/2";
  return "absolute inset-y-0 right-0 w-2/3 sm:w-1/2";
}

function getSizes(variant: PhotoVariant, tone: "white" | "pink") {
  if (variant === "full") return "(max-width: 1024px) 100vw, 1000px";
  if (tone === "pink") {
    return "(max-width: 639px) 100vw, (max-width: 1024px) 50vw, 500px";
  }
  if (variant === "banner") return "(max-width: 1024px) 50vw, 500px";
  return "(max-width: 640px) 65vw, 450px";
}

function getImageClassName(variant: PhotoVariant, tone: "white" | "pink") {
  if (variant === "contain") {
    return tone === "pink"
      ? "object-cover object-center opacity-20 sm:object-contain sm:object-right"
      : "object-contain object-right opacity-20";
  }
  if (variant === "banner") {
    return "object-cover object-right-top opacity-40";
  }
  if (variant === "contain-strong") {
    return tone === "pink"
      ? "object-cover object-center opacity-40 sm:object-contain sm:object-right"
      : "object-contain object-right opacity-40";
  }
  return "object-cover object-center opacity-20";
}

export function PhotoBackground({
  variant = "scenery",
  tone = "white",
  imageUrl,
  page,
}: {
  variant?: PhotoVariant;
  tone?: "white" | "pink";
  imageUrl?: string;
  page?: PhotoPage;
}) {
  const appearance = useSiteAppearance();
  const resolvedImageUrl = resolvePhotoUrl({ imageUrl, page, appearance });
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] ${
        tone === "pink"
          ? "bg-gradient-to-br from-brand-light to-brand-accent"
          : "bg-white"
      }`}
    >
      <div className={getFrameClassName(variant, tone)}>
        <Image
          src={resolvedImageUrl}
          unoptimized={resolvedImageUrl.startsWith("https:")}
          alt=""
          fill
          sizes={getSizes(variant, tone)}
          className={getImageClassName(variant, tone)}
        />
        <div
          className={
            tone === "pink"
              ? "absolute inset-0 bg-gradient-to-r from-brand-light to-brand-light/10"
              : "absolute inset-0 bg-gradient-to-r from-white to-white/10"
          }
        />
      </div>
    </div>
  );
}
