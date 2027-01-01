"use client";

import {
  type ElectionIssueField,
  SOCIAL_LINK_LABELS,
} from "@mirai-gikai/shared/elections/election-constants";
import {
  extractDistricts,
  filterCandidatesByDistrict,
  formatVoteCountJa,
  getElectionResultBadgeLabel,
  getPressSourceDisplayLabel,
  normalizeElectionResult,
  normalizeHttpUrl,
  normalizePressSources,
  normalizeRecordTextMap,
  normalizeSocialLinks,
} from "@mirai-gikai/shared/elections/election-utils";
import { ArrowRight, ExternalLink, FileText, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { PublicElectionCandidate } from "../../server/repositories/election-repository";

type ElectionCandidatesExplorerProps = {
  slug: string;
  candidateTerm: "立候補予定者" | "立候補者";
  candidates: PublicElectionCandidate[];
  issueFields: ElectionIssueField[];
};

export function ElectionCandidatesExplorer({
  slug,
  candidateTerm,
  candidates,
  issueFields,
}: ElectionCandidatesExplorerProps) {
  const districts = extractDistricts(candidates);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const visibleCandidates = filterCandidatesByDistrict(
    candidates,
    selectedDistrict || null
  );

  return (
    <div className="space-y-10">
      {/* 選挙区絞り込み（登録時のみ表示） */}
      {districts.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-mirai-text-secondary">
            選挙区で絞り込み:
          </span>
          <Button
            type="button"
            variant={selectedDistrict === "" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedDistrict("")}
          >
            すべて（{candidates.length}）
          </Button>
          {districts.map((d) => (
            <Button
              key={d}
              type="button"
              variant={selectedDistrict === d ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedDistrict(d)}
            >
              {d}
            </Button>
          ))}
        </div>
      )}

      {/* 候補者一覧 */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-mirai-text">
          {candidateTerm}一覧（五十音順・{visibleCandidates.length}名）
        </h2>

        {visibleCandidates.length === 0 ? (
          <div className="rounded-lg border border-mirai-border bg-white p-6 text-sm text-mirai-text-muted">
            現在公開中の{candidateTerm}情報はありません。
          </div>
        ) : (
          <div className="space-y-4">
            {visibleCandidates.map((candidate) => {
              const resultBadge = getElectionResultBadgeLabel(
                normalizeElectionResult(candidate.election_result)
              );
              const voteCountLabel = formatVoteCountJa(candidate.vote_count);
              const socialLinks = normalizeSocialLinks(candidate.social_links);
              const gazetteUrl = normalizeHttpUrl(candidate.gazette_url);
              const avatarUrl = normalizeHttpUrl(candidate.avatar_url);

              return (
                <article
                  key={candidate.id}
                  className="rounded-xl border border-mirai-border bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-col gap-5 sm:flex-row">
                    {/* 似顔絵（全員同一規格） */}
                    <div className="w-28 shrink-0">
                      <div className="aspect-square w-28 overflow-hidden rounded-lg border border-mirai-border bg-mirai-surface-grouped flex items-center justify-center">
                        {avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={avatarUrl}
                            alt={`${candidate.name}の似顔絵`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-1 p-2 text-center text-xs text-mirai-text-muted">
                            <UserRound className="h-6 w-6" />
                            <span>似顔絵作成中</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 基本情報・公報・SNS・詳細導線 */}
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-mirai-text">
                          {candidate.name}
                        </h3>
                        {candidate.kana && (
                          <span className="text-xs text-mirai-text-muted">
                            （{candidate.kana}）
                          </span>
                        )}
                        <span className="rounded-full bg-mirai-surface-tag px-2.5 py-0.5 text-xs font-medium text-mirai-text-secondary">
                          {candidate.status}
                        </span>
                        {candidate.age !== null && (
                          <span className="text-xs text-mirai-text-muted">
                            {candidate.age}歳
                          </span>
                        )}
                        {candidate.district && (
                          <span className="rounded-full bg-mirai-surface-grouped px-2.5 py-0.5 text-xs text-mirai-text-secondary">
                            {candidate.district}
                          </span>
                        )}
                        {resultBadge && (
                          <span className="rounded-full border border-brand-accent bg-mirai-badge-yellow px-2.5 py-0.5 text-xs font-bold text-mirai-text">
                            {resultBadge}
                          </span>
                        )}
                        {voteCountLabel && (
                          <span className="text-xs font-semibold text-mirai-text-secondary">
                            得票数：{voteCountLabel}
                          </span>
                        )}
                      </div>

                      {candidate.party_support && (
                        <p className="text-xs font-medium text-mirai-text-subtle">
                          {candidate.party_support}
                        </p>
                      )}

                      {candidate.profile_summary && (
                        <p className="text-sm leading-relaxed text-mirai-text-secondary">
                          {candidate.profile_summary}
                        </p>
                      )}

                      {candidate.policy_tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {candidate.policy_tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-brand-light px-2.5 py-0.5 text-xs text-mirai-text-secondary"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {gazetteUrl && (
                          <a
                            href={gazetteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-md border border-primary-accent px-3 py-1.5 text-xs font-medium text-primary-accent hover:bg-primary-accent/5"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            選挙公報PDF
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {socialLinks.map((link, idx) => (
                          <a
                            key={`${link.type}-${idx}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-mirai-border px-2.5 py-1.5 text-xs text-mirai-text-secondary hover:border-primary-accent hover:text-primary-accent"
                          >
                            {link.label || SOCIAL_LINK_LABELS[link.type]}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                        <Link
                          href={`/elections/${slug}/candidates/${candidate.id}`}
                          className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-primary-accent hover:underline"
                        >
                          詳しい政策・回答を見る
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 方針・争点別の横並び比較 */}
      {visibleCandidates.length > 0 && issueFields.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-mirai-text">
              争点別の考え方・方針比較
            </h2>
            <p className="mt-1 text-xs text-mirai-text-muted">
              各争点をクリックすると、{candidateTerm}
              全員分の整理内容と出典リンクを確認できます。
            </p>
          </div>
          <div className="space-y-3">
            {issueFields.map((issue) => (
              <details
                key={issue.key}
                className="rounded-xl border border-mirai-border bg-white p-4"
              >
                <summary className="cursor-pointer select-none font-bold text-mirai-text">
                  {issue.label}
                </summary>
                <div className="mt-4 grid gap-4 border-t border-mirai-border pt-4 sm:grid-cols-2">
                  {visibleCandidates.map((cand) => {
                    const answers = normalizeRecordTextMap(cand.issue_answers);
                    const answerText =
                      answers[issue.key] ?? "現時点で公表情報なし";
                    const sources = normalizePressSources(cand.press_sources);
                    return (
                      <div
                        key={cand.id}
                        className="rounded-lg border border-mirai-border bg-mirai-surface p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-mirai-text">
                            {cand.name}
                          </span>
                          <span className="text-xs text-mirai-text-muted">
                            {getPressSourceDisplayLabel(cand.source_category)}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-mirai-text-secondary whitespace-pre-wrap">
                          {answerText}
                        </p>
                        {sources.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {sources.map((src, i) => (
                              <a
                                key={`${src.url}-${i}`}
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-primary-accent hover:underline"
                              >
                                {src.title}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
