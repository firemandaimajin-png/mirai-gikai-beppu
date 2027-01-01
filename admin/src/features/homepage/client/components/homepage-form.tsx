"use client";

import { isBrandColor } from "@mirai-gikai/shared/homepage/brand-palette";
import {
  type HomepageContent,
  type HomepageField,
  type HomepageRecord,
  homepageFields,
  homepageKeys,
  isHomepageUrl,
  parseHomepageContent,
} from "@mirai-gikai/shared/homepage/content";
import { resolveCouncilActivityStatus } from "@mirai-gikai/shared/homepage/session-status";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  imageFileAccept,
  imageFileLimit,
} from "@/features/content-management/shared/utils/image-file";
import { cn } from "@/lib/utils";
import { resolvePreviewUrl } from "../../shared/utils/resolve-preview-url";

const sections = [
  ...new Set(homepageKeys.map((key) => homepageFields[key].section)),
];

export function HomepageForm({
  initial,
  webUrl = "",
  onSave,
  onUpload,
}: {
  initial: HomepageRecord;
  webUrl?: string;
  onSave: (
    content: HomepageContent,
    revision: number
  ) => Promise<{ data?: HomepageRecord; error?: string; warning?: string }>;
  onUpload: (input: FormData) => Promise<{ url?: string; error?: string }>;
}) {
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial.content);
  const [files, setFiles] = useState<Partial<Record<HomepageField, File>>>({});
  const [preview, setPreview] = useState<HomepageContent | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<HomepageField | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<HomepageField, string>>
  >({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const hasFiles = Object.keys(files).length > 0;
  const errorRef = useRef<HTMLParagraphElement>(null);
  const previewRef = useRef<HTMLElement>(null);
  const fileInputRefs = useRef<
    Partial<Record<HomepageField, HTMLInputElement | null>>
  >({});

  // 確認ボタンはフォームの下端にあるため、結果（エラー/プレビュー）が見える位置まで移動する
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView?.({ block: "center" });
  }, [error]);
  useEffect(() => {
    if (preview) previewRef.current?.scrollIntoView?.({ block: "start" });
  }, [preview]);

  function invalidatePreview() {
    setPreview(null);
    setConfirmed(false);
    setMessage("");
    setError("");
    setFieldErrors({});
  }

  function clearFileSelection(key: HomepageField) {
    setFiles((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    const inputEl = fileInputRefs.current[key];
    if (inputEl) inputEl.value = "";
  }

  function change(key: HomepageField, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    invalidatePreview();
  }

  async function upload(key: HomepageField) {
    const file = files[key];
    if (!file) return;
    setBusy(true);
    setUploadingKey(key);
    invalidatePreview();
    try {
      const input = new FormData();
      input.set("image", file);
      const result = await onUpload(input);
      if (!result.url) {
        const uploadError =
          result.error ?? "アップロード結果を確認できませんでした";
        setError(uploadError);
        setFieldErrors((current) => ({ ...current, [key]: uploadError }));
        return;
      }
      change(key, result.url);
      clearFileSelection(key);
      setMessage(
        "画像をアップロードしました。トップページにはまだ反映されません。プレビュー後に保存してください。"
      );
    } catch (error) {
      console.error("Homepage image upload failed:", error);
      setError("画像をアップロードできませんでした");
      setFieldErrors((current) => ({
        ...current,
        [key]: "画像をアップロードできませんでした",
      }));
    } finally {
      setUploadingKey(null);
      setBusy(false);
    }
  }

  function showPreview() {
    invalidatePreview();
    try {
      if (hasFiles)
        throw new Error(
          "選択中の画像をアップロードするか、選択を取り消してください"
        );
      setPreview(parseHomepageContent(form));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "入力を確認してください"
      );
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!preview || !confirmed || hasFiles) {
      setError("プレビューとリンク先を確認し、確認欄にチェックしてください");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await onSave(preview, saved.revision);
      if (!result.data) {
        setError(
          result.error ??
            "保存結果を確認できません。再読み込みして確認してください"
        );
        return;
      }
      setSaved(result.data);
      setForm(result.data.content);
      setPreview(null);
      setConfirmed(false);
      setMessage(
        "トップページを保存しました。公開サイトの更新対象になりました。"
      );
      setError(result.warning ?? "");
    } catch (error) {
      console.error("Homepage save failed:", error);
      setError("トップページを保存できませんでした");
    } finally {
      setUploadingKey(null);
      setBusy(false);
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
      <p className="text-sm text-muted-foreground">
        画像はPNG・JPEG・GIF・WebP（5MB以下）をアップロードするか、httpsの画像URL・サイト内パスを入力できます。アップロードした画像は公開URLに保存されるため、個人情報や利用権限のない画像を選ばないでください。アップロードだけではトップの表示は変わりません。既存の画像は削除しません。
      </p>
      <fieldset disabled={busy} className="space-y-5">
        {sections.map((section) => (
          <details
            key={section}
            open
            className="space-y-4 rounded-lg border p-4"
          >
            <summary className="cursor-pointer text-lg font-bold">
              {section}
            </summary>
            {section === "議会の活動ステータス" &&
              (() => {
                const currentStatus = resolveCouncilActivityStatus(form);
                return (
                  <div className="rounded-md border bg-muted/40 p-3 space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground">
                      現在のステータス判定（本日時点）:
                    </p>
                    <div>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
                          currentStatus.kind === "active"
                            ? "border-green-600 bg-green-50 text-green-700"
                            : "border-muted-foreground/30 bg-muted text-muted-foreground"
                        )}
                      >
                        {currentStatus.label}
                      </span>
                    </div>
                  </div>
                );
              })()}
            {homepageKeys
              .filter((key) => homepageFields[key].section === section)
              .map((key) => {
                const field = homepageFields[key];
                return (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={`home-${key}`}>{field.label}</Label>
                    {field.kind === "body" ? (
                      <Textarea
                        id={`home-${key}`}
                        rows={3}
                        value={form[key]}
                        onChange={(event) => change(key, event.target.value)}
                      />
                    ) : field.kind === "color" ? (
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          aria-label={`${field.label}（色の選択）`}
                          value={
                            isBrandColor(form[key]) ? form[key] : "#d97792"
                          }
                          onChange={(event) => change(key, event.target.value)}
                          className="h-10 w-14 cursor-pointer rounded border"
                        />
                        <Input
                          id={`home-${key}`}
                          value={form[key]}
                          placeholder="#d97792"
                          onChange={(event) => change(key, event.target.value)}
                          className="max-w-40"
                        />
                      </div>
                    ) : field.kind === "toggle" ? (
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`home-${key}`}
                          checked={form[key] !== "false"}
                          onCheckedChange={(checked) =>
                            change(key, checked === true ? "true" : "false")
                          }
                        />
                        <span className="text-sm">
                          {form[key] !== "false"
                            ? "表示する"
                            : "表示しない（トップページから消えます）"}
                        </span>
                      </div>
                    ) : field.kind === "optional-date" ? (
                      <Input
                        id={`home-${key}`}
                        type="date"
                        value={form[key]}
                        onChange={(event) => change(key, event.target.value)}
                      />
                    ) : (
                      <Input
                        id={`home-${key}`}
                        value={form[key]}
                        onChange={(event) => change(key, event.target.value)}
                      />
                    )}
                    {field.kind === "image" && (
                      <div className="space-y-2 rounded-md border bg-muted/20 p-3">
                        {form[key] && isHomepageUrl(form[key]) && (
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                              現在の画像
                            </p>
                            <Image
                              src={resolvePreviewUrl(form[key], webUrl)}
                              alt={`${field.label}の現在の画像`}
                              width={320}
                              height={120}
                              unoptimized
                              className="max-h-28 w-auto max-w-full rounded border bg-background object-contain"
                            />
                          </div>
                        )}
                        <Input
                          ref={(element) => {
                            fileInputRefs.current[key] = element;
                          }}
                          aria-label={`${field.label}のファイル`}
                          type="file"
                          accept={imageFileAccept}
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (!file) return;
                            invalidatePreview();
                            if (
                              file.size > imageFileLimit ||
                              !imageFileAccept.split(",").includes(file.type)
                            ) {
                              event.target.value = "";
                              clearFileSelection(key);
                              const validationError =
                                "5MB以下のPNG・JPEG・GIF・WebPを選んでください";
                              setError(validationError);
                              setFieldErrors((current) => ({
                                ...current,
                                [key]: validationError,
                              }));
                              return;
                            }
                            setFiles((current) => ({
                              ...current,
                              [key]: file,
                            }));
                          }}
                        />
                        {fieldErrors[key] && (
                          <p className="text-sm text-destructive">
                            {fieldErrors[key]}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={!files[key] || busy}
                            onClick={() => upload(key)}
                          >
                            {uploadingKey === key
                              ? "アップロード中..."
                              : `${field.label}をアップロード`}
                          </Button>
                          {files[key] ? (
                            <>
                              <span className="text-sm">
                                {files[key]?.name}
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                  clearFileSelection(key);
                                  invalidatePreview();
                                }}
                              >
                                選択を取り消す
                              </Button>
                            </>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              画像ファイルを選択してからアップロードを押してください（PNG・JPEG・GIF・WebP
                              / 5MB以下）
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </details>
        ))}
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={showPreview}>
            保存前に表示を確認
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setForm(saved.content);
              setFiles({});
              invalidatePreview();
            }}
          >
            最後に保存した内容に戻す
          </Button>
        </div>
        {preview && (
          <section
            ref={previewRef}
            aria-label="保存前のトップページ"
            className="space-y-5 rounded-lg border bg-card p-5"
          >
            <h2 className="text-xl font-bold">内容確認プレビュー</h2>
            <p className="text-sm text-muted-foreground">
              文章・画像・リンクの確認用です。公開ページの配置・装飾は変わりません。一般質問はリンク先が空欄なら最新会期へ自動で案内し、対象会期がない場合は表示されません。トピックス案内も公開記事がある場合のみ表示されます。
            </p>
            {sections.map((section) => (
              <section
                key={section}
                className="space-y-3 rounded-lg border p-4"
              >
                <h3 className="font-bold">{section}</h3>
                {section === "議会の活動ステータス" &&
                  (() => {
                    const status = resolveCouncilActivityStatus(preview);
                    return (
                      <div className="rounded-md border bg-muted/40 p-3 space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">
                          トップページ表示バッジ（本日時点）:
                        </p>
                        <div>
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
                              status.kind === "active"
                                ? "border-green-600 bg-green-50 text-green-700"
                                : "border-muted-foreground/30 bg-muted text-muted-foreground"
                            )}
                          >
                            {status.label}
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                <dl className="space-y-3">
                  {homepageKeys
                    .filter((key) => homepageFields[key].section === section)
                    .map((key) => {
                      const field = homepageFields[key];
                      return (
                        <div key={key}>
                          <dt className="text-sm text-muted-foreground">
                            {field.label}
                          </dt>
                          <dd className="whitespace-pre-wrap break-words">
                            {field.kind === "image" ? (
                              <Image
                                src={resolvePreviewUrl(preview[key], webUrl)}
                                alt={`${field.label}プレビュー`}
                                width={640}
                                height={240}
                                unoptimized
                                className="max-h-60 w-auto max-w-full object-contain"
                              />
                            ) : field.kind === "link" ||
                              field.kind === "optional-link" ? (
                              preview[key] ? (
                                <a
                                  href={preview[key]}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="underline"
                                >
                                  {preview[key]}
                                </a>
                              ) : key === "questionsUrl" ||
                                key === "billsUrl" ? (
                                "最新会期へ自動設定"
                              ) : (
                                "なし（表示しません）"
                              )
                            ) : field.kind === "toggle" ? (
                              preview[key] === "false" ? (
                                "表示しない"
                              ) : (
                                "表示する"
                              )
                            ) : field.kind === "color" ? (
                              <span className="inline-flex items-center gap-2">
                                <span
                                  aria-hidden="true"
                                  className="inline-block size-5 rounded border"
                                  style={{ backgroundColor: preview[key] }}
                                />
                                {preview[key]}
                              </span>
                            ) : (
                              preview[key]
                            )}
                          </dd>
                        </div>
                      );
                    })}
                </dl>
              </section>
            ))}
            <div className="flex items-center gap-2">
              <Checkbox
                id="homepage-confirm"
                checked={confirmed}
                onCheckedChange={(checked) => setConfirmed(checked === true)}
              />
              <Label htmlFor="homepage-confirm">
                文章・画像の利用権限・リンク先を確認しました。保存して公開サイトに反映します。
              </Label>
            </div>
            <Button type="submit" disabled={!confirmed || busy}>
              トップページを保存して反映
            </Button>
          </section>
        )}
      </fieldset>
    </form>
  );
}
