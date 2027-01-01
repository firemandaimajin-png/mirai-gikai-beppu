import "server-only";

import {
  type ElectionCandidateRecord,
  type ElectionSettingsRecord,
  formatElectionDateJa,
  formatVoteCountJa,
  getCandidateTermByNoticeDate,
  getElectionResultBadgeLabel,
  getElectionSourceSummaryLabel,
  hasAnyElectionResult,
} from "@mirai-gikai/shared/election/mayor-election";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  FileText,
  Info,
  Landmark,
  MessagesSquare,
  Scale,
} from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TopicVoice } from "@/features/bills/shared/types";
import { ELECTION_CONSTANTS } from "@/lib/electionConstants";
import { ElectionVoicesList } from "../../client/components/election-voices-list";
import {
  CandidateAvatar,
  CandidateSocialLinks,
  formatUpdatedAtJa,
} from "./candidate-shared";

function CandidateCompactCard({
  candidate,
  electionSlug,
}: {
  candidate: ElectionCandidateRecord;
  electionSlug: string;
}) {
  const resultLabel = getElectionResultBadgeLabel(candidate.electionResult);
  const voteCountLabel = formatVoteCountJa(candidate.voteCount);

  return (
    <Card className="flex h-full flex-col border-mirai-border bg-card shadow-none">
      <CardHeader className="items-center pb-3 text-center">
        <CandidateAvatar
          avatarUrl={candidate.avatarUrl}
          name={candidate.name}
          sizeClass="size-24 sm:size-28 mx-auto"
        />
        <div className="mt-3 w-full space-y-1">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {resultLabel && (
              <span className="inline-flex items-center rounded-full border border-oita-pink-accent bg-oita-pink-light px-2.5 py-0.5 text-xs font-bold text-oita-pink">
                {resultLabel}
              </span>
            )}
            <Badge variant="outline" className="border-mirai-border">
              {candidate.status}
            </Badge>
            {ELECTION_CONSTANTS.showDistrict && candidate.district && (
              <Badge variant="secondary">{candidate.district}</Badge>
            )}
            {candidate.age !== null && (
              <span className="text-xs text-mirai-text-secondary">
                {candidate.age}歳
              </span>
            )}
          </div>
          <p className="text-xs text-mirai-text-muted">{candidate.kana}</p>
          <h3 className="whitespace-nowrap text-lg font-bold text-mirai-text">
            {candidate.name}
          </h3>
          <p className="text-xs text-mirai-text-secondary">
            {candidate.partySupport || "未発表"}
          </p>
          {voteCountLabel && (
            <p className="text-xs font-semibold text-mirai-text">
              得票数：{voteCountLabel}
            </p>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0 text-sm">
        <div className="space-y-3">
          {!ELECTION_CONSTANTS.enableCandidateDetailPage && (
            <p className="line-clamp-3 whitespace-pre-wrap text-xs leading-relaxed text-mirai-text-secondary">
              {candidate.profileSummary || "確認中"}
            </p>
          )}

          {candidate.policyTags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {candidate.policyTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-mirai-surface-tag px-2.5 py-0.5 text-[11px] leading-snug text-mirai-text-secondary"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-mirai-text-muted">
              主張キーワード：確認中
            </p>
          )}

          <CandidateSocialLinks links={candidate.socialLinks} />

          {candidate.gazetteUrl && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full min-w-0 whitespace-nowrap border-oita-pink-accent bg-oita-pink-light px-3 text-mirai-text hover:border-primary"
            >
              <a
                href={candidate.gazetteUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FileText
                  className="mr-1.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>選挙公報PDFを見る（公式）</span>
                <ExternalLink
                  className="ml-1 size-3 shrink-0"
                  aria-hidden="true"
                />
              </a>
            </Button>
          )}
        </div>

        {ELECTION_CONSTANTS.enableCandidateDetailPage && (
          <div className="border-t border-mirai-border pt-3">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full min-w-0 whitespace-nowrap px-3"
            >
              <Link href={`/elections/${electionSlug}/${candidate.id}`}>
                <span>詳しく見る</span>
                <ArrowRight
                  className="ml-1.5 size-4 shrink-0"
                  aria-hidden="true"
                />
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ElectionPreparingView() {
  return (
    <Container className="py-12 pt-28">
      <Card className="mx-auto max-w-2xl border-mirai-border bg-card shadow-none">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2 text-mirai-text-muted">
            <Info className="size-5" aria-hidden="true" />
            <span className="text-xs font-semibold">公開準備中</span>
          </div>
          <CardTitle className="text-xl text-mirai-text">
            特設ページは現在準備中です
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-sm text-mirai-text-secondary">
          <p className="leading-relaxed">
            この選挙に関する特設ページは、掲載情報の確認および中立性・公平性の確認を行っているため、現在公開準備中です。
          </p>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-2 size-4" />
              トップページへ戻る
            </Link>
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
}

export function ElectionDetailView({
  settings,
  candidates,
  hasInterview = false,
  voices = [],
}: {
  settings: ElectionSettingsRecord;
  candidates: ElectionCandidateRecord[];
  hasInterview?: boolean;
  voices?: TopicVoice[];
}) {
  const candidateTerm = getCandidateTermByNoticeDate(settings.noticeDate);
  const hasResults = hasAnyElectionResult(candidates);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      {/* ヘッダー */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-oita-pink-accent bg-oita-pink-light px-3 py-1 text-xs font-bold text-oita-pink">
              特設ページ
            </span>
            {hasResults && (
              <span className="inline-flex items-center rounded-full border border-mirai-border bg-card px-3 py-1 text-xs font-bold text-mirai-text">
                開票結果・当選情報掲載中
              </span>
            )}
          </div>
          <span className="text-xs text-mirai-text-muted">
            最終更新日：{formatUpdatedAtJa(settings.updatedAt)}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-mirai-text sm:text-3xl">
          {settings.title}
        </h1>
        <p className="text-sm leading-relaxed text-mirai-text-secondary">
          {settings.title}
          に関する日程および{candidateTerm}
          の事実情報を、ふりがな五十音順・同一規格で掲載しています。
        </p>
      </header>

      {/* 選挙スケジュール */}
      <section aria-labelledby="election-schedule-heading">
        <Card className="border-mirai-border bg-card shadow-none">
          <CardHeader className="pb-2 pt-4">
            <CardTitle
              id="election-schedule-heading"
              className="flex items-center gap-2 text-base text-mirai-text"
            >
              <CalendarDays
                className="size-4 text-primary"
                aria-hidden="true"
              />
              選挙スケジュール
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <dl className="grid gap-3 md:grid-cols-3">
              <div className="rounded-lg border border-mirai-border bg-mirai-surface p-3">
                <dt className="text-xs font-semibold text-mirai-text-muted">
                  告示日
                </dt>
                <dd className="mt-1 whitespace-nowrap text-sm font-bold text-mirai-text">
                  {formatElectionDateJa(settings.noticeDate)}
                </dd>
              </div>
              <div className="rounded-lg border border-mirai-border bg-mirai-surface p-3">
                <dt className="text-xs font-semibold text-mirai-text-muted">
                  期日前投票期間
                </dt>
                <dd className="mt-1 flex flex-wrap items-center gap-x-1 text-sm font-bold text-mirai-text">
                  <span className="whitespace-nowrap">
                    {formatElectionDateJa(settings.earlyVotingStart)}
                  </span>
                  <span>〜</span>
                  <span className="whitespace-nowrap">
                    {formatElectionDateJa(settings.earlyVotingEnd)}
                  </span>
                </dd>
              </div>
              <div className="rounded-lg border border-oita-pink-accent bg-oita-pink-light p-3">
                <dt className="text-xs font-semibold text-oita-pink">
                  投開票日
                </dt>
                <dd className="mt-1 whitespace-nowrap text-sm font-bold text-mirai-text">
                  {formatElectionDateJa(settings.votingDate)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </section>

      {/* 掲載基準ボックス（押したら開く折りたたみ） */}
      {settings.policyNote && (
        <section aria-labelledby="election-policy-heading">
          <details className="group rounded-xl border border-oita-pink-accent bg-oita-pink-light p-4 text-sm text-mirai-text-secondary">
            <summary
              id="election-policy-heading"
              className="flex cursor-pointer list-none items-center justify-between gap-2 font-bold leading-snug text-mirai-text"
            >
              <span className="flex items-center gap-2">
                <Scale
                  className="size-4 shrink-0 text-oita-pink"
                  aria-hidden="true"
                />
                <span>
                  掲載基準・中立性に関するルール
                  <span className="ml-2 text-xs font-semibold text-oita-pink">
                    （押したら見れるで！）
                  </span>
                </span>
              </span>
              <ChevronDown
                className="size-4 shrink-0 text-oita-pink transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="mt-3 border-t border-oita-pink-accent pt-3">
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-mirai-text-secondary sm:text-sm">
                {settings.policyNote}
              </p>
            </div>
          </details>
        </section>
      )}

      {/* 立候補予定者一覧（コンパクト3列カード） */}
      <section
        aria-labelledby="election-candidates-heading"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="election-candidates-heading"
            className="text-xl font-bold text-mirai-text"
          >
            {candidateTerm}一覧
          </h2>
          <p className="text-xs text-mirai-text-muted">
            掲載順：ふりがな五十音順（全{candidates.length}名）
          </p>
        </div>

        {candidates.length === 0 ? (
          <Card className="border-mirai-border bg-card shadow-none">
            <CardContent className="py-10 text-center text-sm text-mirai-text-muted">
              現在公開中の{candidateTerm}情報はありません。
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 pc:grid-cols-3">
            {candidates.map((candidate) => (
              <CandidateCompactCard
                key={candidate.id}
                candidate={candidate}
                electionSlug={settings.slug}
              />
            ))}
          </div>
        )}
      </section>

      {/* 争点別比較（項目見出し ＋ 3人横並びを縦に積む） */}
      {ELECTION_CONSTANTS.enableComparisonTable && candidates.length > 0 && (
        <section
          aria-labelledby="election-comparison-heading"
          className="space-y-4"
        >
          <div className="space-y-1">
            <h2
              id="election-comparison-heading"
              className="text-xl font-bold text-mirai-text"
            >
              方針・争点別の比較
            </h2>
            <p className="text-xs text-mirai-text-muted">
              報道・会見をもとに整理した要旨です。詳細な経歴や出典リンク、本人回答は各カードの「詳しく見る」から確認できます。
            </p>
          </div>

          <div className="space-y-4">
            {/* 報道・会見の要旨（クリックで全員の全文・出典を一斉展開） */}
            <details className="group overflow-hidden rounded-xl border border-mirai-border bg-card">
              <summary className="cursor-pointer list-none">
                <div className="flex items-center justify-between gap-2 border-b border-mirai-border bg-mirai-surface px-4 py-2.5 text-sm font-bold text-mirai-text">
                  <span className="flex items-center gap-1.5">
                    <Bot className="size-4 text-primary" aria-hidden="true" />
                    <span>報道・会見／選挙公報の要旨（AIによる整理）</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    <span className="group-open:hidden">
                      クリックで全員の全文・出典を表示
                    </span>
                    <span className="hidden group-open:inline">閉じる</span>
                    <ChevronDown
                      className="size-4 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </span>
                </div>
                {/* 閉じているときの3行プレビュー */}
                <div className="grid divide-y divide-mirai-border md:grid-cols-3 md:divide-x md:divide-y-0 group-open:hidden">
                  {candidates.map((candidate) => (
                    <div key={candidate.id} className="space-y-1.5 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-mirai-text">
                          {candidate.name}
                        </span>
                        <span className="text-xs text-mirai-text-muted">
                          {candidate.status}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-oita-pink">
                        {getElectionSourceSummaryLabel(
                          candidate.sourceCategory,
                          candidate.isAiSummarized
                        )}
                      </p>
                      <p className="line-clamp-3 text-xs leading-relaxed text-mirai-text-secondary">
                        {candidate.pressSummary || "確認中"}
                      </p>
                    </div>
                  ))}
                </div>
              </summary>

              {/* 開いたときの3人全員の全文・出典・個人詳細リンク */}
              <div className="grid divide-y divide-mirai-border md:grid-cols-3 md:divide-x md:divide-y-0">
                {candidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    className="flex flex-col justify-between gap-3 p-4 text-xs leading-relaxed text-mirai-text-secondary"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-mirai-text">
                          {candidate.name}
                        </span>
                        <span className="text-xs text-mirai-text-muted">
                          {candidate.status}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-oita-pink">
                        {getElectionSourceSummaryLabel(
                          candidate.sourceCategory,
                          candidate.isAiSummarized
                        )}
                      </p>
                      <p className="whitespace-pre-wrap">
                        {candidate.pressSummary || "確認中"}
                      </p>
                      {candidate.gazetteUrl && (
                        <div>
                          <a
                            href={candidate.gazetteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                          >
                            <FileText
                              className="size-3 shrink-0"
                              aria-hidden="true"
                            />
                            <span>選挙公報PDFを見る（公式）</span>
                            <ExternalLink
                              className="size-3 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      {candidate.pressSources.length > 0 && (
                        <ul className="space-y-1 border-t border-mirai-border pt-2">
                          {candidate.pressSources.map((source, idx) => (
                            <li
                              key={`${source.url}-${idx}`}
                              className="text-[11px]"
                            >
                              <a
                                href={source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-primary hover:underline"
                              >
                                <span className="line-clamp-1">
                                  {source.title}
                                </span>
                                {source.date && (
                                  <span className="shrink-0 text-mirai-text-muted">
                                    （{source.date}）
                                  </span>
                                )}
                                <ExternalLink
                                  className="size-3 shrink-0"
                                  aria-hidden="true"
                                />
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                      {ELECTION_CONSTANTS.enableCandidateDetailPage && (
                        <div className="pt-0.5">
                          <Link
                            href={`/elections/${settings.slug}/${candidate.id}`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                          >
                            <span>個人詳細ページを見る</span>
                            <ArrowRight className="size-3" aria-hidden="true" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </details>

            {/* 争点分野（管理画面で追加・変更可能） */}
            {(settings.issueFields.length > 0
              ? settings.issueFields
              : ELECTION_CONSTANTS.issueFields
            ).map((field) => (
              <div
                key={field.key}
                className="overflow-hidden rounded-xl border border-mirai-border bg-card"
              >
                <div className="border-b border-mirai-border bg-mirai-surface px-4 py-2.5 text-sm font-bold text-mirai-text">
                  {field.label}
                </div>
                <div className="grid divide-y divide-mirai-border md:grid-cols-3 md:divide-x md:divide-y-0">
                  {candidates.map((candidate) => {
                    const answer = candidate.issueAnswers[field.key];
                    return (
                      <div key={candidate.id} className="space-y-1.5 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-mirai-text">
                            {candidate.name}
                          </span>
                          <span className="text-xs text-mirai-text-muted">
                            {candidate.status}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap text-xs leading-relaxed text-mirai-text-secondary sm:text-sm">
                          {answer || (
                            <span className="text-mirai-text-muted">
                              確認中
                            </span>
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 大分市議会との連携導線 */}
      <section aria-labelledby="election-council-links-heading">
        <Card className="border-mirai-border bg-card shadow-none">
          <CardHeader className="pb-3">
            <CardTitle
              id="election-council-links-heading"
              className="flex items-center gap-2 text-lg text-mirai-text"
            >
              <Landmark className="size-5 text-primary" aria-hidden="true" />
              大分市議会の審議内容をあわせて見る
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/committees"
              className="flex items-start gap-3 rounded-lg border border-mirai-border p-4 transition-colors hover:border-primary"
            >
              <FileText
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-mirai-text">本会議・委員会</p>
                <p className="mt-0.5 text-xs text-mirai-text-secondary">
                  大分市議会における本会議・各常任委員会の議事録要約を確認できます。
                </p>
              </div>
            </Link>
            <Link
              href="/general-questions"
              className="flex items-start gap-3 rounded-lg border border-mirai-border p-4 transition-colors hover:border-primary"
            >
              <MessagesSquare
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-mirai-text">一般質問</p>
                <p className="mt-0.5 text-xs text-mirai-text-secondary">
                  市議会議員と市長・執行部との一問一答の質疑内容を確認できます。
                </p>
              </div>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
