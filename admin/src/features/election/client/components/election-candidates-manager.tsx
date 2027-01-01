"use client";

import {
  CANDIDATE_STATUSES,
  DEFAULT_ELECTION_SLUG,
  ELECTION_ISSUE_FIELDS,
  ELECTION_RESULT_OPTIONS,
  ELECTION_SOURCE_CATEGORY_OPTIONS,
  type ElectionCandidateRecord,
  type ElectionContactStatus,
  type ElectionIssueField,
  type ElectionResult,
  type ElectionSocialType,
  type ElectionSourceCategory,
  formatVoteCountJa,
  getElectionResultBadgeLabel,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/election/mayor-election";
import {
  Bot,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ELECTION_CONSTANTS } from "@/lib/electionConstants";
import { deleteElectionCandidate } from "../../server/actions/delete-election-candidate";
import { saveElectionCandidate } from "../../server/actions/save-election-candidate";
import { toggleCandidatePublished } from "../../server/actions/toggle-candidate-published";
import { uploadCandidateAvatar } from "../../server/actions/upload-candidate-avatar";
import {
  type CandidateFormState,
  candidateToFormState,
  createDefaultCandidateFormState,
} from "../../shared/utils/election-validation";

export function ElectionCandidatesManager({
  candidates,
  onChange,
  electionSlug = DEFAULT_ELECTION_SLUG,
  electionId = null,
  issueFields = ELECTION_ISSUE_FIELDS,
}: {
  candidates: ElectionCandidateRecord[];
  onChange: (next: ElectionCandidateRecord[]) => void;
  electionSlug?: string;
  electionId?: string | null;
  issueFields?: readonly ElectionIssueField[];
}) {
  const [editing, setEditing] = useState<CandidateFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [draftRawText, setDraftRawText] = useState("");
  const [draftSourceTitle, setDraftSourceTitle] = useState("");
  const [draftSourceUrl, setDraftSourceUrl] = useState("");
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sortedCandidates = sortCandidatesByKana(candidates);

  function startCreate() {
    setEditing(createDefaultCandidateFormState(electionSlug, electionId));
    setDraftRawText("");
    setDraftSourceTitle("");
    setDraftSourceUrl("");
    setError("");
    setMessage("");
  }

  function startEdit(candidate: ElectionCandidateRecord) {
    setEditing(candidateToFormState(candidate));
    setDraftRawText("");
    setDraftSourceTitle("");
    setDraftSourceUrl("");
    setError("");
    setMessage("");
  }

  async function handleTogglePublished(
    candidate: ElectionCandidateRecord,
    nextValue: boolean
  ) {
    setBusyId(candidate.id);
    setError("");
    setMessage("");
    try {
      const result = await toggleCandidatePublished({
        id: candidate.id,
        isPublished: nextValue,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.data) {
        const updated = result.data;
        onChange(
          sortCandidatesByKana(
            candidates.map((item) => (item.id === updated.id ? updated : item))
          )
        );
      }
      setMessage(
        `${candidate.name} を${nextValue ? "公開" : "非公開"}に切り替えました。`
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(candidate: ElectionCandidateRecord) {
    if (!window.confirm(`「${candidate.name}」を削除してよろしいですか？`)) {
      return;
    }
    setBusyId(candidate.id);
    setError("");
    setMessage("");
    try {
      const result = await deleteElectionCandidate({ id: candidate.id });
      if (result.error) {
        setError(result.error);
        return;
      }
      onChange(candidates.filter((item) => item.id !== candidate.id));
      if (editing?.id === candidate.id) {
        setEditing(null);
      }
      setMessage(`${candidate.name} を削除しました。`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleUploadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      const result = await uploadCandidateAvatar(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.url) {
        const uploadedUrl = result.url;
        setEditing((prev) =>
          prev ? { ...prev, avatarUrl: uploadedUrl } : prev
        );
        setMessage(
          "似顔絵画像をアップロードしました。保存ボタンで確定します。"
        );
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleGenerateAiDraft() {
    if (!editing) return;
    if (!draftRawText.trim()) {
      setError(
        "AI要約の下書きを作成するには会見・報道テキストを入力してください"
      );
      return;
    }
    setGeneratingDraft(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/election/summarize-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateName: editing.name,
          rawText: draftRawText,
          sourceTitle: draftSourceTitle,
          sourceUrl: draftSourceUrl,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        pressSummary?: string;
        issueAnswers?: CandidateFormState["issueAnswers"];
        mode?: "ai" | "template";
      };
      if (!res.ok || json.error) {
        setError(json.error ?? "AI要約下書きの作成に失敗しました");
        return;
      }
      setEditing((prev) => {
        if (!prev) return prev;
        const nextSources = [...prev.pressSources];
        if (draftSourceTitle.trim() && draftSourceUrl.trim()) {
          nextSources.push({
            _uid: crypto.randomUUID(),
            title: draftSourceTitle.trim(),
            url: draftSourceUrl.trim(),
          });
        }
        return {
          ...prev,
          pressSummary: json.pressSummary || prev.pressSummary,
          issueAnswers: json.issueAnswers
            ? {
                childcare_education:
                  json.issueAnswers.childcare_education ||
                  prev.issueAnswers.childcare_education,
                economy_industry:
                  json.issueAnswers.economy_industry ||
                  prev.issueAnswers.economy_industry,
                transport_machizukuri:
                  json.issueAnswers.transport_machizukuri ||
                  prev.issueAnswers.transport_machizukuri,
                admin_dx:
                  json.issueAnswers.admin_dx || prev.issueAnswers.admin_dx,
              }
            : prev.issueAnswers,
          pressSources: nextSources,
          isAiSummarized: true,
        };
      });
      setMessage(
        json.mode === "ai"
          ? "AI要約の下書きを作成しました。内容を確認し、保存ボタンで確定してください。"
          : "テキストから下書きテンプレートを作成しました（OPENAI_API_KEY未設定のため定型整形）。"
      );
    } finally {
      setGeneratingDraft(false);
    }
  }

  async function handleSaveCandidate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const ageTrimmed = editing.age.trim();
      const parsedAge = ageTrimmed === "" ? null : Number(ageTrimmed);
      if (
        parsedAge !== null &&
        (!Number.isInteger(parsedAge) || parsedAge < 0 || parsedAge > 120)
      ) {
        setError("年齢は0〜120の整数で入力してください");
        return;
      }

      const voteTrimmed = editing.voteCount.trim();
      const parsedVoteCount = voteTrimmed === "" ? null : Number(voteTrimmed);
      if (
        parsedVoteCount !== null &&
        (!Number.isInteger(parsedVoteCount) || parsedVoteCount < 0)
      ) {
        setError("得票数は0以上の整数で入力してください");
        return;
      }

      const cleanedSocialLinks = editing.socialLinks
        .filter((link) => link.url.trim() !== "")
        .map(({ _uid: _, ...rest }) => rest);
      const cleanedPressSources = editing.pressSources
        .filter(
          (source) => source.title.trim() !== "" || source.url.trim() !== ""
        )
        .map(({ _uid: _, ...rest }) => rest);

      const result = await saveElectionCandidate({
        id: editing.id,
        electionId: editing.electionId ?? electionId,
        electionSlug: editing.electionSlug,
        district: editing.district || null,
        name: editing.name,
        kana: editing.kana,
        age: parsedAge,
        status: editing.status,
        partySupport: editing.partySupport,
        profileSummary: editing.profileSummary,
        policyTags: editing.policyTagsText,
        avatarUrl: editing.avatarUrl,
        socialLinks: cleanedSocialLinks,
        sourceCategory: editing.sourceCategory,
        gazetteUrl: editing.gazetteUrl,
        gazettePublishedAt: editing.gazettePublishedAt,
        pressSummary: editing.pressSummary,
        pressSources: cleanedPressSources,
        isAiSummarized: editing.isAiSummarized,
        issueAnswers: editing.issueAnswers,
        contactStatus: editing.contactStatus,
        directHeadline: editing.directHeadline,
        directAnswers: editing.directAnswers,
        answeredAt: editing.answeredAt,
        sourceNote: editing.sourceNote,
        electionResult: editing.electionResult,
        voteCount: parsedVoteCount,
        isPublished: editing.isPublished,
      });

      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.data) {
        const saved = result.data;
        const exists = candidates.some((item) => item.id === saved.id);
        const nextList = exists
          ? candidates.map((item) => (item.id === saved.id ? saved : item))
          : [...candidates, saved];
        onChange(sortCandidatesByKana(nextList));
      }
      setEditing(null);
      setMessage("立候補予定者情報を保存しました。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>立候補予定者一覧（ふりがな五十音順）</CardTitle>
            <CardDescription>
              公開ページと同じく「ふりがな五十音順」で固定表示されます。
            </CardDescription>
          </div>
          <Button type="button" onClick={startCreate}>
            <Plus className="mr-2 size-4" />
            予定者を追加
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {error && (
            <p className="text-sm font-medium text-destructive">{error}</p>
          )}
          {message && (
            <p className="text-sm font-medium text-emerald-700">{message}</p>
          )}

          {sortedCandidates.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              立候補予定者がまだ登録されていません。
            </p>
          ) : (
            <div className="divide-y rounded-lg border">
              {sortedCandidates.map((candidate) => (
                <div
                  key={candidate.id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                      {candidate.avatarUrl ? (
                        <img
                          src={candidate.avatarUrl}
                          alt={candidate.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <User className="size-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold">{candidate.name}</span>
                        <span className="text-xs text-muted-foreground">
                          （{candidate.kana}）
                        </span>
                        <Badge variant="outline">{candidate.status}</Badge>
                        {candidate.age !== null && (
                          <span className="text-xs text-muted-foreground">
                            {candidate.age}歳
                          </span>
                        )}
                        <Badge
                          variant={
                            candidate.isPublished ? "default" : "secondary"
                          }
                        >
                          {candidate.isPublished ? "公開中" : "非公開"}
                        </Badge>
                        <Badge variant="outline">
                          本人回答: {candidate.contactStatus}
                        </Badge>
                        {candidate.isAiSummarized && (
                          <Badge variant="outline">AI要約あり</Badge>
                        )}
                        {getElectionResultBadgeLabel(
                          candidate.electionResult
                        ) && (
                          <Badge variant="default">
                            {getElectionResultBadgeLabel(
                              candidate.electionResult
                            )}
                          </Badge>
                        )}
                        {formatVoteCountJa(candidate.voteCount) && (
                          <span className="text-xs font-medium text-muted-foreground">
                            {formatVoteCountJa(candidate.voteCount)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {candidate.partySupport || "未発表"} ／ SNS・リンク{" "}
                        {candidate.socialLinks.length}件 ／ 出典{" "}
                        {candidate.pressSources.length}件
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="flex items-center gap-2">
                      <Label
                        htmlFor={`publish-${candidate.id}`}
                        className="text-xs"
                      >
                        公開
                      </Label>
                      <Switch
                        id={`publish-${candidate.id}`}
                        checked={candidate.isPublished}
                        disabled={busyId === candidate.id}
                        onCheckedChange={(checked) =>
                          handleTogglePublished(candidate, checked)
                        }
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(candidate)}
                    >
                      <Pencil className="mr-1.5 size-3.5" />
                      編集
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={busyId === candidate.id}
                      onClick={() => handleDelete(candidate)}
                    >
                      <Trash2 className="mr-1.5 size-3.5" />
                      削除
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {editing && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editing.id
                ? `「${editing.name}」を編集`
                : "新しい立候補予定者を追加"}
            </CardTitle>
            <CardDescription>
              「基本情報」「SNS・公式リンク」「AI要約（報道・会見）」「本人回答（取材・アンケート）」に分けて入力します。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveCandidate} className="space-y-6">
              <Tabs defaultValue="basic" className="space-y-4">
                <TabsList className="flex flex-wrap h-auto">
                  <TabsTrigger value="basic">基本情報</TabsTrigger>
                  <TabsTrigger value="social">
                    SNS・公式リンク（{editing.socialLinks.length}）
                  </TabsTrigger>
                  <TabsTrigger value="ai">AI要約（報道・公報）</TabsTrigger>
                  <TabsTrigger value="direct">
                    本人回答（取材・アンケート）
                  </TabsTrigger>
                </TabsList>

                {/* 基本情報タブ */}
                <TabsContent value="basic" className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-2">
                      <Label htmlFor="cand-name">氏名 *</Label>
                      <Input
                        id="cand-name"
                        value={editing.name}
                        onChange={(e) =>
                          setEditing({ ...editing, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cand-kana">
                        ふりがな（五十音順用） *
                      </Label>
                      <Input
                        id="cand-kana"
                        value={editing.kana}
                        onChange={(e) =>
                          setEditing({ ...editing, kana: e.target.value })
                        }
                        placeholder="あだち しんや"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cand-age">年齢</Label>
                      <Input
                        id="cand-age"
                        type="number"
                        min={0}
                        max={120}
                        value={editing.age}
                        onChange={(e) =>
                          setEditing({ ...editing, age: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cand-status">区分 *</Label>
                      <Select
                        value={editing.status}
                        onValueChange={(value) =>
                          setEditing({
                            ...editing,
                            status: value as ElectionCandidateRecord["status"],
                          })
                        }
                      >
                        <SelectTrigger id="cand-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CANDIDATE_STATUSES.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {ELECTION_CONSTANTS.showDistrict && (
                    <div className="space-y-2">
                      <Label htmlFor="cand-district">選挙区（県版用）</Label>
                      <Input
                        id="cand-district"
                        value={editing.district}
                        onChange={(e) =>
                          setEditing({ ...editing, district: e.target.value })
                        }
                        placeholder="大分市選挙区"
                      />
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="cand-party">政党推薦・支持状況</Label>
                      <Input
                        id="cand-party"
                        value={editing.partySupport}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            partySupport: e.target.value,
                          })
                        }
                        placeholder="無所属・推薦未発表"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cand-tags">
                        主な主張キーワード（読点「、」または改行区切り）
                      </Label>
                      <Input
                        id="cand-tags"
                        value={editing.policyTagsText}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            policyTagsText: e.target.value,
                          })
                        }
                        placeholder="子育て支援、地域経済、行政DX"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cand-profile">主な経歴（3行程度）</Label>
                    <Textarea
                      id="cand-profile"
                      rows={3}
                      value={editing.profileSummary}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          profileSummary: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="cand-avatar-url">
                        似顔絵画像URL（アップロードまたはURL直接入力）
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="cand-avatar-url"
                          type="url"
                          value={editing.avatarUrl}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              avatarUrl: e.target.value,
                            })
                          }
                          placeholder="https://..."
                        />
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={handleUploadFile}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          disabled={uploading}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="mr-1.5 size-4" />
                          {uploading ? "送信中..." : "画像"}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cand-source">出典・確認日メモ</Label>
                      <Input
                        id="cand-source"
                        value={editing.sourceNote}
                        onChange={(e) =>
                          setEditing({ ...editing, sourceNote: e.target.value })
                        }
                        placeholder="2026年12月18日時点の報道ベース"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="cand-election-result">
                        開票結果・当選区分（任意・落選表記なし）
                      </Label>
                      <Select
                        value={editing.electionResult}
                        onValueChange={(value) =>
                          setEditing({
                            ...editing,
                            electionResult: value as ElectionResult,
                          })
                        }
                      >
                        <SelectTrigger id="cand-election-result">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ELECTION_RESULT_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cand-vote-count">得票数（任意）</Label>
                      <Input
                        id="cand-vote-count"
                        type="number"
                        min={0}
                        step={1}
                        value={editing.voteCount}
                        onChange={(e) =>
                          setEditing({ ...editing, voteCount: e.target.value })
                        }
                        placeholder="例: 123456（未入力なら非表示）"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Switch
                      id="cand-published"
                      checked={editing.isPublished}
                      onCheckedChange={(checked) =>
                        setEditing({ ...editing, isPublished: checked })
                      }
                    />
                    <Label htmlFor="cand-published">
                      この立候補予定者カードを公開する
                    </Label>
                  </div>
                </TabsContent>

                {/* SNS・公式リンクタブ */}
                <TabsContent value="social" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      公式サイトや各種SNSリンクを複数登録できます。
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          socialLinks: [
                            ...editing.socialLinks,
                            {
                              _uid: crypto.randomUUID(),
                              type: "公式サイト",
                              url: "",
                              label: "",
                            },
                          ],
                        })
                      }
                    >
                      <Plus className="mr-1.5 size-3.5" />
                      リンクを追加
                    </Button>
                  </div>

                  {editing.socialLinks.length === 0 ? (
                    <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                      SNS・公式リンクはまだ追加されていません。
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {editing.socialLinks.map((link, index) => (
                        <div
                          key={link._uid}
                          className="grid gap-3 rounded-lg border p-3 sm:grid-cols-12 sm:items-end"
                        >
                          <div className="space-y-1.5 sm:col-span-3">
                            <Label>種別</Label>
                            <Select
                              value={link.type}
                              onValueChange={(value) => {
                                const next = [...editing.socialLinks];
                                next[index] = {
                                  ...link,
                                  type: value as ElectionSocialType,
                                };
                                setEditing({ ...editing, socialLinks: next });
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ELECTION_CONSTANTS.socialTypes.map((type) => (
                                  <SelectItem key={type} value={type}>
                                    {type}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-1.5 sm:col-span-5">
                            <Label>URL *</Label>
                            <Input
                              type="url"
                              value={link.url}
                              onChange={(e) => {
                                const next = [...editing.socialLinks];
                                next[index] = { ...link, url: e.target.value };
                                setEditing({ ...editing, socialLinks: next });
                              }}
                              placeholder="https://..."
                            />
                          </div>

                          <div className="space-y-1.5 sm:col-span-3">
                            <Label>表示ラベル（任意）</Label>
                            <Input
                              value={link.label ?? ""}
                              onChange={(e) => {
                                const next = [...editing.socialLinks];
                                next[index] = {
                                  ...link,
                                  label: e.target.value,
                                };
                                setEditing({ ...editing, socialLinks: next });
                              }}
                              placeholder="公式X 等"
                            />
                          </div>

                          <div className="sm:col-span-1 flex justify-end">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label="リンクを削除"
                              onClick={() =>
                                setEditing({
                                  ...editing,
                                  socialLinks: editing.socialLinks.filter(
                                    (_, i) => i !== index
                                  ),
                                })
                              }
                            >
                              <Trash2 className="size-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                {/* AI要約（報道・会見）タブ */}
                <TabsContent value="ai" className="space-y-5">
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5 pr-4">
                      <Label
                        htmlFor="cand-ai-summarized"
                        className="flex items-center gap-1.5 font-semibold"
                      >
                        <Bot className="size-4" />
                        「報道・会見をもとにAIで整理」ラベルを表示する
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        公開ページの報道要約枠に AI 整理ラベルを表示します
                      </p>
                    </div>
                    <Switch
                      id="cand-ai-summarized"
                      checked={editing.isAiSummarized}
                      onCheckedChange={(checked) =>
                        setEditing({ ...editing, isAiSummarized: checked })
                      }
                    />
                  </div>

                  {/* 選挙公報・情報源区分 */}
                  <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="cand-source-category">情報源区分</Label>
                      <Select
                        value={editing.sourceCategory}
                        onValueChange={(value) =>
                          setEditing({
                            ...editing,
                            sourceCategory: value as ElectionSourceCategory,
                          })
                        }
                      >
                        <SelectTrigger id="cand-source-category">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ELECTION_SOURCE_CATEGORY_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cand-gazette-url">
                        選挙公報PDFリンク（公式URL）
                      </Label>
                      <Input
                        id="cand-gazette-url"
                        type="url"
                        value={editing.gazetteUrl}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            gazetteUrl: e.target.value,
                          })
                        }
                        placeholder="https://www.city.oita.oita.jp/.../koho.pdf"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cand-gazette-date">公報確認日</Label>
                      <Input
                        id="cand-gazette-date"
                        type="date"
                        value={editing.gazettePublishedAt}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            gazettePublishedAt: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* AI下書き作成補助パネル */}
                  <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Sparkles className="size-4" />
                      会見テキスト・出典からAI要約下書きを作成（補助）
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        value={draftSourceTitle}
                        onChange={(e) => setDraftSourceTitle(e.target.value)}
                        placeholder="出典タイトル（例：大分合同新聞 出馬会見記事）"
                      />
                      <Input
                        type="url"
                        value={draftSourceUrl}
                        onChange={(e) => setDraftSourceUrl(e.target.value)}
                        placeholder="出典URL（https://...）"
                      />
                    </div>
                    <Textarea
                      rows={3}
                      value={draftRawText}
                      onChange={(e) => setDraftRawText(e.target.value)}
                      placeholder="出馬会見や報道の要旨テキストを貼り付けて「下書き作成」を押すと、要約と争点別回答の下書きを生成します"
                    />
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={generatingDraft}
                        onClick={handleGenerateAiDraft}
                      >
                        <Sparkles className="mr-1.5 size-3.5" />
                        {generatingDraft ? "生成中..." : "AI要約下書きを作成"}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cand-press-summary">
                      出馬会見・報道ベース要約テキスト
                    </Label>
                    <Textarea
                      id="cand-press-summary"
                      rows={4}
                      value={editing.pressSummary}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          pressSummary: e.target.value,
                        })
                      }
                      placeholder="報道や出馬会見で確認できた主な主張を事実ベースで記載してください"
                    />
                  </div>

                  {/* 出典リンク動的追加・削除 */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>
                        出典リンク一覧（{editing.pressSources.length}件）
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            pressSources: [
                              ...editing.pressSources,
                              {
                                _uid: crypto.randomUUID(),
                                title: "",
                                url: "",
                                date: "",
                              },
                            ],
                          })
                        }
                      >
                        <Plus className="mr-1.5 size-3.5" />
                        出典を追加
                      </Button>
                    </div>

                    {editing.pressSources.length === 0 ? (
                      <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                        出典リンクはまだ登録されていません。
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {editing.pressSources.map((source, index) => (
                          <div
                            key={source._uid}
                            className="grid gap-3 rounded-lg border p-3 sm:grid-cols-12 sm:items-end"
                          >
                            <div className="space-y-1.5 sm:col-span-4">
                              <Label>記事・資料タイトル *</Label>
                              <Input
                                value={source.title}
                                onChange={(e) => {
                                  const next = [...editing.pressSources];
                                  next[index] = {
                                    ...source,
                                    title: e.target.value,
                                  };
                                  setEditing({
                                    ...editing,
                                    pressSources: next,
                                  });
                                }}
                                placeholder="大分合同新聞（2026年12月）"
                              />
                            </div>
                            <div className="space-y-1.5 sm:col-span-5">
                              <Label>URL *</Label>
                              <Input
                                type="url"
                                value={source.url}
                                onChange={(e) => {
                                  const next = [...editing.pressSources];
                                  next[index] = {
                                    ...source,
                                    url: e.target.value,
                                  };
                                  setEditing({
                                    ...editing,
                                    pressSources: next,
                                  });
                                }}
                                placeholder="https://..."
                              />
                            </div>
                            <div className="space-y-1.5 sm:col-span-2">
                              <Label>日付（任意）</Label>
                              <Input
                                type="date"
                                value={source.date ?? ""}
                                onChange={(e) => {
                                  const next = [...editing.pressSources];
                                  next[index] = {
                                    ...source,
                                    date: e.target.value,
                                  };
                                  setEditing({
                                    ...editing,
                                    pressSources: next,
                                  });
                                }}
                              />
                            </div>
                            <div className="sm:col-span-1 flex justify-end">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="出典を削除"
                                onClick={() =>
                                  setEditing({
                                    ...editing,
                                    pressSources: editing.pressSources.filter(
                                      (_, i) => i !== index
                                    ),
                                  })
                                }
                              >
                                <Trash2 className="size-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 争点別比較（AI要約/報道整理） */}
                  <div className="space-y-3 rounded-lg border p-4">
                    <h4 className="text-sm font-semibold">
                      争点別比較（空欄の場合は公開画面に「確認中」と表示）
                    </h4>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {issueFields.map((field) => (
                        <div key={field.key} className="space-y-1.5">
                          <Label htmlFor={`issue-${field.key}`}>
                            {field.label}
                          </Label>
                          <Textarea
                            id={`issue-${field.key}`}
                            rows={3}
                            value={editing.issueAnswers[field.key] ?? ""}
                            onChange={(e) =>
                              setEditing({
                                ...editing,
                                issueAnswers: {
                                  ...editing.issueAnswers,
                                  [field.key]: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* 本人回答（取材・アンケート）タブ */}
                <TabsContent value="direct" className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="cand-contact-status">
                        取材・アンケート回答状況
                      </Label>
                      <Select
                        value={editing.contactStatus}
                        onValueChange={(value) =>
                          setEditing({
                            ...editing,
                            contactStatus: value as ElectionContactStatus,
                          })
                        }
                      >
                        <SelectTrigger id="cand-contact-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ELECTION_CONSTANTS.contactStatuses.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cand-answered-at">回答日</Label>
                      <Input
                        id="cand-answered-at"
                        type="date"
                        value={editing.answeredAt}
                        onChange={(e) =>
                          setEditing({ ...editing, answeredAt: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cand-direct-headline">
                      本人回答の注目政策（見出し）
                    </Label>
                    <Input
                      id="cand-direct-headline"
                      value={editing.directHeadline}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          directHeadline: e.target.value,
                        })
                      }
                      placeholder="本人・事務所から寄せられた重点政策をそのまま記載"
                    />
                  </div>

                  <div className="space-y-3 rounded-lg border p-4">
                    <h4 className="text-sm font-semibold">
                      共通質問への本人回答（原文そのまま掲載）
                    </h4>
                    <div className="space-y-4">
                      {ELECTION_CONSTANTS.directQuestionFields.map((q) => (
                        <div key={q.key} className="space-y-1.5">
                          <Label htmlFor={`direct-${q.key}`}>{q.label}</Label>
                          <Textarea
                            id={`direct-${q.key}`}
                            rows={3}
                            value={editing.directAnswers[q.key]}
                            onChange={(e) =>
                              setEditing({
                                ...editing,
                                directAnswers: {
                                  ...editing.directAnswers,
                                  [q.key]: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-end gap-2 border-t pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  キャンセル
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "保存中..." : "保存する"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
