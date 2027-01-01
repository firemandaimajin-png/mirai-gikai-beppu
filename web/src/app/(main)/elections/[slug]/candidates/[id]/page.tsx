import {
  COMMON_QUESTIONS,
  SOCIAL_LINK_LABELS,
} from "@mirai-gikai/shared/elections/election-constants";
import {
  formatDateWithWeekdayJa,
  formatVoteCountJa,
  getCandidateTermByNoticeDate,
  getElectionResultBadgeLabel,
  getPressSourceDisplayLabel,
  normalizeElectionResult,
  normalizeHttpUrl,
  normalizePressSources,
  normalizeRecordTextMap,
  normalizeSocialLinks,
  resolveEffectiveIssueFields,
} from "@mirai-gikai/shared/elections/election-utils";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  MessageSquareText,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import {
  findElectionBySlug,
  findPublishedCandidateById,
} from "@/features/elections/server/repositories/election-repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}): Promise<Metadata> {
  const { slug, id } = await params;
  const election = await findElectionBySlug(slug);
  if (!election?.is_published) {
    return {
      title: "準備中 | 選挙特設ページ",
      robots: { index: false, follow: false },
    };
  }
  const candidate = await findPublishedCandidateById(election.id, id);
  if (!candidate) {
    return {
      title: "候補者が見つかりません",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${candidate.name} | ${election.title}`,
  };
}

export default async function ElectionCandidateDetailPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
  const election = await findElectionBySlug(slug);
  const candidate = election?.is_published
    ? await findPublishedCandidateById(election.id, id)
    : null;

  if (!election || !election.is_published || !candidate) {
    return (
      <Container className="py-12">
        <div className="rounded-xl border border-mirai-border bg-white p-8 text-center space-y-3">
          <p className="text-sm text-mirai-text-muted">
            指定された候補者情報は見つかりませんでした。
          </p>
          <Link
            href={`/elections/${slug}`}
            className="inline-block text-sm font-medium text-primary-accent hover:underline"
          >
            特設ページへ戻る
          </Link>
        </div>
      </Container>
    );
  }

  const candidateTerm = getCandidateTermByNoticeDate(election.notice_date);
  const resultBadge = getElectionResultBadgeLabel(
    normalizeElectionResult(candidate.election_result)
  );
  const voteCountLabel = formatVoteCountJa(candidate.vote_count);
  const avatarUrl = normalizeHttpUrl(candidate.avatar_url);
  const gazetteUrl = normalizeHttpUrl(candidate.gazette_url);
  const gazetteDateLabel = formatDateWithWeekdayJa(
    candidate.gazette_published_at
  );
  const answeredAtLabel = formatDateWithWeekdayJa(candidate.answered_at);
  const socialLinks = normalizeSocialLinks(candidate.social_links);
  const pressSources = normalizePressSources(candidate.press_sources);
  const issueFields = resolveEffectiveIssueFields(election.issue_fields);
  const issueAnswers = normalizeRecordTextMap(candidate.issue_answers);
  const directAnswers = normalizeRecordTextMap(candidate.direct_answers);

  return (
    <Container className="py-8 space-y-6">
      <Link
        href={`/elections/${slug}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary-accent hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        {election.title}（{candidateTerm}一覧）に戻る
      </Link>

      {/* プロフィール */}
      <section className="rounded-2xl border border-mirai-border bg-white p-6 space-y-4">
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="aspect-square w-32 shrink-0 overflow-hidden rounded-xl border border-mirai-border bg-mirai-surface-grouped flex items-center justify-center">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={`${candidate.name}の似顔絵`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 p-2 text-center text-xs text-mirai-text-muted">
                <UserRound className="h-7 w-7" />
                <span>似顔絵作成中</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-mirai-text">
                {candidate.name}
              </h1>
              {candidate.kana && (
                <span className="text-sm text-mirai-text-muted">
                  （{candidate.kana}）
                </span>
              )}
              <span className="rounded-full bg-mirai-surface-tag px-2.5 py-0.5 text-xs font-medium text-mirai-text-secondary">
                {candidate.status}
              </span>
              {candidate.age !== null && (
                <span className="text-sm text-mirai-text-muted">
                  {candidate.age}歳
                </span>
              )}
              {candidate.district && (
                <span className="rounded-full bg-mirai-surface-grouped px-2.5 py-0.5 text-xs text-mirai-text-secondary">
                  {candidate.district}
                </span>
              )}
              {resultBadge && (
                <span className="rounded-full border border-brand-accent bg-mirai-badge-yellow px-3 py-0.5 text-xs font-bold text-mirai-text">
                  {resultBadge}
                </span>
              )}
              {voteCountLabel && (
                <span className="text-sm font-semibold text-mirai-text">
                  得票数：{voteCountLabel}
                </span>
              )}
            </div>

            {candidate.party_support && (
              <p className="text-sm font-medium text-mirai-text-subtle">
                {candidate.party_support}
              </p>
            )}

            {candidate.profile_summary && (
              <p className="text-sm leading-relaxed text-mirai-text-secondary whitespace-pre-wrap">
                {candidate.profile_summary}
              </p>
            )}

            {candidate.policy_tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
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
          </div>
        </div>

        {/* SNS・選挙公報PDF */}
        {(gazetteUrl || socialLinks.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 border-t border-mirai-border pt-4">
            {gazetteUrl && (
              <a
                href={gazetteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-primary-accent px-3 py-1.5 text-xs font-medium text-primary-accent hover:bg-primary-accent/5"
              >
                <FileText className="h-3.5 w-3.5" />
                選挙公報PDFを開く
                {gazetteDateLabel && <span>（{gazetteDateLabel}確認）</span>}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {socialLinks.map((link, idx) => (
              <a
                key={`${link.type}-${idx}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-mirai-border px-3 py-1.5 text-xs text-mirai-text-secondary hover:border-primary-accent hover:text-primary-accent"
              >
                {link.label || SOCIAL_LINK_LABELS[link.type]}
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}
      </section>

      {/* 情報源ベース整理 & 争点別方針 */}
      <section className="rounded-2xl border border-mirai-border bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-mirai-text">
            政策・主張の整理
          </h2>
          <span className="rounded-full bg-mirai-surface-grouped px-3 py-1 text-xs font-medium text-mirai-text-secondary">
            {getPressSourceDisplayLabel(candidate.source_category)}
          </span>
        </div>

        {candidate.press_summary && (
          <p className="text-sm leading-relaxed text-mirai-text-secondary whitespace-pre-wrap">
            {candidate.press_summary}
          </p>
        )}

        <div className="space-y-3">
          {issueFields.map((issue) => (
            <div
              key={issue.key}
              className="rounded-lg border border-mirai-border bg-mirai-surface p-4 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-mirai-text">
                {issue.label}
              </h3>
              <p className="text-sm leading-relaxed text-mirai-text-secondary whitespace-pre-wrap">
                {issueAnswers[issue.key] ?? "現時点で公表情報なし"}
              </p>
            </div>
          ))}
        </div>

        {(pressSources.length > 0 || candidate.source_note) && (
          <div className="border-t border-mirai-border pt-4 space-y-2">
            <h3 className="text-sm font-bold text-mirai-text">
              出典・参考資料
            </h3>
            {pressSources.length > 0 && (
              <ul className="space-y-1 text-xs">
                {pressSources.map((src, i) => (
                  <li key={`${src.url}-${i}`}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary-accent hover:underline"
                    >
                      {src.title}
                      {src.date && (
                        <span className="text-mirai-text-muted">
                          （{src.date}）
                        </span>
                      )}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {candidate.source_note && (
              <p className="text-xs text-mirai-text-muted whitespace-pre-wrap">
                {candidate.source_note}
              </p>
            )}
          </div>
        )}
      </section>

      {/* 本人・事務所回答 */}
      <section className="rounded-2xl border border-mirai-border bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-mirai-text">
            <MessageSquareText className="h-5 w-5 text-primary-accent" />
            ご本人・事務所からの回答
          </h2>
          <div className="flex items-center gap-2 text-xs text-mirai-text-muted">
            <span className="rounded-full bg-mirai-surface-tag px-2.5 py-0.5 font-medium text-mirai-text-secondary">
              {candidate.contact_status}
            </span>
            {answeredAtLabel && <span>回答日：{answeredAtLabel}</span>}
          </div>
        </div>

        {candidate.direct_headline && (
          <div className="rounded-lg bg-brand-light p-3 text-sm font-semibold text-mirai-text">
            注目政策：{candidate.direct_headline}
          </div>
        )}

        <div className="space-y-3">
          {COMMON_QUESTIONS.map((q) => (
            <div
              key={q.key}
              className="rounded-lg border border-mirai-border p-4 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-mirai-text">{q.label}</h3>
              <p className="text-sm leading-relaxed text-mirai-text-secondary whitespace-pre-wrap">
                {directAnswers[q.key] ?? "未回答"}
              </p>
            </div>
          ))}
        </div>
      </section>
    </Container>
  );
}
