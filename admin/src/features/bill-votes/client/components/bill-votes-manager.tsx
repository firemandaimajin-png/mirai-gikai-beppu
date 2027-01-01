"use client";

import { Save, Trash2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { deleteBillVote } from "../../server/actions/delete-bill-vote";
import { upsertBillVote } from "../../server/actions/upsert-bill-vote";
import {
  type BillVoteMember,
  type BillVoteRecord,
  type BillVoteResult,
  type RosterPolitician,
  VOTE_RESULT_LABELS,
  VOTE_RESULT_OPTIONS,
} from "../../shared/types";
import {
  applyBulkVoteResult,
  buildInitialBillVotes,
  groupVotesByFaction,
  summarizeVoteCounts,
} from "../../shared/utils/bill-vote-editor";

type BillVotesManagerProps = {
  billId: string;
  defaultBillNumber: string;
  defaultTargetTitle: string;
  existingVote: BillVoteRecord | null;
  roster: RosterPolitician[];
};

export function BillVotesManager({
  billId,
  defaultBillNumber,
  defaultTargetTitle,
  existingVote,
  roster,
}: BillVotesManagerProps) {
  const router = useRouter();
  const [billNumber, setBillNumber] = useState(
    existingVote?.billNumber ?? defaultBillNumber
  );
  const [targetTitle, setTargetTitle] = useState(
    existingVote?.targetTitle ?? defaultTargetTitle
  );
  const [meeting, setMeeting] = useState(existingVote?.meeting ?? "");
  const [decisionDate, setDecisionDate] = useState(
    existingVote?.decisionDate ?? ""
  );
  const [sourceUrl, setSourceUrl] = useState(existingVote?.sourceUrl ?? "");
  const [sourcePage, setSourcePage] = useState(
    String(existingVote?.sourcePage ?? 1)
  );
  const [scopeNote, setScopeNote] = useState(existingVote?.scopeNote ?? "");
  const [votes, setVotes] = useState<BillVoteMember[]>(() =>
    buildInitialBillVotes(roster, existingVote?.votes)
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const counts = summarizeVoteCounts(votes);
  const factionGroups = groupVotesByFaction(votes);

  const handleMemberResultChange = (index: number, result: BillVoteResult) => {
    setVotes((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, result } : item))
    );
  };

  const handleBulkApply = (result: BillVoteResult) => {
    setVotes((prev) => applyBulkVoteResult(prev, result, true));
  };

  const handleSave = async () => {
    setSaveError(null);
    setIsSaving(true);
    try {
      const parsedPage = Number.parseInt(sourcePage, 10);
      const result = await upsertBillVote(billId, {
        billNumber,
        targetTitle,
        meeting,
        decisionDate,
        sourceUrl,
        sourcePage: Number.isNaN(parsedPage) ? 1 : parsedPage,
        scopeNote: scopeNote || null,
        votes,
      });

      if (result.success) {
        toast.success("議会の賛否データを保存しました");
        router.refresh();
      } else {
        const message = result.error ?? "保存に失敗しました";
        setSaveError(message);
        toast.error(message);
      }
    } catch {
      const message = "予期しないエラーが発生しました";
      setSaveError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!existingVote) return;
    if (!confirm("この議案の賛否データを削除してもよろしいですか？")) return;

    setIsDeleting(true);
    try {
      const result = await deleteBillVote(billId);
      if (result.success) {
        toast.success("議会の賛否データを削除しました");
        setVotes(buildInitialBillVotes(roster));
        router.refresh();
      } else {
        toast.error(result.error ?? "削除に失敗しました");
      }
    } catch {
      toast.error("予期しないエラーが発生しました");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            議会の賛否（議決結果賛否一覧表）
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>賛成: {counts.forCount}</span>
            <span>反対: {counts.againstCount}</span>
            <span>欠席: {counts.absentCount}</span>
            <span>退席: {counts.withdrawnCount}</span>
            <span>除斥: {counts.excludedCount}</span>
            <span>議長: {counts.chairCount}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="vote-bill-number">議案番号（必須）</Label>
            <Input
              id="vote-bill-number"
              value={billNumber}
              onChange={(e) => setBillNumber(e.target.value)}
              placeholder="例: 議第94号"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vote-decision-date">議決日（必須）</Label>
            <Input
              id="vote-decision-date"
              value={decisionDate}
              onChange={(e) => setDecisionDate(e.target.value)}
              placeholder="例: 2026-09-15"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="vote-target-title">公式件名（必須）</Label>
            <Input
              id="vote-target-title"
              value={targetTitle}
              onChange={(e) => setTargetTitle(e.target.value)}
              placeholder="例: 工事請負契約の締結について（佐賀関復興市営住宅建設事業）"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vote-meeting">会議名（必須）</Label>
            <Input
              id="vote-meeting"
              value={meeting}
              onChange={(e) => setMeeting(e.target.value)}
              placeholder="例: 令和8年第3回定例会（9月15日議決分）"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vote-source-page">PDF参照ページ</Label>
            <Input
              id="vote-source-page"
              type="number"
              min={1}
              value={sourcePage}
              onChange={(e) => setSourcePage(e.target.value)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="vote-source-url">公式賛否一覧PDF URL（任意）</Label>
            <Input
              id="vote-source-url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://www.example.com/..."
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="vote-scope-note">補足メモ（任意）</Label>
            <Input
              id="vote-scope-note"
              value={scopeNote}
              onChange={(e) => setScopeNote(e.target.value)}
              placeholder="複数議案をまとめたページの場合の注記など"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t pt-4">
          <span className="text-sm font-medium text-gray-700">一括設定:</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleBulkApply("for")}
          >
            全員賛成（議長除く）
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleBulkApply("against")}
          >
            全員反対（議長除く）
          </Button>
        </div>

        <div className="space-y-4">
          {factionGroups.map((group) => (
            <div
              key={group.faction}
              className="rounded-md border p-4 space-y-3"
            >
              <div className="text-sm font-semibold text-gray-800">
                {group.faction}（{group.members.length}人）
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.members.map(({ index, vote }) => (
                  <div
                    key={`${vote.politicianId ?? vote.name}-${index}`}
                    className="flex items-center justify-between gap-2 rounded border px-3 py-2"
                  >
                    <span className="text-sm text-gray-900 truncate">
                      {vote.name}
                    </span>
                    <Select
                      value={vote.result}
                      onValueChange={(value) =>
                        handleMemberResultChange(index, value as BillVoteResult)
                      }
                    >
                      <SelectTrigger className="w-28 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {VOTE_RESULT_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {VOTE_RESULT_LABELS[option]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {votes.length === 0 && (
          <p
            className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800"
            role="status"
          >
            在職中の議員名簿データが登録されていないため、賛否データを保存できません。
          </p>
        )}

        {saveError && (
          <p
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {saveError}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 border-t pt-4">
          {existingVote ? (
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting || isSaving}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {isDeleting ? "削除中..." : "賛否データを削除"}
            </Button>
          ) : (
            <div />
          )}
          <Button
            type="button"
            onClick={handleSave}
            disabled={isSaving || isDeleting}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "保存中..." : "議会の賛否を保存"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
