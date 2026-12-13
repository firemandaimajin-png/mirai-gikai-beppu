"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  homepageImageAccept,
  homepageImageLimit,
} from "@/features/homepage/shared/utils/image-file";
import {
  getPoliticianProfileFormValues,
  type PoliticianProfileInput,
  type PoliticianProfileRecord,
  parsePoliticianProfileForm,
} from "../../shared/utils/politician-profile";

const fields = [
  { key: "name", label: "氏名", type: "text" },
  { key: "name_kana", label: "ふりがな", type: "text" },
  { key: "number", label: "議席番号", type: "number" },
  { key: "birth_date", label: "生年月日", type: "text" },
  { key: "election_count", label: "当選回数", type: "number" },
  { key: "faction", label: "所属会派", type: "text" },
  { key: "standing_committee", label: "常任委員会", type: "text" },
  { key: "special_committee", label: "特別委員会", type: "text" },
  { key: "image_url", label: "顔写真URL", type: "url" },
  { key: "homepage", label: "公式サイトURL", type: "url" },
  { key: "blog_url", label: "ブログURL", type: "url" },
  { key: "sns_x", label: "X（旧Twitter）URL", type: "url" },
  { key: "sns_instagram", label: "Instagram URL", type: "url" },
  { key: "sns_facebook", label: "Facebook URL", type: "url" },
  { key: "sns_youtube", label: "YouTube URL", type: "url" },
  { key: "sns_note", label: "note URL", type: "url" },
  { key: "sns_line", label: "LINE公式 URL", type: "url" },
  { key: "address", label: "公開住所", type: "text" },
  { key: "contact", label: "公開電話番号", type: "text" },
] as const;

