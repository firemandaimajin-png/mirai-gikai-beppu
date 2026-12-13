import type { Metadata } from "next";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { GeneralQuestionsBrowser } from "@/features/general-questions/client/components/general-questions-browser";
import { loadGeneralQuestions } from "@/features/general-questions/server/loaders/load-general-questions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `一般質問`,
  description: `${siteConfig.councilName}の一般質問を、暮らしに関わるテーマ別・議員別の一問一答形式でわかりやすく確認できます。`,
};

type GeneralQuestionsPageProps = {
  searchParams: Promise<{ id?: string }>;
};

export default async function GeneralQuestionsPage({
  searchParams,
}: GeneralQuestionsPageProps) {
  const [{ id }, questions] = await Promise.all([
    searchParams,
    loadGeneralQuestions(),
  ]);

  return (
    <Container className="py-10">
      <div className="space-y-6">
        <header className="space-y-2">
          <p className="inline-flex rounded-full border border-brand-accent bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
            {siteConfig.councilName} 一般質問（一問一答）
          </p>
          <h1 className="text-2xl font-bold text-mirai-text">
            議員の質問と{siteConfig.municipalityKind}のこたえ（一般質問）
          </h1>
          <p className="text-sm text-mirai-text-secondary">
            暮らしやまちの課題について、議員が{siteConfig.municipalityKind}
            に質問し、{siteConfig.municipalityKind}
            が答えた内容（一般質問）をわかりやすくまとめました。気になるカードを選ぶと、詳しいやりとりや関連する議事録、議員のプロフィールを確認できます。
          </p>
        </header>
        {questions.length > 0 ? (
          <GeneralQuestionsBrowser
            questions={questions}
            initialSelectedId={id ?? null}
          />
        ) : (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-mirai-text-secondary">
            現在公開されている一般質問データはありません。
          </div>
        )}
      </div>
    </Container>
  );
}
