import "server-only";

import { Vote } from "lucide-react";
import { ElectionAdminClient } from "../../client/components/election-admin-client";
import { loadElectionAdmin } from "../loaders/load-election-admin";

export async function ElectionAdminView({ slug }: { slug?: string }) {
  const { allSettings, settings, candidates, isNew } =
    await loadElectionAdmin(slug);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Vote className="size-6" />
          選挙特設ページ管理
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          市長選挙・市議会議員選挙などの特設ページ公開設定、トップページ導線、立候補予定者情報（AI要約・本人回答）を管理します。
        </p>
      </div>

      <ElectionAdminClient
        allSettings={allSettings}
        initialSettings={settings}
        initialCandidates={candidates}
        isNew={isNew}
      />
    </div>
  );
}
