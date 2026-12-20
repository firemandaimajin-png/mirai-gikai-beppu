import { getElectionInterviewLPLink } from "@mirai-gikai/shared/elections/election-interview";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { findElectionBySlug } from "@/features/elections/server/repositories/election-repository";
import { getElectionInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";
import { InterviewChatClient } from "@/features/interview-session/client/components/interview-chat-client";
import { initializeInterviewChat } from "@/features/interview-session/server/loaders/initialize-interview-chat";

export const dynamic = "force-dynamic";

export default async function ElectionInterviewChatPage({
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

  const questions =
    interviewConfig.mode === "loop"
      ? await getInterviewQuestions(interviewConfig.id)
      : [];

  try {
    const { session, messages } = await initializeInterviewChat(
      null,
      interviewConfig.id
    );

    return (
      <InterviewChatClient
        interviewConfigId={interviewConfig.id}
        sessionId={session.id}
        billTitle={election.title}
        initialMessages={messages}
        mode={interviewConfig.mode}
        totalQuestions={questions.length}
        estimatedDuration={interviewConfig.estimated_duration}
        sessionStartedAt={session.started_at}
        hasRated={session.rating != null}
        initialNickname={session.nickname}
      />
    );
  } catch (error) {
    console.error("Failed to initialize election interview session:", error);
    return (
      <Container className="py-12">
        <div className="rounded-xl border border-mirai-border bg-white p-8 text-center space-y-3">
          <h1 className="text-lg font-bold text-mirai-text">
            AIインタビューを開始できませんでした
          </h1>
          <p className="text-sm text-mirai-text-muted">
            時間をおいてもう一度お試しください。
          </p>
          <Link
            href={getElectionInterviewLPLink(slug)}
            className="inline-block text-sm font-medium text-primary-accent hover:underline"
          >
            インタビュー案内ページに戻る
          </Link>
        </div>
      </Container>
    );
  }
}
