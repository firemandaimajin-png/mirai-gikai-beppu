import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { getElectionSettingBySlug } from "@/features/elections/server/repositories/election-repository";
import { InterviewQuestionList } from "@/features/interview-config/client/components/interview-question-list";
import { getInterviewConfigById } from "@/features/interview-config/server/loaders/get-interview-config";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";

interface ElectionInterviewEditPageProps {
  params: Promise<{
    slug: string;
    configId: string;
  }>;
}

export default async function ElectionInterviewEditPage({
  params,
}: ElectionInterviewEditPageProps) {
  await requireAdmin();
  const { slug, configId } = await params;
  const [election, config] = await Promise.all([
    getElectionSettingBySlug(slug),
    getInterviewConfigById(configId),
  ]);

  if (!election || !config || config.election_id !== election.id) {
    notFound();
  }

  const questions = await getInterviewQuestions(config.id);

  return (
    <div className="container mx-auto space-y-6 py-8">
      <Link
        href={`/elections?electionId=${encodeURIComponent(election.id)}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        選挙特設ページ管理に戻る
      </Link>

      <div>
        <h1 className="text-2xl font-bold">匿名AIインタビュー質問編集</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          「{election.title}」のインタビュー質問を編集します。
        </p>
      </div>

      <InterviewQuestionList
        interviewConfigId={config.id}
        questions={questions}
      />
    </div>
  );
}
