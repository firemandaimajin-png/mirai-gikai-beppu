"use client";

import {
  DEFAULT_ELECTION_POLICY_NOTE,
  DEFAULT_ISSUE_FIELDS,
  type ElectionIssueField,
} from "@mirai-gikai/shared/elections/election-constants";
import {
  formatVoteCountJa,
  getElectionResultBadgeLabel,
  normalizeElectionResult,
  normalizeIssueFields,
  resolveEffectiveIssueFields,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/elections/election-utils";
import { ArrowRight, Edit3, MessageSquare, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  createElectionSettingAction,
  deleteElectionCandidateAction,
  saveElectionSettingAction,
  toggleElectionCandidatePublishedAction,
  toggleElectionInterviewStatusAction,
} from "../../server/actions/election-actions";
import type {
  ElectionCandidateRow,
  ElectionInterviewConfigRow,
  ElectionSettingRow,
} from "../../server/repositories/election-repository";
import { CandidateForm } from "./candidate-form";

type ElectionManagerProps = {
  initialElections: ElectionSettingRow[];
  initialSelectedId: string | null;
  initialCandidates: ElectionCandidateRow[];
  initialInterviewConfig: ElectionInterviewConfigRow | null;
};

export function ElectionManager({
  initialElections,
  initialSelectedId,
  initialCandidates,
  initialInterviewConfig,
}: ElectionManagerProps) {
  const router = useRouter();
  const [elections, setElections] = useState(initialElections);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId
  );
  const [candidates, setCandidates] = useState(() =>
    sortCandidatesByKana(initialCandidates)
  );
  const [creatingElection, setCreatingElection] = useState(false);

  const selected = elections.find((e) => e.id === selectedId) ?? null;

  // 選挙設定フォーム state
  const [slug, setSlug] = useState(selected?.slug ?? "");
  const [title, setTitle] = useState(selected?.title ?? "");
  const [isPublished, setIsPublished] = useState(
    Boolean(selected?.is_published)
  );
  const [showOnTop, setShowOnTop] = useState(Boolean(selected?.show_on_top));
  const [noticeDate, setNoticeDate] = useState(selected?.notice_date ?? "");
  const [earlyVotingStart, setEarlyVotingStart] = useState(
    selected?.early_voting_start ?? ""
  );
  const [earlyVotingEnd, setEarlyVotingEnd] = useState(
    selected?.early_voting_end ?? ""
  );
  const [votingDate, setVotingDate] = useState(selected?.voting_date ?? "");
  const [policyNote, setPolicyNote] = useState(
    selected?.policy_note || DEFAULT_ELECTION_POLICY_NOTE
  );
  const [issueFields, setIssueFields] = useState<ElectionIssueField[]>(() =>
    selected
      ? normalizeIssueFields(selected.issue_fields)
      : [...DEFAULT_ISSUE_FIELDS]
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [interviewConfig, setInterviewConfig] = useState(
    initialInterviewConfig
  );
  const [togglingInterview, setTogglingInterview] = useState(false);

  // 候補者編集 state
  const [editingCandidate, setEditingCandidate] = useState<
    ElectionCandidateRow | "new" | null
  >(null);

  function loadSettingIntoForm(setting: ElectionSettingRow | null) {
    setSlug(setting?.slug ?? "");
    setTitle(setting?.title ?? "");
    setIsPublished(Boolean(setting?.is_published));
    setShowOnTop(Boolean(setting?.show_on_top));
    setNoticeDate(setting?.notice_date ?? "");
    setEarlyVotingStart(setting?.early_voting_start ?? "");
    setEarlyVotingEnd(setting?.early_voting_end ?? "");
    setVotingDate(setting?.voting_date ?? "");
    setPolicyNote(setting?.policy_note || DEFAULT_ELECTION_POLICY_NOTE);
    setIssueFields(
      setting
        ? normalizeIssueFields(setting.issue_fields)
        : [...DEFAULT_ISSUE_FIELDS]
    );
  }

  function handleSelectElection(id: string) {
    setCreatingElection(false);
    setEditingCandidate(null);
    setSelectedId(id);
    const target = elections.find((e) => e.id === id) ?? null;
    loadSettingIntoForm(target);
    router.push(`/elections?electionId=${encodeURIComponent(id)}`);
  }

  function handleStartNewElection() {
    setCreatingElection(true);
    setEditingCandidate(null);
    loadSettingIntoForm(null);
  }

  async function handleSaveSettings(event: React.FormEvent) {
    event.preventDefault();
    setSavingSettings(true);
    try {
      const payload = {
        slug,
        title,
        is_published: isPublished,
        show_on_top: showOnTop,
        notice_date: noticeDate,
        early_voting_start: earlyVotingStart,
        early_voting_end: earlyVotingEnd,
        voting_date: votingDate,
        policy_note: policyNote,
        issue_fields: issueFields.filter((f) => f.key.trim() && f.label.trim()),
      };
      if (creatingElection || !selected) {
        const created = await createElectionSettingAction(payload);
        setElections((prev) => [created, ...prev]);
        setSelectedId(created.id);
        setCreatingElection(false);
        setCandidates([]);
        toast.success("新しい選挙を作成しました");
        router.push(`/elections?electionId=${encodeURIComponent(created.id)}`);
      } else {
        const updated = await saveElectionSettingAction(selected.id, payload);
        setElections((prev) =>
          prev.map((e) => (e.id === updated.id ? updated : e))
        );
        toast.success("選挙設定を保存しました");
        router.refresh();
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "選挙設定を保存できませんでした"
      );
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleToggleCandidatePublish(
    cand: ElectionCandidateRow,
    next: boolean
  ) {
    try {
      const updated = await toggleElectionCandidatePublishedAction(
        cand.id,
        next
      );
      setCandidates((prev) =>
        sortCandidatesByKana(
          prev.map((c) => (c.id === updated.id ? updated : c))
        )
      );
      toast.success(
        next ? `${cand.name} を公開しました` : `${cand.name} を非公開にしました`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "公開切替に失敗しました"
      );
    }
  }

  async function handleToggleInterview(checked: boolean) {
    if (!selected) return;
    setTogglingInterview(true);
    try {
      const updated = await toggleElectionInterviewStatusAction({
        electionId: selected.id,
        electionTitle: selected.title,
        electionSlug: selected.slug,
        isPublic: checked,
      });
      setInterviewConfig(updated);
      toast.success(
        checked
          ? "匿名AIインタビューを公開しました"
          : "匿名AIインタビューを非公開にしました"
      );
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "インタビュー設定の更新に失敗しました"
      );
    } finally {
      setTogglingInterview(false);
    }
  }

  async function handleDeleteCandidate(cand: ElectionCandidateRow) {
    if (!window.confirm(`「${cand.name}」を削除しますか？`)) return;
    try {
      await deleteElectionCandidateAction(cand.id, cand.election_slug);
      setCandidates((prev) => prev.filter((c) => c.id !== cand.id));
      toast.success(`${cand.name} を削除しました`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "削除に失敗しました"
      );
    }
  }

  return (
    <div className="space-y-8">
      {/* 選挙セレクタ・新規追加 */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Label htmlFor="election-selector">対象選挙:</Label>
          {elections.length > 0 ? (
            <select
              id="election-selector"
              value={creatingElection ? "" : (selectedId ?? "")}
              onChange={(e) => handleSelectElection(e.target.value)}
              className="rounded-md border bg-background p-2 text-sm"
            >
              {elections.map((el) => (
                <option key={el.id} value={el.id}>
                  {el.title} ({el.slug})
                </option>
              ))}
            </select>
          ) : (
            <span className="text-sm text-muted-foreground">
              選挙が未登録です
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleStartNewElection}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          新しい選挙を追加
        </Button>
      </section>

      {/* 選挙設定フォーム */}
      {(selected || creatingElection) && (
        <form
          onSubmit={handleSaveSettings}
          className="space-y-5 rounded-lg border bg-card p-4 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <h2 className="text-lg font-bold">
              {creatingElection ? "新しい選挙を作成" : "選挙設定・日程・争点"}
            </h2>
            {!creatingElection && selected && (
              <span className="text-xs text-muted-foreground">
                公開URL: /elections/{selected.slug}
              </span>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="el-title">選挙タイトル（必須）</Label>
              <Input
                id="el-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="例: 2026年 市議会議員選挙"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="el-slug">
                URLスラッグ（必須・半角英数字とハイフン）
              </Label>
              <Input
                id="el-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
                placeholder="例: 2026-council"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <Label htmlFor="el-published">特設ページを公開する</Label>
                <p className="text-xs text-muted-foreground">
                  OFF時は「準備中（noindex）」表示になります
                </p>
              </div>
              <Switch
                id="el-published"
                checked={isPublished}
                onCheckedChange={setIsPublished}
              />
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <Label htmlFor="el-show-top">
                  トップページに特設バナーを表示
                </Label>
                <p className="text-xs text-muted-foreground">
                  公開ONかつ本スイッチONのときのみ表示されます
                </p>
              </div>
              <Switch
                id="el-show-top"
                checked={showOnTop}
                onCheckedChange={setShowOnTop}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="el-notice">告示日</Label>
              <Input
                id="el-notice"
                type="date"
                value={noticeDate}
                onChange={(e) => setNoticeDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="el-early-start">期日前投票 開始日</Label>
              <Input
                id="el-early-start"
                type="date"
                value={earlyVotingStart}
                onChange={(e) => setEarlyVotingStart(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="el-early-end">期日前投票 終了日</Label>
              <Input
                id="el-early-end"
                type="date"
                value={earlyVotingEnd}
                onChange={(e) => setEarlyVotingEnd(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="el-voting">投開票日</Label>
              <Input
                id="el-voting"
                type="date"
                value={votingDate}
                onChange={(e) => setVotingDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="el-policy-note">掲載基準・中立性ルール文面</Label>
            <Textarea
              id="el-policy-note"
              rows={4}
              value={policyNote}
              onChange={(e) => setPolicyNote(e.target.value)}
            />
          </div>

          {/* 動的争点項目 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>争点比較項目（空の場合は標準4分野を使用）</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setIssueFields((prev) => [
                    ...prev,
                    { key: `issue_${prev.length + 1}`, label: "" },
                  ])
                }
              >
                <Plus className="mr-1 h-4 w-4" />
                争点を追加
              </Button>
            </div>
            {issueFields.map((field, idx) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: 編集中の争点リスト行の識別用
                key={`issue-field-${idx}`}
                className="grid gap-2 sm:grid-cols-[200px_1fr_auto]"
              >
                <Input
                  value={field.key}
                  placeholder="キー（例: economy）"
                  onChange={(e) =>
                    setIssueFields((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, key: e.target.value } : item
                      )
                    )
                  }
                />
                <Input
                  value={field.label}
                  placeholder="表示名（例: 経済・産業・観光）"
                  onChange={(e) =>
                    setIssueFields((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item
                      )
                    )
                  }
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="争点を削除"
                  onClick={() =>
                    setIssueFields((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <Button type="submit" disabled={savingSettings}>
            {savingSettings
              ? "保存中..."
              : creatingElection
                ? "選挙を作成"
                : "選挙設定を保存"}
          </Button>
        </form>
      )}

      {/* 匿名AIインタビュー（みんなの生の声）カード */}
      {selected && !creatingElection && (
        <section className="rounded-lg border bg-card p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" />
                <h2 className="text-lg font-bold">
                  匿名AIインタビュー（みんなの生の声）
                </h2>
                <Badge
                  variant={
                    interviewConfig?.status === "public"
                      ? "default"
                      : "secondary"
                  }
                >
                  {interviewConfig?.status === "public" ? "公開中" : "非公開"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                ON
                にすると一括回答モード（bulk）＋標準4問で公開され、特設ページから回答できるようになります。
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="el-interview-public"
                checked={interviewConfig?.status === "public"}
                disabled={togglingInterview}
                onCheckedChange={handleToggleInterview}
                aria-label="匿名AIインタビューを公開する"
              />
              {interviewConfig && (
                <Link
                  href={`/elections/${selected.slug}/interview/${interviewConfig.id}/edit`}
                >
                  <Button type="button" variant="outline" size="sm">
                    <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                    質問を編集
                  </Button>
                </Link>
              )}
              <Link href={`/election/${selected.slug}/reports`}>
                <Button type="button" variant="outline" size="sm">
                  みんなの生の声を管理
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 候補者一覧または編集フォーム */}
      {selected && !creatingElection && (
        <section className="space-y-4">
          {editingCandidate ? (
            <CandidateForm
              electionId={selected.id}
              electionSlug={selected.slug}
              issueFields={resolveEffectiveIssueFields(selected.issue_fields)}
              candidate={editingCandidate === "new" ? null : editingCandidate}
              onCancel={() => setEditingCandidate(null)}
              onSaved={() => {
                setEditingCandidate(null);
                router.refresh();
              }}
            />
          ) : (
            <div className="space-y-4 rounded-lg border bg-card p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">
                  候補者一覧（五十音順・{candidates.length}名）
                </h2>
                <Button
                  type="button"
                  onClick={() => setEditingCandidate("new")}
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  候補者を追加
                </Button>
              </div>

              {candidates.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  まだ候補者が登録されていません。
                </p>
              ) : (
                <div className="divide-y rounded-md border">
                  {candidates.map((cand) => {
                    const resultBadge = getElectionResultBadgeLabel(
                      normalizeElectionResult(cand.election_result)
                    );
                    const formattedVotes = formatVoteCountJa(cand.vote_count);
                    return (
                      <div
                        key={cand.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">{cand.name}</span>
                            {cand.kana && (
                              <span className="text-xs text-muted-foreground">
                                （{cand.kana}）
                              </span>
                            )}
                            <Badge variant="outline">{cand.status}</Badge>
                            {cand.district && (
                              <Badge variant="secondary">{cand.district}</Badge>
                            )}
                            {resultBadge && <Badge>{resultBadge}</Badge>}
                            {formattedVotes && (
                              <span className="text-xs font-medium text-muted-foreground">
                                得票数：{formattedVotes}
                              </span>
                            )}
                          </div>
                          {cand.party_support && (
                            <p className="text-xs text-muted-foreground">
                              {cand.party_support}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={cand.is_published}
                              onCheckedChange={(checked) =>
                                handleToggleCandidatePublish(cand, checked)
                              }
                              aria-label={`${cand.name} を公開`}
                            />
                            <span className="text-xs">
                              {cand.is_published ? "公開" : "非公開"}
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingCandidate(cand)}
                          >
                            <Edit3 className="mr-1 h-3.5 w-3.5" />
                            編集
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteCandidate(cand)}
                          >
                            <Trash2 className="mr-1 h-3.5 w-3.5" />
                            削除
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
