"use client";

import {
  ArrowLeft,
  CalendarDays,
  Link2,
  MessageSquareText,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PhotoBackground } from "@/components/layouts/photo-background";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import { TopicVoicesSection } from "@/features/bills/client/components/articles/topic-voices-section";
import { NewPostBadge } from "@/features/new-posts/client/components/new-post-provider";
import type { BillPickupItem } from "../../shared/utils/build-bill-pickup-items";
import {
  filterBillPickupItems,
  formatBillPickupNumber,
  getBillPickupHeading,
} from "../../shared/utils/build-bill-pickup-items";

type Props = {
  items: BillPickupItem[];
  detailMode?: boolean;
  detailTitle?: string;
  backHref?: string;
  backLabel?: string;
};

function formatDate(date: string): string {
  if (!date) return "";
  return new Date(`${date}T00:00:00`).toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatUpdatedDate(date: string): string {
  return new Date(date).toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getCategoryTagClass(category: string): string {
  switch (category) {
    case "子育て・教育":
      return "border-pink-200 bg-pink-50 text-pink-800";
    case "安心・安全・防災":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "まちづくり・暮らし":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "まちの仕組み・選挙":
      return "border-violet-200 bg-violet-50 text-violet-800";
    default:
      return "border-mirai-border bg-mirai-surface-grouped text-mirai-text";
  }
}

function getStatusLabel(status: string | null): string {
  switch (status) {
    case "preparing":
      return "議案上程前";
    case "submitted":
      return "上程済み";
    case "in_committee":
      return "委員会審査中";
    case "plenary_session":
      return "本会議採決中";
    case "approved":
      return "可決";
    case "rejected":
      return "否決";
    case "adopted":
      return "採択";
    case "partially_adopted":
      return "趣旨採択";
    case "reported":
      return "専決処分報告";
    default:
      return "";
  }
}

function getStatusBadgeClass(status: string | null): string {
  switch (status) {
    case "approved":
    case "adopted":
    case "reported":
      return "bg-primary text-white";
    case "rejected":
      return "bg-gray-700 text-white";
    case "submitted":
    case "in_committee":
    case "plenary_session":
      return "bg-primary/20 text-primary-accent";
    default:
      return "hidden";
  }
}

function getSessionHref(
  meetingType: string,
  meetingId: number,
  sessionId: number
): string {
  const meetingPath = meetingType === "委員会" ? "committee" : "plenary";
  return `/committees/${meetingPath}/${meetingId}/${sessionId}`;
}

export function BillPickupsView({
  items,
  detailMode = false,
  detailTitle,
  backHref,
  backLabel,
}: Props) {
  const resolvedBackHref = backHref ?? (detailMode ? "/bills" : "/");
  const resolvedBackLabel =
    backLabel ?? (detailMode ? "議案一覧へ戻る" : "トップページへ戻る");
  const [activeCategory, setActiveCategory] = useState("すべて");
  const categories = [
    "子育て・教育",
    "安心・安全・防災",
    "まちづくり・暮らし",
    "まちの仕組み・選挙",
  ];
  const filteredItems = filterBillPickupItems(items, activeCategory);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={resolvedBackHref}
        className="inline-flex items-center gap-1 text-sm text-mirai-text-muted hover:text-mirai-text"
      >
        <ArrowLeft className="size-3.5" />
        {resolvedBackLabel}
      </Link>

      <header className="relative isolate overflow-hidden rounded-2xl px-6 py-6">
        <PhotoBackground tone="pink" page="bills" />
        <p className="text-xs font-medium text-primary-accent">ピックアップ</p>
        <h1 className="mt-2 text-xl font-bold text-mirai-text sm:text-2xl">
          {detailMode ? "議案詳細" : "議案一覧"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-mirai-text-secondary">
          本会議・委員会の議事録で取り上げられた議案を随時更新しています。
        </p>
      </header>

      {!detailMode && (
        <p className="text-sm text-mirai-text-muted">{items.length}件の議案</p>
      )}

      {items.length === 0 ? (
        <p className="rounded-xl border border-mirai-border bg-white p-6 text-sm text-mirai-text-muted">
          議案はありません。
        </p>
      ) : (
        <>
          {!detailMode && (
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="カテゴリ"
            >
              {["すべて", ...categories].map((category) => (
                <Button
                  key={category}
                  type="button"
                  variant="ghost"
                  aria-pressed={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                  className={`h-auto rounded-full border px-4 py-2 text-sm font-semibold ${
                    category === "すべて"
                      ? activeCategory === category
                        ? "border-primary/30 bg-mirai-gradient text-mirai-text hover:bg-mirai-gradient"
                        : "border-mirai-border bg-white text-mirai-text-muted hover:bg-mirai-surface-muted"
                      : `${getCategoryTagClass(category)} ${
                          activeCategory === category
                            ? "shadow-sm ring-1 ring-current/20"
                            : "opacity-75 hover:opacity-100"
                        }`
                  }`}
                >
                  {category}
                </Button>
              ))}
            </div>
          )}

          {filteredItems.length === 0 ? (
            <p className="rounded-xl border border-mirai-border bg-white p-6 text-sm text-mirai-text-muted">
              このカテゴリの議案はありません。
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {filteredItems.map((item) => {
                const firstReference = item.references[0];
                const billNumber =
                  firstReference?.billNumber ?? item.billNumber ?? null;
                const referenceDate = firstReference?.date ?? "";
                const officialBillName =
                  firstReference?.billName ??
                  item.officialName ??
                  item.title ??
                  "";
                const heading = getBillPickupHeading(
                  officialBillName,
                  item.description,
                  item.relatedTopicTitles,
                  item.title
                );
                return (
                  <li
                    key={item.billId}
                    className="overflow-hidden rounded-2xl border border-mirai-border bg-white shadow-sm"
                  >
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <NewPostBadge
                          contentType="bills"
                          contentId={item.billId}
                          relatedPublications={item.relatedTopicArticleIds.map(
                            (id) => ({
                              contentType: "bill_articles",
                              contentId: id,
                            })
                          )}
                        />
                        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-accent">
                          {item.kind}
                        </span>
                        {item.status && getStatusLabel(item.status) && (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusBadgeClass(item.status)}`}
                          >
                            {getStatusLabel(item.status)}
                          </span>
                        )}
                        {formatBillPickupNumber(billNumber, referenceDate) && (
                          <p className="text-sm text-mirai-text-muted">
                            {formatBillPickupNumber(billNumber, referenceDate)}
                          </p>
                        )}
                      </div>
                      <h2 className="mt-2 text-xl font-bold leading-snug text-mirai-text group-hover:text-primary-accent">
                        {detailMode && detailTitle ? detailTitle : heading}
                      </h2>
                      {officialBillName && heading !== officialBillName && (
                        <p className="mt-1 text-xs text-mirai-text-muted">
                          正式名称：{officialBillName}
                        </p>
                      )}
                      {item.categories.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {item.categories.map((category) => (
                            <span
                              key={category}
                              className={`rounded-full border px-3 py-1 text-xs font-medium ${getCategoryTagClass(category)}`}
                            >
                              {category}
                            </span>
                          ))}
                        </div>
                      )}
                      {item.description ? (
                        <p className="mt-3 text-sm leading-relaxed text-mirai-text-secondary">
                          <span className="line-clamp-3">
                            {item.description}
                          </span>
                          {!detailMode && (
                            <>
                              {" "}
                              <Link
                                href={`/committees/bill-pickups/${item.billId}`}
                                className="inline-flex items-center gap-0.5 text-sm font-semibold text-primary-accent hover:underline"
                              >
                                詳細を見る
                                <Link2
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              </Link>
                            </>
                          )}
                        </p>
                      ) : (
                        !detailMode && (
                          <Link
                            href={`/committees/bill-pickups/${item.billId}`}
                            className="mt-3 inline-flex items-center gap-0.5 text-sm font-semibold text-primary-accent hover:underline"
                          >
                            詳細を見る
                            <Link2 aria-hidden="true" className="size-3.5" />
                          </Link>
                        )
                      )}
                      {siteConfig.features.aiInterview &&
                        item.hasInterviewConfig &&
                        !(detailMode && detailTitle) && (
                          <div className="mt-4">
                            <Button
                              asChild
                              size="sm"
                              className="gap-1.5 bg-mirai-gradient font-bold text-mirai-text hover:opacity-90"
                            >
                              <Link href={getInterviewLPLink(item.billId)}>
                                <MessageCircle
                                  aria-hidden="true"
                                  className="size-4"
                                />
                                AIインタビューへ進む
                              </Link>
                            </Button>
                          </div>
                        )}
                      {item.updatedAt && (
                        <p className="mt-3 text-xs text-mirai-text-muted">
                          更新日：{formatUpdatedDate(item.updatedAt)}
                        </p>
                      )}
                      {item.references.length > 0 && (
                        <p className="mt-3 text-xs text-mirai-text-muted">
                          関連する議事録 {item.references.length}件
                        </p>
                      )}
                      {item.topicVoices && item.topicVoices.length > 0 && (
                        <div className="-mx-4 sm:-mx-6">
                          <TopicVoicesSection
                            articleId={item.billId}
                            voices={item.topicVoices}
                          />
                        </div>
                      )}
                      {siteConfig.features.aiInterview &&
                        item.hasInterviewConfig && (
                          <div className="mt-4">
                            <Button
                              asChild
                              size="sm"
                              className="gap-1.5 bg-brand text-xs font-bold text-white hover:bg-brand/90"
                            >
                              <Link href={`/bills/${item.billId}/interview`}>
                                <MessageSquareText
                                  aria-hidden="true"
                                  className="size-4"
                                />
                                {siteConfig.interviewTone.talkButtonLabel}
                              </Link>
                            </Button>
                          </div>
                        )}
                    </div>

                    {item.references.length > 0 && (
                      <ul className="space-y-2 border-t border-mirai-border px-6 py-4">
                        {item.references.map((reference) => (
                          <li
                            key={`${reference.meetingId}-${reference.sessionId}-${reference.billNumber}-${reference.billName}`}
                          >
                            <Link
                              href={getSessionHref(
                                reference.meetingType,
                                reference.meetingId,
                                reference.sessionId
                              )}
                              className="inline-flex flex-wrap items-center gap-1.5 text-sm text-primary-accent hover:underline"
                            >
                              <CalendarDays
                                aria-hidden="true"
                                className="size-4"
                              />
                              <span>{reference.meetingTitle}</span>
                              {reference.date && (
                                <span>（{formatDate(reference.date)}）</span>
                              )}
                              {reference.billNumber && (
                                <span>{reference.billNumber}</span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
