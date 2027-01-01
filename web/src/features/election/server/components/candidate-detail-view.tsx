import "server-only";

import {
  type ElectionCandidateRecord,
  type ElectionSettingsRecord,
  formatElectionDateJa,
  formatVoteCountJa,
  getElectionResultBadgeLabel,
  getElectionSourceSummaryLabel,
} from "@mirai-gikai/shared/election/mayor-election";
import {
  ArrowLeft,
  Bot,
  ExternalLink,
  FileText,
  MessageSquareQuote,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ELECTION_CONSTANTS } from "@/lib/electionConstants";
import {
  CandidateAvatar,
  CandidateSocialLinks,
  formatUpdatedAtJa,
} from "./candidate-shared";

export function CandidateDetailView({
  settings,
  candidate,
}: {
  settings: ElectionSettingsRecord;
  candidate: ElectionCandidateRecord;
}) {
  const resultLabel = getElectionResultBadgeLabel(candidate.electionResult);
  const voteCountLabel = formatVoteCountJa(candidate.voteCount);

  const hasDirectContent =
    candidate.directHeadline.trim() !== "" ||
    ELECTION_CONSTANTS.directQuestionFields.some(
      (q) => candidate.directAnswers[q.key].trim() !== ""
    );

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={`/elections/${settings.slug}`}>
            <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
            {settings.title} 一覧へ戻る
          </Link>
        </Button>
        <span className="text-xs text-mirai-text-muted">
          最終更新日：{formatUpdatedAtJa(candidate.updatedAt)}
        </span>
      </div>

      <Card className="border-mirai-border bg-card shadow-none">
        <CardContent className="p-5 sm:p-6">
          <div className="grid gap-6 md:grid-cols-12 md:items-start">
            {/* 左カラム：似顔絵・基本情報・SNS・出典メモ */}
            <div className="space-y-4 md:col-span-4 md:border-r md:border-mirai-border md:pr-6">
              <div className="flex items-start gap-4 md:flex-col">
                <CandidateAvatar
                  avatarUrl={candidate.avatarUrl}
                  name={candidate.name}
                  sizeClass="size-24 sm:size-28 md:size-36"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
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
                  <p className="text-xs text-mirai-text-muted">
                    {candidate.kana}
                  </p>
                  <h1 className="text-2xl font-bold text-mirai-text">
                    {candidate.name}
                  </h1>
                  <p className="text-sm text-mirai-text-secondary">
                    {candidate.partySupport || "未発表"}
                  </p>
                  {voteCountLabel && (
                    <p className="text-sm font-semibold text-mirai-text">
                      得票数：{voteCountLabel}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2 border-t border-mirai-border pt-4">
                <p className="text-xs font-semibold text-mirai-text-muted">
                  公式ホームページ・SNS
                </p>
                <CandidateSocialLinks links={candidate.socialLinks} />
                {candidate.gazetteUrl && (
                  <div className="pt-1">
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
                          className="mr-1.5 size-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>選挙公報PDFを見る（公式）</span>
                        <ExternalLink
                          className="ml-1 size-3 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    </Button>
                    {candidate.gazettePublishedAt && (
                      <p className="mt-1 text-[11px] text-mirai-text-muted">
                        公報確認日：
                        {formatElectionDateJa(candidate.gazettePublishedAt)}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <p className="text-xs text-mirai-text-muted">
                出典・確認日：{candidate.sourceNote || "確認中"}
              </p>
            </div>

            {/* 右カラム：経歴・AI整理・本人回答・争点別 */}
            <div className="space-y-5 md:col-span-8">
              <div className="space-y-2">
                <h2 className="text-sm font-bold text-mirai-text">主な経歴</h2>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-mirai-text-secondary">
                  {candidate.profileSummary || "確認中"}
                </p>
                {candidate.policyTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {candidate.policyTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-mirai-surface-tag px-3 py-0.5 text-xs text-mirai-text-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* AIが報道・会見／選挙公報を整理した情報 */}
              <div className="space-y-2 rounded-xl border border-mirai-border bg-mirai-surface p-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-mirai-text">
                  <Bot className="size-4 text-primary" aria-hidden="true" />
                  {getElectionSourceSummaryLabel(
                    candidate.sourceCategory,
                    candidate.isAiSummarized
                  )}
                </span>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-mirai-text-secondary">
                  {candidate.pressSummary || "報道・会見内容を確認中です。"}
                </p>
                {candidate.pressSources.length > 0 && (
                  <div className="border-t border-mirai-border pt-2.5">
                    <p className="mb-1.5 text-xs font-semibold text-mirai-text-muted">
                      出典リンク
                    </p>
                    <ul className="space-y-1.5">
                      {candidate.pressSources.map((source, idx) => (
                        <li key={`${source.url}-${idx}`} className="text-xs">
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            <span>{source.title}</span>
                            {source.date && (
                              <span className="text-mirai-text-muted">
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
                  </div>
                )}
              </div>

              {/* 本人・事務所の回答情報 */}
              <div className="space-y-2 rounded-xl border border-oita-pink-accent bg-oita-pink-light/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-mirai-text">
                    <MessageSquareQuote
                      className="size-4 text-oita-pink"
                      aria-hidden="true"
                    />
                    本人・事務所の回答情報
                  </span>
                  <Badge
                    variant="outline"
                    className="border-oita-pink-accent bg-card text-xs text-mirai-text"
                  >
                    {candidate.contactStatus}
                  </Badge>
                </div>

                {hasDirectContent ? (
                  <div className="space-y-2.5 text-sm">
                    {candidate.directHeadline && (
                      <p className="font-semibold text-mirai-text">
                        注目政策：{candidate.directHeadline}
                      </p>
                    )}
                    {ELECTION_CONSTANTS.directQuestionFields.map((field) => {
                      const ans = candidate.directAnswers[field.key];
                      if (!ans) return null;
                      return (
                        <div key={field.key}>
                          <p className="text-xs font-semibold text-mirai-text-muted">
                            {field.label}
                          </p>
                          <p className="mt-0.5 whitespace-pre-wrap leading-relaxed text-mirai-text-secondary">
                            {ans}
                          </p>
                        </div>
                      );
                    })}
                    {candidate.answeredAt && (
                      <p className="text-xs text-mirai-text-muted">
                        回答日：{formatElectionDateJa(candidate.answeredAt)}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-mirai-text-secondary">
                    {candidate.contactStatus === "回答辞退"
                      ? "本人・事務所へのアンケートは回答辞退となっています。"
                      : "本人・事務所への直接取材・アンケート回答は確認中です。"}
                  </p>
                )}
              </div>

              {/* 争点別メモ */}
              <Card className="border-mirai-border bg-card shadow-none">
                <CardHeader className="pb-2 pt-4">
                  <CardTitle className="text-sm text-mirai-text">
                    争点別の整理（報道・会見ベース）
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 pb-4 sm:grid-cols-2">
                  {(settings.issueFields.length > 0
                    ? settings.issueFields
                    : ELECTION_CONSTANTS.issueFields
                  ).map((field) => (
                    <div
                      key={field.key}
                      className="rounded-lg border border-mirai-border bg-mirai-surface p-3"
                    >
                      <p className="text-xs font-semibold text-mirai-text">
                        {field.label}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-mirai-text-secondary">
                        {candidate.issueAnswers[field.key] || "確認中"}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
