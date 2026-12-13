"use client";

import { resolveMayorPolicy } from "@mirai-gikai/shared/politicians/mayor-policy";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/config/site.config";
import {
  imageFileAccept,
  imageFileLimit,
} from "@/features/content-management/shared/utils/image-file";
import {
  getMayorProfileFormValues,
  type MayorProfileContent,
  type MayorProfileInput,
  type MayorProfileRecord,
  parseMayorProfileForm,
} from "../../shared/utils/mayor-profile";

const fields = [
  { key: "name", label: "氏名", type: "text" },
  { key: "name_kana", label: "ふりがな", type: "text" },
  { key: "birth_date", label: "生年月日", type: "text" },
  { key: "start_date", label: "就任日", type: "date" },
  { key: "term_number", label: "期数", type: "number" },
  { key: "image_url", label: "顔写真URL", type: "url" },
  {
    key: "official_url",
    label: `公式の${siteConfig.mayorLabel}室URL`,
    type: "url",
  },
  { key: "homepage", label: "個人公式HP URL", type: "url" },
  { key: "blog_url", label: "ブログURL", type: "url" },
  { key: "sns_x", label: "X（旧Twitter）URL", type: "url" },
  { key: "sns_instagram", label: "Instagram URL", type: "url" },
  { key: "sns_facebook", label: "Facebook URL", type: "url" },
  { key: "sns_youtube", label: "YouTube URL", type: "url" },
  { key: "sns_note", label: "note URL", type: "url" },
  { key: "sns_line", label: "LINE公式 URL", type: "url" },
] as const;

