import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ElectionDetailView,
  ElectionPreparingView,
} from "@/features/election/server/components/election-detail-view";
import { loadPublicElectionPage } from "@/features/election/server/loaders/load-election-page";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { settings, isVisible } = await loadPublicElectionPage(slug);
  if (!settings) {
    return { title: "選挙特設ページ | みらいぎかいっち＠大分市" };
  }
  if (!isVisible) {
    return {
      title: `${settings.title}（準備中） | みらいぎかいっち＠大分市`,
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${settings.title} | みらいぎかいっち＠大分市`,
    description: `${settings.title}の日程・立候補予定者・争点比較を中立かつ公平に掲載しています。`,
  };
}

export default async function ElectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { settings, isVisible, candidates, hasInterview, voices } =
    await loadPublicElectionPage(slug);

  if (!settings) {
    notFound();
  }

  if (!isVisible) {
    return <ElectionPreparingView />;
  }

  return (
    <ElectionDetailView
      settings={settings}
      candidates={candidates}
      hasInterview={hasInterview}
      voices={voices}
    />
  );
}
