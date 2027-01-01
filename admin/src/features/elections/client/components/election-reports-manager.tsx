"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  toggleElectionVoiceFeaturedAction,
  updateElectionReportVisibilityAction,
} from "../../server/actions/election-actions";
import type { ElectionInterviewReportItem } from "../../server/repositories/election-repository";

type ElectionReportsManagerProps = {
  slug: string;
  initialReports: ElectionInterviewReportItem[];
};

export function ElectionReportsManager({
  slug,
  initialReports,
}: ElectionReportsManagerProps) {
  const [reports, setReports] = useState(initialReports);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function handleToggleAdminVisibility(
    report: ElectionInterviewReportItem,
    next: boolean
  ) {
    setPendingId(report.id);
    try {
      await updateElectionReportVisibilityAction({
        reportId: report.id,
        isPublicByAdmin: next,
        slug,
      });
      setReports((prev) =>
        prev.map((r) =>
          r.id === report.id ? { ...r, is_public_by_admin: next } : r
        )
      );
      toast.success(
        next ? "管理者公開を承認しました" : "管理者公開を解除しました"
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "更新に失敗しました"
      );
    } finally {
      setPendingId(null);
    }
  }

  async function handleToggleFeatured(
    report: ElectionInterviewReportItem,
    next: boolean
  ) {
    setPendingId(report.id);
    try {
      await toggleElectionVoiceFeaturedAction({
        reportId: report.id,
        featured: next,
        slug,
      });
      setReports((prev) =>
        prev.map((r) =>
          r.id === report.id
            ? {
                ...r,
                topic_voice_featured_at: next ? new Date().toISOString() : null,
              }
            : r
        )
      );
      toast.success(
        next
          ? "「みんなの生の声」に掲載しました"
          : "「みんなの生の声」から外しました"
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "更新に失敗しました"
      );
    } finally {
      setPendingId(null);
    }
  }

  if (reports.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
        まだこの選挙に対するAIインタビュー回答はありません。
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reports.map((report) => {
        const isFeatured = Boolean(report.topic_voice_featured_at);
        const isBusy = pendingId === report.id;
        return (
          <article
            key={report.id}
            className="rounded-lg border bg-card p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">
                  {report.nickname || "匿名"}
                </span>
                <Badge
                  variant={report.is_public_by_user ? "default" : "secondary"}
                >
                  {report.is_public_by_user ? "本人公開同意あり" : "本人非公開"}
                </Badge>
                {report.role_title && (
                  <Badge variant="outline">{report.role_title}</Badge>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {report.created_at.slice(0, 10)}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground">
                要約
              </p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {report.summary || "（要約なし）"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 rounded-md border bg-muted/20 p-3">
              <div className="flex items-center gap-2.5">
                <Switch
                  id={`admin-pub-${report.id}`}
                  checked={report.is_public_by_admin}
                  disabled={isBusy}
                  onCheckedChange={(checked) =>
                    handleToggleAdminVisibility(report, checked)
                  }
                />
                <Label
                  htmlFor={`admin-pub-${report.id}`}
                  className="cursor-pointer text-sm"
                >
                  管理者公開を承認する
                </Label>
              </div>
              <div className="flex items-center gap-2.5">
                <Switch
                  id={`voice-feat-${report.id}`}
                  checked={isFeatured}
                  disabled={isBusy}
                  onCheckedChange={(checked) =>
                    handleToggleFeatured(report, checked)
                  }
                />
                <Label
                  htmlFor={`voice-feat-${report.id}`}
                  className="cursor-pointer text-sm"
                >
                  特設ページの「みんなの生の声」に掲載する
                </Label>
              </div>
            </div>

            <details className="rounded-md border p-3">
              <summary className="cursor-pointer select-none text-sm font-medium">
                やり取り全文を見る（{report.messages.length}件）
              </summary>
              <div className="mt-3 space-y-2 border-t pt-3">
                {report.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded bg-muted/30 p-2.5 text-sm"
                  >
                    <span className="font-semibold">
                      {msg.role === "assistant" ? "AI" : "回答者"}：
                    </span>
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  </div>
                ))}
              </div>
            </details>
          </article>
        );
      })}
    </div>
  );
}
