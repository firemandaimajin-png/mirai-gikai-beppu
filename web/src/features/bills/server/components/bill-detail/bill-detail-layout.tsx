import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { getBillVoteSnapshot } from "@/features/committee-minutes/server/loaders/get-bill-vote";
import { BillVoteSection } from "@/features/committee-minutes/shared/components/bill-vote-section";
import { InterviewLandingSection } from "@/features/interview-config/client/components/interview-landing-section";
import { getInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { BillInterviewOpinionsSection } from "@/features/interview-report/server/components/bill-interview-opinions-section";
import { getPublicReportsByBillId } from "@/features/interview-report/server/loaders/get-public-reports-by-bill-id";
import {
  getPublishedPoliticians,
  getRecordedPoliticians,
} from "@/features/politicians/server/loaders/get-published-politicians";
import { groupPoliticiansByFaction } from "@/features/politicians/shared/utils/group-politicians-by-faction";
import { BillDetailClient } from "../../../client/components/bill-detail/bill-detail-client";
import { BillDisclaimer } from "../../../client/components/bill-detail/bill-disclaimer";
import { BillStatusProgress } from "../../../client/components/bill-detail/bill-status-progress";
import { FactionStanceCard } from "../../../client/components/bill-detail/faction-stance-card";
import type { BillWithContent } from "../../../shared/types";
import { getBillDiscussions } from "../../loaders/get-bill-discussions";
import { BillShareButtons } from "../share/bill-share-buttons";
import { BillContent } from "./bill-content";
import { BillDetailHeader } from "./bill-detail-header";
import { BillDiscussionsSection } from "./bill-discussions-section";

interface BillDetailLayoutProps {
  bill: BillWithContent;
  currentDifficulty: DifficultyLevelEnum;
}

export async function BillDetailLayout({
  bill,
  currentDifficulty,
}: BillDetailLayoutProps) {
  const showStances =
    siteConfig.features.showFactionStances &&
    (bill.status === "preparing" ||
      (bill.faction_stances && bill.faction_stances.length > 0));

  const [interviewConfig, publicReportsResult, discussions, voteSnapshot] =
    await Promise.all([
      getInterviewConfig(bill.id),
      getPublicReportsByBillId(bill.id),
      getBillDiscussions(bill.id),
      getBillVoteSnapshot(bill.id),
    ]);

  const [recordedPoliticians, publishedPoliticians] = voteSnapshot
    ? await Promise.all([getRecordedPoliticians(), getPublishedPoliticians()])
    : [[], []];

  return (
    <div className="container mx-auto pb-8 max-w-4xl">
      {/*
        テキスト選択機能とチャット連携の実装パターン:
        - BillContentはServer Componentのまま保持（SSRによる高速な初期レンダリング）
        - BillDetailClientでクライアントサイド機能（テキスト選択、チャット連携）を提供
        - このパターンによりSSRを保持しつつインタラクティブ機能を実装
      */}
      <BillDetailClient
        bill={bill}
        currentDifficulty={currentDifficulty}
        hasInterviewConfig={interviewConfig != null}
      >
        <BillDetailHeader
          bill={bill}
          hasInterviewConfig={interviewConfig != null}
        />
        <Container>
          {/* 議案ステータス進捗（トピックス用受け皿では非表示） */}
          {bill.source !== "topic" && (
            <div className="my-8">
              <BillStatusProgress
                status={bill.status}
                statusNote={bill.status_note}
                decisionDate={voteSnapshot?.decisionDate}
              />
            </div>
          )}

          {currentDifficulty === "hard" &&
            bill.bill_content?.difficulty_level === "normal" && (
              <p className="mb-4 text-sm text-mirai-text-muted" role="status">
                詳しい説明はまだ作成されていないため、通常の説明を表示しています。
              </p>
            )}
          <BillContent bill={bill} />
          {discussions.length > 0 && (
            <div className="my-8">
              <BillDiscussionsSection
                discussions={discussions}
                overviewPoints={bill.discussion_overview_points ?? []}
              />
            </div>
          )}
        </Container>
      </BillDetailClient>

      <Container>
        {siteConfig.features.aiInterview && interviewConfig != null && (
          <div className="my-8">
            <InterviewLandingSection
              billId={bill.id}
              estimatedDuration={interviewConfig.estimated_duration}
            />
          </div>
        )}
        {publicReportsResult.totalCount > 0 && (
          <div className="my-8">
            <BillInterviewOpinionsSection
              billId={bill.id}
              reports={publicReportsResult.reports}
              totalCount={publicReportsResult.totalCount}
            />
          </div>
        )}
        {voteSnapshot && (
          <div className="my-8">
            <BillVoteSection
              snapshot={voteSnapshot}
              profiles={
                new Map([
                  ...recordedPoliticians.map(
                    (politician) => [politician.id, politician.name] as const
                  ),
                  ...publishedPoliticians.map(
                    (politician) => [politician.id, politician.name] as const
                  ),
                ])
              }
              currentFactions={
                new Set(
                  groupPoliticiansByFaction(publishedPoliticians).map(
                    (group) => group.displayName
                  )
                )
              }
            />
          </div>
        )}
        {showStances && (
          <div className="my-8">
            <FactionStanceCard
              stances={bill.faction_stances ?? []}
              billStatus={bill.status}
            />
          </div>
        )}
        {/* シェアボタン */}
        <div className="my-8">
          <BillShareButtons bill={bill} />
        </div>

        {/* データの出典と免責事項 */}
        <div className="my-8">
          <BillDisclaimer />
        </div>
      </Container>
    </div>
  );
}
