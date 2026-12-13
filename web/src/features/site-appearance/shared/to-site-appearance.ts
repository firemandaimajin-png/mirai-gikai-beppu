import { siteConfig } from "@mirai-gikai/shared/config/site-config";
import type { HomepageContent } from "@mirai-gikai/shared/homepage/content";
import { buildSiteTitle } from "@mirai-gikai/shared/homepage/site-name";
import type { SiteAppearance } from "./types";

/** トップページの編集内容から、サイト全体で使う設定を取り出す */
export function toSiteAppearance(content: HomepageContent): SiteAppearance {
  return {
    siteTitle: buildSiteTitle(content.siteBrandName, siteConfig.cityName),
    brandName: content.siteBrandName,
    symbolUrl: content.siteSymbol,
    brandColor: content.brandColor,
    iconUrl: content.siteIcon,
    ogpImageUrl: content.ogpImage,
    pageHeaderImageUrl: content.pageHeaderImage,
    billsHeaderImageUrl: content.billsHeaderImage,
    committeesHeaderImageUrl: content.committeesHeaderImage,
    politiciansHeaderImageUrl: content.politiciansHeaderImage,
    mayorHeaderImageUrl: content.mayorHeaderImage,
    topicsHeaderImageUrl: content.topicsHeaderImage,
    operatorName: content.operatorName,
    operatorContactUrl: content.operatorContactUrl,
    councilBaseUrl: content.councilBaseUrl,
    councilBillsUrl: content.councilBillsUrl,
    sourceCodeUrl: content.sourceCodeUrl,
  };
}
