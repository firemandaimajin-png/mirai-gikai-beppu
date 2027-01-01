import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ElectionInterviewLPView } from "@/features/elections/server/components/election-interview-lp-view";
import { findElectionBySlug } from "@/features/elections/server/repositories/election-repository";
import { getElectionInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { getLatestInterviewSession } from "@/features/interview-session/server/loaders/get-latest-interview-session";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const election = await findElectionBySlug(slug);
  if (!election?.is_published) {
    return {
      title: "準備中 | 匿名AIインタビュー",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `匿名AIインタビュー - ${election.title}`,
  };
}

export default async function ElectionInterviewLPPage({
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

  const latestSession = await getLatestInterviewSession(interviewConfig.id);

  return (
    <ElectionInterviewLPView
      election={election}
      interviewConfig={interviewConfig}
      sessionInfo={latestSession}
    />
  );
}
