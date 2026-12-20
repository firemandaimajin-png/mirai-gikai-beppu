import { DEFAULT_ELECTION_POLICY_NOTE } from "@mirai-gikai/shared/elections/election-constants";
import {
  formatDateWithWeekdayJa,
  getCandidateTermByNoticeDate,
  hasAnyElectionResult,
  resolveEffectiveIssueFields,
} from "@mirai-gikai/shared/elections/election-utils";
import { CalendarDays, ChevronDown, Landmark, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { ElectionCandidatesExplorer } from "@/features/elections/client/components/election-candidates-explorer";
import { ElectionInterviewVoicesCard } from "@/features/elections/client/components/election-interview-voices-card";
import {
  fetchFeaturedElectionVoices,
  findElectionBySlug,
  findPublishedCandidatesByElectionId,
} from "@/features/elections/server/repositories/election-repository";
import { getElectionInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const election = await findElectionBySlug(slug);
  if (!election || !election.is_published) {
    return {
      title: "準備中 | 選挙特設ページ",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${election.title} | 選挙特設ページ`,
  };
}

export default async function ElectionSpecialPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const election = await findElectionBySlug(slug);

  if (!election || !election.is_published) {
    return (
      <Container className="py-12">
        <div className="rounded-xl border border-mirai-border bg-white p-8 text-center space-y-3">
          <h1 className="text-xl font-bold text-mirai-text">
            選挙特設ページは準備中です
          </h1>
          <p className="text-sm text-mirai-text-muted">
            公開準備が整い次第、こちらに掲載いたします。
          </p>
          <Link
            href="/"
            className="inline-block text-sm font-medium text-primary-accent hover:underline"
          >
            トップページへ戻る
          </Link>
        </div>
      </Container>
    );
  }

  const [candidates, interviewConfig, voices] = await Promise.all([
    findPublishedCandidatesByElectionId(election.id),
    getElectionInterviewConfig(election.id),
    fetchFeaturedElectionVoices(election.id),
  ]);
  const candidateTerm = getCandidateTermByNoticeDate(election.notice_date);
  const showResultsBadge = hasAnyElectionResult(candidates);
  const issueFields = resolveEffectiveIssueFields(election.issue_fields);
  const noticeLabel = formatDateWithWeekdayJa(election.notice_date);
  const earlyStartLabel = formatDateWithWeekdayJa(election.early_voting_start);
  const earlyEndLabel = formatDateWithWeekdayJa(election.early_voting_end);
  const votingLabel = formatDateWithWeekdayJa(election.voting_date);
  const updatedDate = election.updated_at.slice(0, 10);
  const updatedLabel = formatDateWithWeekdayJa(updatedDate) ?? updatedDate;

  return (
    <Container className="py-8 space-y-8">
      {/* ヘッダー */}
      <header className="rounded-2xl border border-brand-accent bg-brand-light p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-primary-accent">
            選挙特設ページ
          </span>
          {showResultsBadge && (
            <span className="rounded-full bg-mirai-badge-yellow px-3 py-1 text-xs font-bold text-mirai-text">
              開票結果・当選情報掲載中
            </span>
          )}
          <span className="ml-auto text-xs text-mirai-text-muted">
            最終更新：{updatedLabel}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-mirai-text sm:text-3xl">
          {election.title}
        </h1>

        <div className="grid gap-2 text-sm text-mirai-text-secondary sm:grid-cols-3">
          {noticeLabel && (
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-primary-accent" />
              <span>告示日：{noticeLabel}</span>
            </div>
          )}
          {(earlyStartLabel || earlyEndLabel) && (
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-primary-accent" />
              <span>
                期日前投票：{earlyStartLabel ?? ""}〜{earlyEndLabel ?? ""}
              </span>
            </div>
          )}
          {votingLabel && (
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-primary-accent" />
              <span>投開票日：{votingLabel}</span>
            </div>
          )}
        </div>
      </header>

      {/* 掲載基準・中立性ルール（折りたたみ） */}
      <details className="group rounded-xl border border-mirai-border bg-white p-4">
        <summary className="flex cursor-pointer select-none items-center justify-between gap-2 font-semibold text-mirai-text">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary-accent" />
            掲載基準・中立性ルール
          </span>
          <ChevronDown className="h-4 w-4 text-mirai-text-muted transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-3 border-t border-mirai-border pt-3 text-sm leading-relaxed text-mirai-text-secondary whitespace-pre-wrap">
          {election.policy_note || DEFAULT_ELECTION_POLICY_NOTE}
        </div>
      </details>

      {/* 候補者一覧・絞り込み・争点比較 */}
      <ElectionCandidatesExplorer
        slug={slug}
        candidateTerm={candidateTerm}
        candidates={candidates}
        issueFields={issueFields}
      />

      {/* 匿名AIインタビュー・みんなの生の声（一体カード） */}
      <ElectionInterviewVoicesCard
        slug={slug}
        hasPublicInterview={Boolean(interviewConfig)}
        voices={voices}
      />

      {/* 既存議会ページへの導線 */}
      <section className="rounded-xl border border-mirai-border bg-mirai-surface p-5 space-y-3">
        <div className="flex items-center gap-2 font-bold text-mirai-text">
          <Landmark className="h-4 w-4 text-primary-accent" />
          <span>{siteConfig.councilName}のこれまでの議論も見る</span>
        </div>
        <p className="text-sm text-mirai-text-secondary">
          本会議や委員会の議事録要約・一般質問の記録をあわせて確認できます。
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/committees"
            className="rounded-md border border-mirai-border bg-white px-3.5 py-2 text-sm font-medium text-primary-accent hover:border-primary-accent"
          >
            議事録要約を見る →
          </Link>
          <Link
            href="/politicians"
            className="rounded-md border border-mirai-border bg-white px-3.5 py-2 text-sm font-medium text-primary-accent hover:border-primary-accent"
          >
            議員紹介を見る →
          </Link>
        </div>
      </section>
    </Container>
  );
}
