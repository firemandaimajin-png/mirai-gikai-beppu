import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { ElectionReportsManager } from "@/features/elections/client/components/election-reports-manager";
import {
  getElectionSettingBySlug,
  listElectionInterviewReports,
} from "@/features/elections/server/repositories/election-repository";

export default async function ElectionReportsAdminPage({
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

  const reports = await listElectionInterviewReports(election.id);

  return (
    <div className="container mx-auto space-y-6 py-8">
      <Link
        href={`/elections?electionId=${encodeURIComponent(election.id)}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        選挙設定に戻る
      </Link>
      <div>
        <h1 className="text-2xl font-bold">
          {election.title}：みんなの生の声管理
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          回答の要約・本人公開同意・会話全文を確認し、管理者承認と特設ページへの掲載を切り替えます。
        </p>
      </div>
      <ElectionReportsManager slug={slug} initialReports={reports} />
    </div>
  );
}