export function PoliticianManager({
  politicians,
  onSave,
  onUpload,
  onRestore,
  onRefresh,
  scrollToForm,
}: {
  politicians: PoliticianProfileRecord[];
  onSave: (
    input: PoliticianProfileInput
  ) => Promise<{ data?: { id: string }; error?: string; warning?: string }>;
  onUpload?: (input: FormData) => Promise<{ url?: string; error?: string }>;
  onRestore?: (
    id: string
  ) => Promise<{ data?: { id: string }; error?: string; warning?: string }>;
  onRefresh: () => void;
  scrollToForm: () => void;
}) {
  const [editingId, setEditingId] = useState<string>();
  const [form, setForm] = useState(getPoliticianProfileFormValues);
  const [preview, setPreview] = useState<PoliticianProfileInput | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleRestore(politician: PoliticianProfileRecord) {
    if (!onRestore) return;
    setRestoringId(politician.id);
    setError("");
    setMessage("");
    try {
      const result = await onRestore(politician.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      setMessage(`${politician.name}を現職に戻しました。`);
      setError(result.warning ?? "");
      onRefresh();
    } catch (restoreError) {
      console.error("Restore councillor error:", restoreError);
      setError("現職に戻せませんでした");
    } finally {
      setRestoringId(null);
    }
  }

  function startEditing(politician?: PoliticianProfileRecord) {
    setEditingId(politician?.id);
    setForm(getPoliticianProfileFormValues(politician));
    setImageFile(null);
    if (imageInputRef.current) imageInputRef.current.value = "";
    setPreview(null);
    setConfirmed(false);
    setError("");
    setMessage("");
    scrollToForm();
  }

  function showPreview() {
    if (imageFile) {
      setError("選択した画像をアップロードしてからプレビューしてください");
      setPreview(null);
      setConfirmed(false);
      return;
    }
    const result = parsePoliticianProfileForm(form, editingId);
    if (!result.success) {
      setError(result.error.issues.map((issue) => issue.message).join("、"));
      setPreview(null);
      setConfirmed(false);
      return;
    }
    setError("");
    setPreview(result.data);
  }

  async function uploadImage() {
    if (!imageFile || !onUpload) return;
    if (imageFile.size > homepageImageLimit) {
      setError("5MB以下の画像ファイルを選んでください");
      return;
    }
    setIsUploadingImage(true);
    setError("");
    setMessage("");
    try {
      const input = new FormData();
      input.set("image", imageFile);
      const result = await onUpload(input);
      if (!result.url) {
        setError(result.error ?? "アップロード結果を確認できませんでした");
        return;
      }
      setForm((current) => ({ ...current, image_url: result.url ?? "" }));
      setImageFile(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
      setPreview(null);
      setConfirmed(false);
      setMessage("顔写真をアップロードしました。URL欄に設定しました。");
    } catch (uploadError) {
      console.error("Politician image upload failed:", uploadError);
      setError("議員写真をアップロードできませんでした");
    } finally {
      setIsUploadingImage(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!preview || !confirmed) {
      setError("保存前の表示と公式資料を確認してください");
      return;
    }
    setIsSubmitting(true);
    setError("");
    setMessage("");
    try {
      const result = await onSave(preview);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (!result.data) {
        setError(
          "保存結果を確認できませんでした。再読み込みして確認してください"
        );
        return;
      }
      setEditingId(undefined);
      setForm(getPoliticianProfileFormValues());
      setImageFile(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
      setPreview(null);
      setConfirmed(false);
      setMessage(
        editingId
          ? "議員情報を保存しました。公開サイトの更新対象になりました。"
          : "人物を登録しました。「交代と任期履歴」で就任を登録すると一覧に掲載されます。"
      );
      setError(result.warning ?? "");
      onRefresh();
    } catch (error) {
      console.error("Politician form error:", error);
      setError("議員情報を保存できませんでした");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="space-y-5 rounded-lg border bg-card p-6">
        <h2 className="text-lg font-semibold">
          {editingId ? "議員情報を編集" : "議員を登録"}
        </h2>
        <p className="text-sm text-muted-foreground">
          新規の人物は登録だけでは現職・歴代の一覧に掲載されません。「交代と任期履歴」で就任を登録してください。既存の人物の変更は公開に反映されます。別人への氏名の上書きは禁止です。
        </p>
        <Link href="/office-history" className="underline">
          交代と任期履歴を管理
        </Link>
        <p className="text-sm text-muted-foreground">
          生年月日は「昭和50年4月1日」「1975-04-01」など原資料の表記で入力できます。常任・特別委員会は別々に入力し、役職も含めて記載してください。
        </p>
        <p className="text-sm text-muted-foreground">
          住所・電話番号は議会などが公式に公開している情報のみ入力してください。空欄で保存した項目は公開表示から消えます。年齢は生年月日から計算されます。
        </p>
        {editingId && (
          <div className="flex flex-wrap gap-4 text-sm">
            <Link href="/politician-speeches" className="underline">
              議会での発言を管理
            </Link>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        <form onSubmit={handleSubmit}>
          <fieldset
            disabled={isSubmitting || isUploadingImage}
            className="space-y-5"
          >
            <div className="grid gap-4 md:grid-cols-2">
              {fields.map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={`politician-${field.key}`}>
                    {field.label}
                  </Label>
                  <Input
                    id={`politician-${field.key}`}
                    type={field.type}
                    min={field.key === "number" ? 1 : 0}
                    step={field.type === "number" ? 1 : undefined}
                    required={field.key === "name" || field.key === "number"}
                    value={form[field.key]}
                    onChange={(event) => {
                      setForm({ ...form, [field.key]: event.target.value });
                      setPreview(null);
                      setConfirmed(false);
                      setMessage("");
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="politician-image-upload">
                顔写真をアップロード
              </Label>
              <div className="flex flex-wrap items-center gap-3">
                <Input
                  id="politician-image-upload"
                  ref={imageInputRef}
                  type="file"
                  accept={homepageImageAccept}
                  onChange={(event) => {
                    setImageFile(event.target.files?.[0] ?? null);
                    setError("");
                    setPreview(null);
                    setConfirmed(false);
                    setMessage("");
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={!imageFile || !onUpload || isUploadingImage}
                  onClick={uploadImage}
                >
                  {isUploadingImage
                    ? "アップロード中..."
                    : "顔写真をアップロード"}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                PNG・JPEG・GIF・WebP（5MB以下）。アップロードすると公開URLが顔写真URL欄に入ります。URLを直接入力する方法も使えます。
              </p>
            </div>
            <Button type="button" variant="outline" onClick={showPreview}>
              保存前に表示を確認
            </Button>
            {preview && (
              <section
                aria-label="保存前の議員情報"
                className="space-y-3 rounded-lg border p-4"
              >
                <h3 className="font-semibold">{preview.name}</h3>
                <dl className="space-y-2 text-sm">
                  {fields.map((field) => {
                    const displayValue = field.key.startsWith("sns_")
                      ? ((preview.sns_links
                          ? (Reflect.get(
                              preview.sns_links,
                              field.key.replace("sns_", "")
                            ) as string | undefined)
                          : undefined) ?? "未設定")
                      : (preview[
                          field.key as Exclude<
                            (typeof fields)[number]["key"],
                            | "sns_x"
                            | "sns_instagram"
                            | "sns_facebook"
                            | "sns_youtube"
                            | "sns_note"
                            | "sns_line"
                          >
                        ] ?? "未設定");
                    return (
                      <div key={field.key}>
                        <dt className="font-medium">{field.label}</dt>
                        <dd className="break-words whitespace-pre-wrap">
                          {displayValue}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
                <p className="text-sm text-muted-foreground">
                  当選回数が未設定の場合、公開サイトは1回と表示します。写真URLは画像の参照先、公式サイトURLはリンクの参照先に使われます。
                </p>
              </section>
            )}
            <div className="flex items-start gap-2">
              <Checkbox
                id="politician-confirmed"
                checked={confirmed}
                disabled={!preview}
                onCheckedChange={(checked) => setConfirmed(checked === true)}
              />
              <Label htmlFor="politician-confirmed">
                公式資料と入力内容、保存後の公開範囲を確認しました
              </Label>
            </div>
            <div className="flex justify-end gap-2">
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => startEditing()}
                >
                  編集をやめる
                </Button>
              )}
              <Button
                type="submit"
                disabled={isSubmitting || !preview || !confirmed}
              >
                {isSubmitting
                  ? "保存中..."
                  : editingId
                    ? "変更を保存して公開"
                    : "人物を登録（就任は別途）"}
              </Button>
            </div>
          </fieldset>
        </form>
      </section>
      <section className="rounded-lg border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">
          登録済み議員 ({politicians.length}人)
        </h2>
        <ul className="divide-y">
          {politicians.map((politician) => (
            <li
              key={politician.id}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-semibold">
                  {politician.name}
                  {politician.is_current === false && (
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      （非現職）
                    </span>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  議席{politician.number}番・{politician.faction || "無所属"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {politician.is_current === false && onRestore && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`${politician.name}を現職に戻す`}
                    disabled={isSubmitting || restoringId !== null}
                    onClick={() => handleRestore(politician)}
                  >
                    {restoringId === politician.id ? "処理中..." : "現職に戻す"}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`${politician.name}を編集`}
                  disabled={isSubmitting || restoringId !== null}
                  onClick={() => startEditing(politician)}
                >
                  編集
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