export function MayorProfileForm({
  initial,
  isCurrent = true,
  onSave,
  onUpload,
  onRestore,
  onRefresh,
  onCreated,
}: {
  initial: MayorProfileRecord;
  isCurrent?: boolean;
  onSave: (input: MayorProfileInput) => Promise<{
    data?: MayorProfileRecord;
    error?: string;
    warning?: string;
  }>;
  onUpload?: (input: FormData) => Promise<{ url?: string; error?: string }>;
  onRestore?: (id: number) => Promise<{
    data?: { id: string };
    error?: string;
    warning?: string;
  }>;
  onRefresh?: () => void;
  onCreated?: (id: number) => void;
}) {
  const [form, setForm] = useState(() => getMayorProfileFormValues(initial));
  const [saved, setSaved] = useState(initial);
  const [currentStatus, setCurrentStatus] = useState(isCurrent);
  const [preview, setPreview] = useState<MayorProfileContent | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView?.({ block: "center" });
  }, [error]);
  const policy = preview
    ? resolveMayorPolicy(preview)
    : { motto: null, heading: null, pillars: [] };

  async function handleRestore() {
    if (!onRestore || saved.id <= 0) return;
    setRestoring(true);
    setError("");
    setMessage("");
    try {
      const result = await onRestore(saved.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      setCurrentStatus(true);
      setMessage(
        `現職に戻しました。公開サイトの${siteConfig.mayorLabel}表示が更新されます。`
      );
      setError(result.warning ?? "");
      onRefresh?.();
    } catch (restoreError) {
      console.error("Restore mayor error:", restoreError);
      setError("現職に戻せませんでした");
    } finally {
      setRestoring(false);
    }
  }

  function changeField(key: keyof typeof form, value: string) {
    setForm({ ...form, [key]: value });
    setPreview(null);
    setConfirmed(false);
    setMessage("");
  }

  async function uploadImage() {
    if (!imageFile || !onUpload) return;
    setUploadingImage(true);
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
      changeField("image_url", result.url);
      setImageFile(null);
      setMessage(
        "顔写真をアップロードしました。プロフィールの保存後に公開されます。"
      );
    } catch (uploadError) {
      console.error("Mayor image upload error:", uploadError);
      setError("顔写真をアップロードできませんでした");
    } finally {
      setUploadingImage(false);
    }
  }

  function showPreview() {
    if (imageFile) {
      setError("選択中の顔写真をアップロードするか、選択を取り消してください");
      setPreview(null);
      setConfirmed(false);
      return;
    }
    const result = parseMayorProfileForm(form);
    setConfirmed(false);
    if (!result.success) {
      setError(result.error.issues.map((issue) => issue.message).join("、"));
      setPreview(null);
      return;
    }
    setError("");
    setPreview(result.data);
  }

  function resetForm() {
    setForm(getMayorProfileFormValues(saved));
    setImageFile(null);
    setPreview(null);
    setConfirmed(false);
    setError("");
    setMessage("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!preview || !confirmed || imageFile) {
      setError(
        "先に「保存前に表示を確認」を押し、内容を確認してから確認欄にチェックしてください"
      );
      return;
    }
    if (
      !saved.id &&
      (preview.start_date === null) !== (preview.term_number === null)
    ) {
      setError("就任日と期数は両方入力するか、両方空欄にしてください");
      return;
    }
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const result = await onSave({
        id: saved.id || undefined,
        content: preview,
      });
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
      setSaved(result.data);
      setForm(getMayorProfileFormValues(result.data));
      setImageFile(null);
      setPreview(null);
      setConfirmed(false);
      if (!saved.id) {
        onCreated?.(result.data.id);
      }
      setMessage(
        saved.id
          ? `${siteConfig.mayorLabel}プロフィールを保存しました。公開サイトの更新対象になりました。`
          : "人物を登録しました。公開するには「交代と任期履歴」で公式出典を確認して任期を登録してください。"
      );
      setError(result.warning ?? "");
    } catch (error) {
      console.error("Mayor profile form error:", error);
      setError(`${siteConfig.mayorLabel}プロフィールを保存できませんでした`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {error && (
        <p role="alert" ref={errorRef}>
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {saved.id > 0 && !currentStatus && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 p-4 text-sm">
          <p>
            この人物は現在<strong>「非現職」</strong>
            です。誤って退任扱いにした場合などは、下のボタンから現職に戻せます。
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={submitting || restoring || !onRestore}
            onClick={handleRestore}
          >
            {restoring ? "処理中..." : "現職に戻す"}
          </Button>
        </div>
      )}
      <fieldset
        disabled={submitting || restoring || uploadingImage}
        className="space-y-5"
      >
        <div className="grid gap-4 md:grid-cols-2">
          {fields.map((field) => (
            <div className="space-y-2" key={field.key}>
              <Label htmlFor={`mayor-${field.key}`}>{field.label}</Label>
              <Input
                id={`mayor-${field.key}`}
                type={field.type}
                min={field.type === "number" ? 1 : undefined}
                step={field.type === "number" ? 1 : undefined}
                required={field.key === "name"}
                readOnly={
                  saved.id > 0 &&
                  (field.key === "start_date" || field.key === "term_number")
                }
                value={form[field.key]}
                onChange={(event) => changeField(field.key, event.target.value)}
              />
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          新規登録時は就任日・期数も入力できます。人物は非現職で保存され、公開には「交代と任期履歴」で公式出典を確認して任期を登録する必要があります。登録済み人物の任期変更は同画面で行います。
        </p>
        <div className="space-y-2">
          <Label htmlFor="mayor-image-file">顔写真のアップロード</Label>
          <Input
            id="mayor-image-file"
            type="file"
            accept={imageFileAccept}
            disabled={!onUpload || uploadingImage}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              if (
                file.size > imageFileLimit ||
                !imageFileAccept.split(",").includes(file.type)
              ) {
                setError("5MB以下のPNG・JPEG・GIF・WebPを選んでください");
                return;
              }
              setImageFile(file);
              setError("");
            }}
          />
          {imageFile && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm">{imageFile.name}</span>
              <Button
                type="button"
                variant="outline"
                disabled={uploadingImage}
                onClick={uploadImage}
              >
                {uploadingImage ? "アップロード中..." : "顔写真をアップロード"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={uploadingImage}
                onClick={() => setImageFile(null)}
              >
                選択を取り消す
              </Button>
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            PNG・JPEG・GIF・WebP（5MB以下）。アップロードした画像は公開URLに保存されます。利用権限のない画像は選ばないでください。
          </p>
        </div>
        <div className="space-y-4 rounded-lg border p-4">
          <p className="text-sm font-medium">
            基本方針・施策項目（任意・未入力時は非表示）
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="mayor-policy_motto">基本方針</Label>
              <Input
                id="mayor-policy_motto"
                type="text"
                value={form.policy_motto}
                onChange={(event) =>
                  changeField("policy_motto", event.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mayor-policy_heading">施策・柱の見出し</Label>
              <Input
                id="mayor-policy_heading"
                type="text"
                placeholder="例: まちづくりの5つの柱（空欄時は項目数から自動生成）"
                value={form.policy_heading}
                onChange={(event) =>
                  changeField("policy_heading", event.target.value)
                }
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="mayor-policy_pillars">
              施策・柱の項目（1行に1項目）
            </Label>
            <Textarea
              id="mayor-policy_pillars"
              rows={5}
              value={form.policy_pillars}
              onChange={(event) =>
                changeField("policy_pillars", event.target.value)
              }
            />
          </div>
          <p className="text-sm text-muted-foreground">
            ここに入力した内容が一覧カードと詳細ページに優先表示されます。すべて空欄の場合は紹介文からの自動抽出にフォールバックし、見つからなければ非表示になります。
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="mayor-bio">紹介文・経歴・基本方針</Label>
          <Textarea
            id="mayor-bio"
            rows={12}
            value={form.bio}
            onChange={(event) => changeField("bio", event.target.value)}
          />
          <p className="text-sm text-muted-foreground">
            上の基本方針・施策項目が未入力の場合に限り、この紹介文から柱を自動抽出します。下のプレビューで確認してください。
          </p>
        </div>
        <Button type="button" variant="outline" onClick={showPreview}>
          保存前に表示を確認
        </Button>
        {preview && (
          <section
            aria-label={`保存前の${siteConfig.mayorLabel}プロフィール`}
            className="space-y-4 rounded-lg border bg-card p-5"
          >
            <div className="flex items-center gap-4">
              {preview.image_url && (
                <Image
                  src={preview.image_url}
                  alt="顔写真プレビュー"
                  width={96}
                  height={96}
                  unoptimized
                  className="size-24 rounded-full object-cover"
                />
              )}
              <div>
                <p className="text-sm">{preview.name_kana}</p>
                <h2 className="text-xl font-bold">{preview.name}</h2>
              </div>
            </div>
            <dl className="space-y-2 text-sm">
              <div>
                <dt>生年月日（年齢は公開時に自動計算）</dt>
                <dd>{preview.birth_date ?? "未設定"}</dd>
              </div>
              <div>
                <dt>就任日</dt>
                <dd>{preview.start_date ?? "未設定"}</dd>
              </div>
              <div>
                <dt>期数</dt>
                <dd>
                  {preview.term_number == null
                    ? "未設定"
                    : `${preview.term_number}期目`}
                </dd>
              </div>
            </dl>
            <p className="whitespace-pre-wrap">{preview.bio}</p>
            {preview.official_url && (
              <a
                href={preview.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                {siteConfig.cityName}公式サイトの{siteConfig.mayorLabel}室を見る
              </a>
            )}
            <section
              aria-label="一覧カードの政策表示"
              className="space-y-2 border-t pt-4"
            >
              <h3 className="font-semibold">
                {policy.heading ?? "基本方針・施策の柱"}
              </h3>
              {policy.motto || policy.heading || policy.pillars.length > 0 ? (
                <>
                  {policy.motto && <p>基本方針「{policy.motto}」</p>}
                  {policy.pillars.length > 0 && (
                    <ul className="list-disc pl-5">
                      {policy.pillars.map((pillar, index) => (
                        <li key={`${index}-${pillar}`}>{pillar}</li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <p>
                  基本方針・施策の柱が未入力で、紹介文からも読み取れないため、一覧カードには柱を表示しません。
                </p>
              )}
            </section>
          </section>
        )}
        <div className="flex items-start gap-2">
          <Checkbox
            id="mayor-confirmed"
            checked={confirmed}
            disabled={!preview}
            onCheckedChange={(checked) => setConfirmed(checked === true)}
          />
          <Label htmlFor="mayor-confirmed">
            公式資料と表示、保存後の公開範囲を確認しました
          </Label>
        </div>
        <p className="text-sm text-muted-foreground">
          保存するには「保存前に表示を確認」を押してプレビューを確認し、この確認欄にチェックしてください。未完了の状態で保存を押すと、必要な操作を表示します。
        </p>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={resetForm}>
            変更を取り消す
          </Button>
          <Button type="submit" disabled={submitting || uploadingImage}>
            {submitting
              ? "保存中..."
              : saved.id
                ? "変更を保存して公開"
                : "人物を登録"}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
