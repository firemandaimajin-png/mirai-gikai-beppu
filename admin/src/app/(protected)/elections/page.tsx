import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { ElectionManager } from "@/features/elections/client/components/election-manager";
import {
  getElectionInterviewConfig,
  listElectionCandidates,
  listElectionSettings,
} from "@/features/elections/server/repositories/election-repository";

export default async function ElectionsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ electionId?: string }>;
}) {
  await requireAdmin();
  const { electionId } = await searchParams;
  const elections = await listElectionSettings();
  const selectedId =
    elections.find((e) => e.id === electionId)?.id ?? elections[0]?.id ?? null;
  const [candidates, interviewConfig] = selectedId
    ? await Promise.all([
        listElectionCandidates(selectedId),
        getElectionInterviewConfig(selectedId),
      ])
    : [[], null];

  return (
    <div className="container mx-auto space-y-6 py-8">
      <div>
        <h1 className="text-2xl font-bold">選挙特設ページ管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          選挙設定・日程・動的争点・候補者プロフィール・AI要約・本人回答を管理します。
        </p>
      </div>
      <ElectionManager
        key={selectedId ?? "empty"}
        initialElections={elections}
        initialSelectedId={selectedId}
        initialCandidates={candidates}
        initialInterviewConfig={interviewConfig}
      />
    </div>
  );
}
