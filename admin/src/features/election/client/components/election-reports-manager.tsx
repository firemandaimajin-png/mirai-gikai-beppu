"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { updateElectionReportAction } from "../../server/actions/update-election-report";
import type { ElectionInterviewReportAdminItem } from "../../server/repositories/election-repository";

export function ElectionReportsManager({
  slug,
  initialItems,
}: {
  slug: string;
  initialItems: ElectionInterviewReportAdminItem[];
}) {
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleUpdate(
    item: ElectionInterviewReportAdminItem,
    next: { isPublicByAdmin: boolean; isFeaturedVoice: boolean }
  ) {
    if (!item.reportId) return;
    setBusyId(item.reportId);
    setError("");
    setMessage("");
    try {
      const res = await updateElectionReportAction({
        reportId: item.reportId,
        slug,
        isPublicByAdmin: next.isPublicByAdmin,
        isFeaturedVoice: next.isFeaturedVoice,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setItems((prev) =>
        prev.map((row) =>
          row.reportId === item.reportId ? { ...row, ...next } : row
        )
      );
      setMessage(
        res.warning ??
          "レポートの公開設定を更新しました。「みんなの生の声」に反映されます。"
      );
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          まだこの選挙のAIインタビュー回答はありません。
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}
      {message && <p className="text-sm text-emerald-700">{message}</p>}

      {items.map((item) => (
        <Card key={item.sessionId}>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">
                {item.nickname || "匿名"}
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={item.completedAt ? "default" : "secondary"}>
                  {item.completedAt ? "完了" : "回答中"}
                </Badge>
                {item.reportId && (
                  <Badge
                    variant={item.isPublicByUser ? "outline" : "secondary"}
                  >
                    {item.isPublicByUser ? "本人公開同意あり" : "本人非公開"}
                  </Badge>
                )}
                {item.isFeaturedVoice && (
                  <Badge variant="default">生の声掲載中</Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {item.summary ? (
              <p className="rounded-md border bg-muted/30 p-3 text-sm leading-relaxed">
                {item.summary}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                レポート要約はまだ生成されていません。
              </p>
            )}

            {item.reportId && (
              <div className="flex flex-wrap gap-6 rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <Switch
                    id={`admin-pub-${item.reportId}`}
                    checked={item.isPublicByAdmin}
                    disabled={busyId === item.reportId}
                    onCheckedChange={(checked) =>
                      handleUpdate(item, {
                        isPublicByAdmin: checked,
                        isFeaturedVoice: checked ? item.isFeaturedVoice : false,
                      })
                    }
                  />
                  <Label htmlFor={`admin-pub-${item.reportId}`}>
                    管理者公開を承認する
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id={`voice-${item.reportId}`}
                    checked={item.isFeaturedVoice}
                    disabled={busyId === item.reportId || !item.isPublicByUser}
                    onCheckedChange={(checked) =>
                      handleUpdate(item, {
                        isPublicByAdmin: checked ? true : item.isPublicByAdmin,
                        isFeaturedVoice: checked,
                      })
                    }
                  />
                  <Label htmlFor={`voice-${item.reportId}`}>
                    特設ページの「みんなの生の声」に掲載する
                  </Label>
                </div>
              </div>
            )}

            {item.messages.length > 0 && (
              <details className="rounded-md border p-3 text-xs">
                <summary className="cursor-pointer font-semibold">
                  やり取り全文を見る（{item.messages.length}件）
                </summary>
                <div className="mt-3 space-y-2">
                  {item.messages.map((m) => (
                    <div
                      key={m.id}
                      className="rounded border bg-background p-2 leading-relaxed"
                    >
                      <span className="mr-2 font-bold">
                        {m.role === "assistant" ? "AI:" : "回答者:"}
                      </span>
                      <span className="whitespace-pre-wrap">{m.content}</span>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
