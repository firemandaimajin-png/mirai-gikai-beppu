import {
  getElectionInterviewDisclosureLink,
  getElectionSpecialLink,
} from "@mirai-gikai/shared/elections/election-interview";
import { ArrowRight, MessageSquare, ShieldCheck, Undo2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import { InterviewActionButtons } from "@/features/interview-config/client/components/interview-action-buttons";
import type { InterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { formatEstimatedDuration } from "@/features/interview-config/shared/utils/format-estimated-duration";
import { InterviewStatusBadge } from "@/features/interview-session/client/components/interview-status-badge";
import type { LatestInterviewSession } from "@/features/interview-session/server/loaders/get-latest-interview-session";
import type { PublicElectionSetting } from "../repositories/election-repository";

type ElectionInterviewLPViewProps = {
  election: PublicElectionSetting;
  interviewConfig: InterviewConfig;
  sessionInfo: LatestInterviewSession | null;
};

export function ElectionInterviewLPView({
  election,
  interviewConfig,
  sessionInfo,
}: ElectionInterviewLPViewProps) {
  const durationLabel = formatEstimatedDuration(
    interviewConfig.estimated_duration
  );

  return (
    <div className="min-h-dvh bg-mirai-surface py-10 px-4">
      <div className="mx-auto max-w-xl space-y-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="inline-flex items-center justify-center rounded-2xl bg-primary px-6 py-2">
            <span className="text-sm font-medium text-white">
              {siteConfig.interviewTone.talkBadgeLabel}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-mirai-text leading-relaxed">
            選挙や{siteConfig.municipalityKind}政についての
            <br />
            匿名AIインタビュー
          </h1>
          <Link
            href={getElectionSpecialLink(election.slug)}
            className="inline-flex items-center rounded-xl bg-white px-4 py-2 text-sm font-bold text-mirai-text hover:bg-mirai-surface-warm"
          >
            {election.title}
          </Link>
          {sessionInfo && <InterviewStatusBadge status={sessionInfo.status} />}
        </div>

        <div className="rounded-2xl border border-mirai-border bg-white p-6 space-y-4">
          <div className="flex items-start gap-3">
            <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-primary-accent" />
            <div className="space-y-1 text-sm text-mirai-text-secondary">
              <p className="font-bold text-mirai-text">
                有権者の方もそうでない方も歓迎します
              </p>
              <p>
                投票に行く予定・行かない理由、これからのまちに望むことなど、AIが中立的な立場でお聞きします（所要時間目安：
                {durationLabel}）。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary-accent" />
            <div className="space-y-1 text-sm text-mirai-text-secondary">
              <p className="font-bold text-mirai-text">匿名・公開選択制</p>
              <p>
                本名・連絡先などの個人情報は入力不要です。インタビュー完了後にレポートを「公開する／非公開にする」を選べます。
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <InterviewActionButtons
            electionSlug={election.slug}
            interviewConfigId={interviewConfig.id}
            sessionInfo={sessionInfo}
          />
        </div>

        <div className="flex flex-col items-center gap-3 pt-2">
          <Link
            href={getElectionInterviewDisclosureLink(election.slug)}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary-accent hover:underline"
          >
            <span>AIインタビューの情報開示・設問を確認する</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href={getElectionSpecialLink(election.slug)}>
            <Button type="button" variant="outline" size="sm">
              <Undo2 className="mr-1.5 h-4 w-4" />
              選挙特設ページに戻る
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
