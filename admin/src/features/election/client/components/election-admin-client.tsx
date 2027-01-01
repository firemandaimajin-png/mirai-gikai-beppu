"use client";

import type {
  ElectionCandidateRecord,
  ElectionSettingsRecord,
} from "@mirai-gikai/shared/election/mayor-election";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ElectionCandidatesManager } from "./election-candidates-manager";
import { ElectionSettingsForm } from "./election-settings-form";

export function ElectionAdminClient({
  allSettings,
  initialSettings,
  initialCandidates,
  isNew = false,
}: {
  allSettings: ElectionSettingsRecord[];
  initialSettings: ElectionSettingsRecord | null;
  initialCandidates: ElectionCandidateRecord[];
  isNew?: boolean;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [candidates, setCandidates] = useState(initialCandidates);
  const [activeTab, setActiveTab] = useState(isNew ? "settings" : "candidates");

  useEffect(() => {
    setSettings(initialSettings);
    setCandidates(initialCandidates);
    setActiveTab(isNew || !initialSettings ? "settings" : "candidates");
  }, [initialSettings, initialCandidates, isNew]);

  function handleSelectElection(slug: string) {
    router.push(`/election?slug=${encodeURIComponent(slug)}`);
  }

  function handleCreateNew() {
    router.push("/election?slug=__new__");
  }

  function handleSavedSettings(saved: ElectionSettingsRecord) {
    setSettings(saved);
    if (isNew || !initialSettings || initialSettings.slug !== saved.slug) {
      router.push(`/election?slug=${encodeURIComponent(saved.slug)}`);
    }
    router.refresh();
  }

  const selectorValue = isNew ? "" : (settings?.slug ?? "");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="election-selector"
            className="text-sm font-semibold text-foreground"
          >
            管理対象の選挙：
          </label>
          <select
            id="election-selector"
            value={selectorValue}
            onChange={(e) => {
              if (e.target.value) {
                handleSelectElection(e.target.value);
              }
            }}
            className="h-9 min-w-[260px] rounded-md border border-input bg-background px-3 text-sm"
          >
            {isNew && (
              <option value="" disabled>
                （新規選挙を作成中）
              </option>
            )}
            {allSettings.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}（{item.isPublished ? "公開中" : "非公開"}）
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCreateNew}
        >
          <Plus className="mr-1.5 size-4" />
          新規選挙を追加
        </Button>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList>
          <TabsTrigger value="candidates" disabled={!settings}>
            立候補予定者（{candidates.length}名）
          </TabsTrigger>
          <TabsTrigger value="settings">公開設定・日程・ルール</TabsTrigger>
        </TabsList>

        <TabsContent value="candidates">
          <ElectionCandidatesManager
            key={settings?.slug ?? "new"}
            candidates={candidates}
            onChange={setCandidates}
            electionSlug={settings?.slug}
            electionId={settings?.id ?? null}
            issueFields={settings?.issueFields}
          />
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <ElectionSettingsForm
            key={isNew ? "__new__" : (settings?.slug ?? "default")}
            initial={isNew ? null : settings}
            onSaved={handleSavedSettings}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
