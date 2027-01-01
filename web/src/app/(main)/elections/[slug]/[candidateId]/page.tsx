import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CandidateDetailView } from "@/features/election/server/components/candidate-detail-view";
import { ElectionPreparingView } from "@/features/election/server/components/election-detail-view";
import { loadPublicCandidateDetailPage } from "@/features/election/server/loaders/load-election-page";
import { ELECTION_CONSTANTS } from "@/lib/electionConstants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; candidateId: string }>;
}): Promise<Metadata> {
  if (!ELECTION_CONSTANTS.enableCandidateDetailPage) {
    return { title: "選挙特設ページ | みらいぎかいっち＠大分市" };
  }
  const { slug, candidateId } = await params;
  const { settings, isVisible, candidate } =
    await loadPublicCandidateDetailPage(slug, candidateId);
  if (!settings || !isVisible || !candidate) {
    return {
      title: "立候補予定者情報 | みらいぎかいっち＠大分市",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${candidate.name} | ${settings.title} | みらいぎかいっち＠大分市`,
    description: `${settings.title}における${candidate.name}氏の経歴・報道整理・公式リンクを掲載しています。`,
  };
}

export default async function CandidateDetailPage({
  params,
}: {
  params: Promise<{ slug: string; candidateId: string }>;
}) {
  if (!ELECTION_CONSTANTS.enableCandidateDetailPage) {
    notFound();
  }

  const { slug, candidateId } = await params;
  const { settings, isVisible, candidate } =
    await loadPublicCandidateDetailPage(slug, candidateId);

  if (!settings) {
    notFound();
  }

  if (!isVisible) {
    return <ElectionPreparingView />;
  }

  if (!candidate) {
    notFound();
  }

  return <CandidateDetailView settings={settings} candidate={candidate} />;
}
