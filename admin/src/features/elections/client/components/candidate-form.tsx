"use client";

import {
  CANDIDATE_STATUSES,
  COMMON_QUESTIONS,
  CONTACT_STATUSES,
  ELECTION_RESULT_LABELS,
  ELECTION_RESULTS,
  type ElectionIssueField,
  type ElectionPressSource,
  type ElectionSocialLink,
  SOCIAL_LINK_LABELS,
  SOCIAL_LINK_TYPES,
  SOURCE_CATEGORIES,
  SOURCE_CATEGORY_LABELS,
} from "@mirai-gikai/shared/elections/election-constants";
import {
  normalizePressSources,
  normalizeRecordTextMap,
  normalizeSocialLinks,
  resolveEffectiveIssueFields,
} from "@mirai-gikai/shared/elections/election-utils";
import { Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { imageFileAccept } from "@/features/content-management/shared/utils/image-file";
import {
  saveElectionCandidateAction,
  uploadCandidateAvatarAction,
} from "../../server/actions/election-actions";
import type { ElectionCandidateRow } from "../../server/repositories/election-repository";

type CandidateFormProps = {
  electionId: string;
  electionSlug: string;
  issueFields: ElectionIssueField[];
  candidate: ElectionCandidateRow | null;
  onSaved: () => void;
  onCancel: () => void;
};

export function CandidateForm({
  electionId,
  electionSlug,
  issueFields,
  candidate,
  onSaved,
  onCancel,
}: CandidateFormProps) {
  const effectiveIssues = resolveEffectiveIssueFields(issueFields);

  // Tab 1: 基本情報
  const [name, setName] = useState(candidate?.name ?? "");
  const [kana, setKana] = useState(candidate?.kana ?? "");
  const [age, setAge] = useState(
    candidate?.age !== null && candidate?.age !== undefined
      ? String(candidate.age)
      : ""
  );
  const [status, setStatus] = useState(candidate?.status ?? "新人");
  const [district, setDistrict] = useState(candidate?.district ?? "");
  const [partySupport, setPartySupport] = useState(
    candidate?.party_support ?? ""
  );
  const [electionResult, setElectionResult] = useState(
    candidate?.election_result ?? "none"
  );
  const [voteCount, setVoteCount] = useState(
    candidate?.vote_count !== null && candidate?.vote_count !== undefined
      ? String(candidate.vote_count)
      : ""
  );
  const [profileSummary, setProfileSummary] = useState(
    candidate?.profile_summary ?? ""
  );
  const [policyTagsText, setPolicyTagsText] = useState(
    (candidate?.policy_tags ?? []).join(", ")
  );
  const [avatarUrl, setAvatarUrl] = useState(candidate?.avatar_url ?? "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [isPublished, setIsPublished] = useState(
    Boolean(candidate?.is_published)
  );

  // Tab 2: SNS・公式リンク
  const [officialUrl, setOfficialUrl] = useState(candidate?.official_url ?? "");
  const [snsUrl, setSnsUrl] = useState(candidate?.sns_url ?? "");
  const [sourceNote, setSourceNote] = useState(candidate?.source_note ?? "");
  const [socialLinks, setSocialLinks] = useState<ElectionSocialLink[]>(() =>
    normalizeSocialLinks(candidate?.social_links)
  );

  // Tab 3: AI要約
  const [sourceCategory, setSourceCategory] = useState(
    candidate?.source_category ?? "press"
  );
  const [gazetteUrl, setGazetteUrl] = useState(candidate?.gazette_url ?? "");
  const [gazettePublishedAt, setGazettePublishedAt] = useState(
    candidate?.gazette_published_at ?? ""
  );
  const [sourceTextForAi, setSourceTextForAi] = useState("");
  const [generatingAi, setGeneratingAi] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<string[]>([]);
  const [pressSummary, setPressSummary] = useState(
    candidate?.press_summary ?? ""
  );
  const [isAiSummarized, setIsAiSummarized] = useState(
    Boolean(candidate?.is_ai_summarized)
  );
  const [issueAnswers, setIssueAnswers] = useState<Record<string, string>>(() =>
    normalizeRecordTextMap(candidate?.issue_answers)
  );
  const [pressSources, setPressSources] = useState<ElectionPressSource[]>(() =>
    normalizePressSources(candidate?.press_sources)
  );

  // Tab 4: 本人回答
  const [contactStatus, setContactStatus] = useState(
    candidate?.contact_status ?? "未依頼"
  );
  const [directHeadline, setDirectHeadline] = useState(
    candidate?.direct_headline ?? ""
  );
  const [answeredAt, setAnsweredAt] = useState(candidate?.answered_at ?? "");
  const [directAnswers, setDirectAnswers] = useState<Record<string, string>>(
    () => normalizeRecordTextMap(candidate?.direct_answers)
  );

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleAvatarUpload(file: File | undefined) {
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await uploadCandidateAvatarAction(formData);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      if (res.url) {
        setAvatarUrl(res.url);
        toast.success("似顔絵をアップロードしました");
      }
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleGenerateAiDraft() {
    if (!name.trim()) {
      toast.error("先に基本情報タブで氏名を入力してください");
      return;
    }
    if (!sourceTextForAi.trim()) {
      toast.error("AI要約の元になる記事・選挙公報テキストを入力してください");
      return;
    }
    setGeneratingAi(true);
    setReviewNotes([]);
    try {
      const res = await fetch("/api/election/summarize-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateName: name,
          sourceCategory,
          sourceText: sourceTextForAi,
          issueFields: effectiveIssues,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        press_summary?: string;
        profile_summary?: string;
        policy_tags?: string[];
        issue_answers?: Record<string, string>;
        review_notes?: string[];
      };
      if (!res.ok) {
        throw new Error(json.error || "AI下書き生成に失敗しました");
      }
      if (json.press_summary) setPressSummary(json.press_summary);
      if (json.profile_summary && !profileSummary.trim()) {
        setProfileSummary(json.profile_summary);
      }
      if (json.policy_tags?.length && !policyTagsText.trim()) {
        setPolicyTagsText(json.policy_tags.join(", "));
      }
      if (json.issue_answers) {
        setIssueAnswers((prev) => ({ ...prev, ...json.issue_answers }));
      }
      if (json.review_notes) setReviewNotes(json.review_notes);
      setIsAiSummarized(true);
      toast.success("AI下書きを生成しました。内容を確認してください");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "AI下書き生成に失敗しました"
      );
    } finally {
      setGeneratingAi(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage(null);
    try {
      const policyTags = policyTagsText
        .split(/[,、\n]/)
        .map((t) => t.trim())
        .filter(Boolean);

      await saveElectionCandidateAction(candidate?.id ?? null, {
        election_id: electionId,
        election_slug: electionSlug,
        district: district.trim() || null,
        name,
        kana,
        age: age.trim() === "" ? null : age,
        status,
        party_support: partySupport,
        profile_summary: profileSummary,
        policy_tags: policyTags,
        avatar_url: avatarUrl,
        social_links: socialLinks.filter((l) => l.url.trim()),
        source_category: sourceCategory,
        gazette_url: gazetteUrl,
        gazette_published_at: gazettePublishedAt,
        press_summary: pressSummary,
        press_sources: pressSources.filter(
          (s) => s.title.trim() && s.url.trim()
        ),
        is_ai_summarized: isAiSummarized,
        issue_answers: issueAnswers,
        contact_status: contactStatus,
        direct_headline: directHeadline,
        direct_answers: directAnswers,
        answered_at: answeredAt,
        official_url: officialUrl,
        sns_url: snsUrl,
        source_note: sourceNote,
        election_result: electionResult,
        vote_count: voteCount.trim() === "" ? null : voteCount,
        is_published: isPublished,
      });
      toast.success(
        candidate ? "候補者情報を更新しました" : "候補者を追加しました"
      );
      onSaved();
    } catch (error) {
      const msg = error instanceof Error ? error.message : "保存に失敗しました";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-lg border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <h3 className="text-lg font-bold">
          {candidate ? `候補者編集: ${candidate.name}` : "候補者を新規追加"}
        </h3>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          一覧に戻る
        </Button>
      </div>

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="basic">1. 基本情報</TabsTrigger>
          <TabsTrigger value="links">2. SNS・公式リンク</TabsTrigger>
          <TabsTrigger value="ai">3. AI要約</TabsTrigger>
          <TabsTrigger value="direct">4. 本人回答</TabsTrigger>
        </TabsList>

        {/* 1. 基本情報 */}
        <TabsContent value="basic" className="space-y-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cand-name">氏名（必須）</Label>
              <Input
                id="cand-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-kana">ふりがな（五十音順ソート用）</Label>
              <Input
                id="cand-kana"
                value={kana}
                onChange={(e) => setKana(e.target.value)}
                placeholder="例: やまだ たろう"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-age">年齢（任意）</Label>
              <Input
                id="cand-age"
                type="number"
                min={18}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-status">区分</Label>
              <select
                id="cand-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-md border bg-background p-2 text-sm"
              >
                {CANDIDATE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-district">
                選挙区（単一選挙区時は空欄）
              </Label>
              <Input
                id="cand-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-party">所属政党・推薦・支持</Label>
              <Input
                id="cand-party"
                value={partySupport}
                onChange={(e) => setPartySupport(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-result">開票結果</Label>
              <select
                id="cand-result"
                value={electionResult}
                onChange={(e) => setElectionResult(e.target.value)}
                className="w-full rounded-md border bg-background p-2 text-sm"
              >
                {ELECTION_RESULTS.map((r) => (
                  <option key={r} value={r}>
                    {ELECTION_RESULT_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-votes">得票数（任意・0以上の整数）</Label>
              <Input
                id="cand-votes"
                type="number"
                min={0}
                step={1}
                value={voteCount}
                onChange={(e) => setVoteCount(e.target.value)}
                placeholder="未入力可"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cand-profile">経歴・プロフィール要約</Label>
            <Textarea
              id="cand-profile"
              rows={4}
              value={profileSummary}
              onChange={(e) => setProfileSummary(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cand-tags">政策タグ（カンマ区切り）</Label>
            <Input
              id="cand-tags"
              value={policyTagsText}
              onChange={(e) => setPolicyTagsText(e.target.value)}
              placeholder="例: 子育て支援, 地域交通, 防災"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cand-avatar">似顔絵画像URL・アップロード</Label>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                id="cand-avatar"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-2 text-sm hover:bg-muted">
                <Upload className="h-4 w-4" />
                {uploadingAvatar ? "アップロード中..." : "画像を選択"}
                <input
                  type="file"
                  accept={imageFileAccept}
                  className="hidden"
                  disabled={uploadingAvatar}
                  onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <Checkbox
              id="cand-published"
              checked={isPublished}
              onCheckedChange={(checked) => setIsPublished(Boolean(checked))}
            />
            <Label htmlFor="cand-published" className="cursor-pointer">
              この候補者を公開する
            </Label>
          </div>
        </TabsContent>

        {/* 2. SNS・公式リンク */}
        <TabsContent value="links" className="space-y-4 pt-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>SNS・公式リンク一覧</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setSocialLinks((prev) => [
                    ...prev,
                    { type: "official", url: "" },
                  ])
                }
              >
                <Plus className="mr-1 h-4 w-4" />
                リンクを追加
              </Button>
            </div>
            {socialLinks.map((link, idx) => (
              <div
                key={`${link.type}-${idx}`}
                className="grid gap-2 rounded-md border p-3 sm:grid-cols-[160px_1fr_160px_auto]"
              >
                <select
                  value={link.type}
                  onChange={(e) =>
                    setSocialLinks((prev) =>
                      prev.map((item, i) =>
                        i === idx
                          ? {
                              ...item,
                              type: e.target
                                .value as ElectionSocialLink["type"],
                            }
                          : item
                      )
                    )
                  }
                  className="rounded-md border bg-background p-2 text-sm"
                >
                  {SOCIAL_LINK_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {SOCIAL_LINK_LABELS[t]}
                    </option>
                  ))}
                </select>
                <Input
                  type="url"
                  value={link.url}
                  placeholder="https://..."
                  onChange={(e) =>
                    setSocialLinks((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, url: e.target.value } : item
                      )
                    )
                  }
                />
                <Input
                  value={link.label ?? ""}
                  placeholder="表示ラベル（任意）"
                  onChange={(e) =>
                    setSocialLinks((prev) =>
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
                  aria-label="リンクを削除"
                  onClick={() =>
                    setSocialLinks((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cand-official-url">公式HP URL（予備）</Label>
              <Input
                id="cand-official-url"
                type="url"
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-sns-url">代表SNS URL（予備）</Label>
              <Input
                id="cand-sns-url"
                type="url"
                value={snsUrl}
                onChange={(e) => setSnsUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cand-source-note">出典メモ・補足</Label>
            <Textarea
              id="cand-source-note"
              rows={2}
              value={sourceNote}
              onChange={(e) => setSourceNote(e.target.value)}
            />
          </div>
        </TabsContent>

        {/* 3. AI要約 */}
        <TabsContent value="ai" className="space-y-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="cand-source-cat">情報源区分</Label>
              <select
                id="cand-source-cat"
                value={sourceCategory}
                onChange={(e) => setSourceCategory(e.target.value)}
                className="w-full rounded-md border bg-background p-2 text-sm"
              >
                {SOURCE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {SOURCE_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-gazette-url">選挙公報PDF URL</Label>
              <Input
                id="cand-gazette-url"
                type="url"
                value={gazetteUrl}
                onChange={(e) => setGazetteUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-gazette-date">選挙公報確認日</Label>
              <Input
                id="cand-gazette-date"
                type="date"
                value={gazettePublishedAt}
                onChange={(e) => setGazettePublishedAt(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2 rounded-md border bg-muted/30 p-4">
            <Label htmlFor="cand-ai-source">
              記事・選挙公報テキストから AI 下書きを生成
            </Label>
            <Textarea
              id="cand-ai-source"
              rows={5}
              value={sourceTextForAi}
              onChange={(e) => setSourceTextForAi(e.target.value)}
              placeholder="選挙公報や公式発表のテキストを貼り付けてください..."
            />
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={generatingAi}
                onClick={handleGenerateAiDraft}
              >
                <Sparkles className="mr-1.5 h-4 w-4" />
                {generatingAi ? "AI生成中..." : "AI下書きを生成"}
              </Button>
              {isAiSummarized && <Badge variant="secondary">AI整理済み</Badge>}
            </div>
            {reviewNotes.length > 0 && (
              <div className="rounded border bg-background p-3 text-sm">
                <p className="font-semibold">要確認ポイント（review_notes）</p>
                <ul className="mt-1 list-disc pl-5 text-muted-foreground">
                  {reviewNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cand-press-summary">政策・主張の全体要約</Label>
            <Textarea
              id="cand-press-summary"
              rows={4}
              value={pressSummary}
              onChange={(e) => setPressSummary(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label>争点別の方針</Label>
            {effectiveIssues.map((issue) => (
              <div key={issue.key} className="space-y-1.5">
                <Label htmlFor={`issue-${issue.key}`}>{issue.label}</Label>
                <Textarea
                  id={`issue-${issue.key}`}
                  rows={2}
                  value={issueAnswers[issue.key] ?? ""}
                  onChange={(e) =>
                    setIssueAnswers((prev) => ({
                      ...prev,
                      [issue.key]: e.target.value,
                    }))
                  }
                />
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>出典リンク一覧</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setPressSources((prev) => [...prev, { title: "", url: "" }])
                }
              >
                <Plus className="mr-1 h-4 w-4" />
                出典を追加
              </Button>
            </div>
            {pressSources.map((src, idx) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: 編集中の出典リスト行の識別用
                key={`src-${idx}`}
                className="grid gap-2 rounded-md border p-3 sm:grid-cols-[1fr_1fr_150px_auto]"
              >
                <Input
                  value={src.title}
                  placeholder="記事・資料タイトル"
                  onChange={(e) =>
                    setPressSources((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, title: e.target.value } : item
                      )
                    )
                  }
                />
                <Input
                  type="url"
                  value={src.url}
                  placeholder="https://..."
                  onChange={(e) =>
                    setPressSources((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, url: e.target.value } : item
                      )
                    )
                  }
                />
                <Input
                  type="date"
                  value={src.date ?? ""}
                  onChange={(e) =>
                    setPressSources((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, date: e.target.value } : item
                      )
                    )
                  }
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="出典を削除"
                  onClick={() =>
                    setPressSources((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* 4. 本人回答 */}
        <TabsContent value="direct" className="space-y-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cand-contact-status">回答ステータス</Label>
              <select
                id="cand-contact-status"
                value={contactStatus}
                onChange={(e) => setContactStatus(e.target.value)}
                className="w-full rounded-md border bg-background p-2 text-sm"
              >
                {CONTACT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cand-answered-at">回答日</Label>
              <Input
                id="cand-answered-at"
                type="date"
                value={answeredAt}
                onChange={(e) => setAnsweredAt(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cand-direct-headline">注目政策・ひと言</Label>
            <Input
              id="cand-direct-headline"
              value={directHeadline}
              onChange={(e) => setDirectHeadline(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label>共通質問への回答原文</Label>
            {COMMON_QUESTIONS.map((q) => (
              <div key={q.key} className="space-y-1.5">
                <Label htmlFor={`direct-${q.key}`}>{q.label}</Label>
                <Textarea
                  id={`direct-${q.key}`}
                  rows={3}
                  value={directAnswers[q.key] ?? ""}
                  onChange={(e) =>
                    setDirectAnswers((prev) => ({
                      ...prev,
                      [q.key]: e.target.value,
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <div className="flex items-center gap-3 border-t pt-4">
        <Button type="submit" disabled={saving}>
          {saving ? "保存中..." : "候補者を保存"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          キャンセル
        </Button>
      </div>
    </form>
  );
}
