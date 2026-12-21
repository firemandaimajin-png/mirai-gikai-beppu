import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import {
  getElectionInterviewConfig,
  getElectionSettingBySlug,
  upsertElectionInterviewStatus,
} from "@/features/elections/server/repositories/election-repository";
import { InterviewConfigForm } from "@/features/interview-config/client/components/interview-config-form";
import { InterviewQuestionList } from "@/features/interview-config/client/components/interview-question-list";
import { findInterviewQuestionsByConfigId } from "@/features/interview-config/server/repositories/interview-config-repository";

export default async function ElectionInterviewEditPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireAdmin();
  const { slug } = await params;
  const election = await getElectionSettingBySlug(slug);

  if (!election) {
    notFound();
  }

  const config =
    (await getElectionInterviewConfig(election.id)) ??
    (await upsertElectionInterviewStatus(
      election.id,
      election.title,
      "closed"
    ));

  const questions = await findInterviewQuestionsByConfigId(config.id);

  return (
    <div className="container mx-auto space-y-8 py-8">
      <Link
        href={`/elections?electionId=${encodeURIComponent(election.id)}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        選挙設定に戻る
      </Link>

      <div>
        <h1 className="text-2xl font-bold">
          {election.title}：匿名AIインタビュー設定・質問編集
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          設定名・公開状態・モード・テーマ・知識ソース・予定時間・使用モデル・質問文・クイックリプライ選択肢を編集できます。
        </p>
      </div>

      <InterviewConfigForm electionSlug={slug} config={config} />

      <div className="space-y-4">
        <h2 className="text-xl font-bold">
          事前定義質問（{questions.length}問）
        </h2>
        <InterviewQuestionList
          interviewConfigId={config.id}
          questions={questions}
        />
      </div>
    </div>
  );
}
