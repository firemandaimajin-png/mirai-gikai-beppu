"use client";

import {
  ELECTION_ISSUE_FIELDS,
  type ElectionSettingsRecord,
} from "@mirai-gikai/shared/election/mayor-election";
import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { saveElectionSettings } from "../../server/actions/save-election-settings";
import { settingsToFormState } from "../../shared/utils/election-validation";

const EMPTY_NEW_SETTINGS: ElectionSettingsRecord = {
  id: "",
  slug: "",
  title: "",
  isPublished: false,
  showOnTop: false,
  noticeDate: "",
  earlyVotingStart: "",
  earlyVotingEnd: "",
  votingDate: "",
  policyNote: "",
  issueFields: ELECTION_ISSUE_FIELDS.map((f) => ({ ...f })),
  updatedAt: "",
};

export function ElectionSettingsForm({
  initial,
  onSaved,
}: {
  initial: ElectionSettingsRecord | null;
  onSaved: (saved: ElectionSettingsRecord) => void;
}) {
  const [form, setForm] = useState(() =>
    settingsToFormState(initial ?? EMPTY_NEW_SETTINGS)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [warning, setWarning] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    setWarning("");

    try {
      const result = await saveElectionSettings({
        ...form,
        issueFields: form.issueFields.map(({ _uid: _, ...rest }) => rest),
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.data) {
        onSaved(result.data);
        setForm(settingsToFormState(result.data));
      }
      setMessage("選挙設定を保存しました。");
      if (result.warning) {
        setWarning(result.warning);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>特設ページの公開設定・日程・掲載ルール</CardTitle>
        <CardDescription>
          「特設ページを公開」がオフのときは、トップページ導線の設定にかかわらず非公開（準備中表示）になります。
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5 pr-4">
                <Label htmlFor="election-published" className="font-semibold">
                  特設ページを公開する
                </Label>
                <p className="text-xs text-muted-foreground">
                  オフの場合、直アクセス時は「準備中」を表示します
                </p>
              </div>
              <Switch
                id="election-published"
                checked={form.isPublished}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, isPublished: checked }))
                }
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5 pr-4">
                <Label htmlFor="election-show-on-top" className="font-semibold">
                  トップページに導線を表示する
                </Label>
                <p className="text-xs text-muted-foreground">
                  公開オンのときのみトップページにバナーを表示します
                </p>
              </div>
              <Switch
                id="election-show-on-top"
                checked={form.showOnTop}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, showOnTop: checked }))
                }
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="election-title">選挙タイトル</Label>
              <Input
                id="election-title"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="例: 2029年 大分市議会議員選挙"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="election-slug">
                URLスラッグ（半角英小文字・数字・ハイフン）
              </Label>
              <Input
                id="election-slug"
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: e.target.value.trim() }))
                }
                placeholder="例: oita-city-assembly-2029"
                pattern="^[a-z0-9-]+$"
                disabled={Boolean(initial)}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="notice-date">告示日</Label>
              <Input
                id="notice-date"
                type="date"
                value={form.noticeDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, noticeDate: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="early-voting-start">期日前投票 開始日</Label>
              <Input
                id="early-voting-start"
                type="date"
                value={form.earlyVotingStart}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    earlyVotingStart: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="early-voting-end">期日前投票 終了日</Label>
              <Input
                id="early-voting-end"
                type="date"
                value={form.earlyVotingEnd}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    earlyVotingEnd: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="voting-date">投開票日</Label>
              <Input
                id="voting-date"
                type="date"
                value={form.votingDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, votingDate: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="policy-note">掲載基準・中立性ルール文面</Label>
            <Textarea
              id="policy-note"
              rows={6}
              value={form.policyNote}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, policyNote: e.target.value }))
              }
              placeholder="掲載基準や並び順ルール、更新方針などを記載してください"
            />
          </div>

          {/* 争点別比較のテーマ管理 */}
          <div className="space-y-3 rounded-lg border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold">
                  争点別比較のテーマ項目（{form.issueFields.length}件）
                </h4>
                <p className="text-xs text-muted-foreground">
                  新しい争点が増えた場合はここからテーマを追加できます（候補者の編集欄と公開ページの比較欄に自動反映されます）。
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    issueFields: [
                      ...prev.issueFields,
                      {
                        _uid: crypto.randomUUID(),
                        key: `issue_${Date.now()}`,
                        label: "",
                      },
                    ],
                  }))
                }
              >
                <Plus className="mr-1.5 size-3.5" />
                争点を追加
              </Button>
            </div>

            <div className="space-y-2">
              {form.issueFields.map((field, index) => (
                <div
                  key={field._uid}
                  className="grid gap-2 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-4">
                    <Input
                      value={field.key}
                      onChange={(e) => {
                        const next = [...form.issueFields];
                        next[index] = { ...field, key: e.target.value };
                        setForm((prev) => ({ ...prev, issueFields: next }));
                      }}
                      placeholder="英数字キー（例: disaster）"
                      required
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <Input
                      value={field.label}
                      onChange={(e) => {
                        const next = [...form.issueFields];
                        next[index] = { ...field, label: e.target.value };
                        setForm((prev) => ({ ...prev, issueFields: next }));
                      }}
                      placeholder="争点名（例: 防災・インフラ）"
                      required
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="争点を削除"
                      disabled={form.issueFields.length <= 1}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          issueFields: prev.issueFields.filter(
                            (_, i) => i !== index
                          ),
                        }))
                      }
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm font-medium text-destructive">{error}</p>
          )}
          {message && (
            <p className="text-sm font-medium text-emerald-700">{message}</p>
          )}
          {warning && (
            <p className="text-sm font-medium text-amber-700">{warning}</p>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              <Save className="mr-2 size-4" />
              {saving ? "保存中..." : "設定を保存"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
