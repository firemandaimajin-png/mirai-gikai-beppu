import Link from "next/link";
import { PhotoBackground } from "@/components/layouts/photo-background";
import { siteConfig } from "@/config/site.config";
import { MayorDirectoryCard } from "../../client/components/mayor-directory-card";
import { PoliticiansFactionSection } from "../../shared/components/politicians-faction-section";
import { COUNCILLORS_DIRECTORY_HEADING_ID } from "../../shared/utils/faction-directory-links";
import { groupPoliticiansByFaction } from "../../shared/utils/group-politicians-by-faction";
import { POLITICIAN_LINKS_FAIRNESS_NOTICE } from "../../shared/utils/politician-links";
import { getCurrentMayor } from "../loaders/get-current-mayor";
import { getPublishedPoliticians } from "../loaders/get-published-politicians";

export async function PoliticiansDirectory() {
  const [politicians, mayor] = await Promise.all([
    getPublishedPoliticians(),
    getCurrentMayor(),
  ]);
  // 欠番（name="欠番"）や無効レコードはリポジトリで除外済み
  // 会派別にグルーピングし、会派内で議席番号順に整列
  const factionGroups = groupPoliticiansByFaction(politicians);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <header className="relative isolate overflow-hidden rounded-2xl mb-6 border border-brand-accent p-5">
        <PhotoBackground variant="banner" tone="pink" page="politicians" />
        <p className="text-sm font-semibold text-brand">
          {siteConfig.cityName}
        </p>
        <Link
          href="/politicians/history"
          className="mt-3 inline-block text-primary underline"
        >
          歴代{siteConfig.mayorLabel}・元議員を見る
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-mirai-text">
          {siteConfig.mayorLabel}・議員紹介
        </h1>
        <p className="mt-2 text-sm text-mirai-text-secondary">
          {siteConfig.mayorLabel}と{siteConfig.councilMemberLabel}
          を紹介します。議員は会派別、会派内は議席番号順です。掲載している発言・在任履歴・提案理由・記者会見などの記録は
          {siteConfig.records.since}以降のものです（{siteConfig.records.before}
          の記録は掲載していません）。
        </p>
      </header>

      <section aria-labelledby="mayor-directory-heading" className="mb-10">
        <h2
          id="mayor-directory-heading"
          className="mb-4 border-l-4 border-brand pl-3 text-lg font-bold text-mirai-text"
        >
          {siteConfig.mayorLabel}
        </h2>
        <MayorDirectoryCard mayor={mayor} />
      </section>

      <section aria-labelledby={COUNCILLORS_DIRECTORY_HEADING_ID}>
        <h2
          id={COUNCILLORS_DIRECTORY_HEADING_ID}
          className="mb-3 scroll-mt-24 text-lg font-bold text-mirai-text"
        >
          {siteConfig.councilMemberLabel}
        </h2>
        <p className="mb-5 rounded-lg border border-mirai-border bg-mirai-surface p-3 text-xs leading-5 text-mirai-text-secondary">
          {POLITICIAN_LINKS_FAIRNESS_NOTICE}
        </p>
        {factionGroups.length === 0 ? (
          <p className="py-10 text-center text-sm text-mirai-text-secondary">
            掲載できる議員情報は現在ありません。
          </p>
        ) : (
          <div className="space-y-10">
            {factionGroups.map((group) => (
              <PoliticiansFactionSection key={group.key} group={group} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
