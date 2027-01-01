import {
  getElectionInterviewLPLink,
  getElectionSpecialLink,
} from "@mirai-gikai/shared/elections/election-interview";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { findElectionBySlug } from "@/features/elections/server/repositories/election-repository";
import { getElectionInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";

export const dynamic = "force-dynamic";

export default async function ElectionInterviewDisclosurePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const election = await findElectionBySlug(slug);

  if (!election?.is_published) {
    notFound();
  }

  const interviewConfig = await getElectionInterviewConfig(election.id);
  if (!interviewConfig) {
    notFound();
  }

  const questions = await getInterviewQuestions(interviewConfig.id);

  return (
    <Container className="py-8 max-w-3xl space-y-6">
      <Link
        href={getElectionInterviewLPLink(slug)}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary-accent hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        インタビュー案内ページに戻る
      </Link>

      <div className="rounded-2xl border border-mirai-border bg-white p-6 space-y-6">
        <div className="space-y-2 border-b border-mirai-border pb-4">
          <h1 className="text-2xl font-bold text-mirai-text">
            AIインタビューの情報開示
          </h1>
          <p className="text-sm text-mirai-text-secondary">
            対象：
            <Link
              href={getElectionSpecialLink(slug)}
              className="text-primary-accent hover:underline"
            >
              {election.title}
            </Link>
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-mirai-text">
            AIの進行・中立性ルール
          </h2>
          <p className="text-sm leading-relaxed text-mirai-text-secondary whitespace-pre-wrap">
            {interviewConfig.knowledge_source ||
              "特定の候補者・政党を推奨または批判せず、中立的な立場でお話を伺います。"}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-mirai-text">
            事前定義された質問一覧（{questions.length}問）
          </h2>
          <ol className="space-y-3">
            {questions.map((q) => (
              <li
                key={q.id}
                className="rounded-lg border border-mirai-border bg-mirai-surface p-4 text-sm text-mirai-text-secondary"
              >
                <span className="font-bold text-mirai-text">
                  Q{q.question_order}.{" "}
                </span>
                {q.question}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Container>
  );
}
