"use client";

import { getElectionInterviewLPLink } from "@mirai-gikai/shared/elections/election-interview";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import type { TopicVoice } from "@/features/bills/shared/types";

const INITIAL_VISIBLE_VOICES = 3;

type ElectionInterviewVoicesCardProps = {
  slug: string;
  hasPublicInterview: boolean;
  voices: TopicVoice[];
};

export function ElectionInterviewVoicesCard({
  slug,
  hasPublicInterview,
  voices,
}: ElectionInterviewVoicesCardProps) {
  const [expanded, setExpanded] = useState(false);

  if (!hasPublicInterview && voices.length === 0) {
    return null;
  }

  const visibleVoices = expanded
    ? voices
    : voices.slice(0, INITIAL_VISIBLE_VOICES);
  const remainingCount = Math.max(0, voices.length - INITIAL_VISIBLE_VOICES);

  return (
    <section className="overflow-hidden rounded-2xl border border-brand-accent bg-white shadow-xs">
      {/* 上部：匿名AIインタビュー案内（テーマ淡色背景） */}
      {hasPublicInterview && (
        <div className="bg-brand-light p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-primary-accent">
                <MessageSquare className="h-3.5 w-3.5" />
                匿名AIインタビュー
              </div>
              <h2 className="text-lg font-bold text-mirai-text sm:text-xl">
                匿名AIインタビュー：選挙や{siteConfig.municipalityKind}
                政への声を聞かせてください
              </h2>
              <p className="text-sm text-mirai-text-secondary">
                有権者の方もそうでない方も、投票に行く理由・迷っている理由や、これからのまちに望むことをAIがお聞きします。
              </p>
            </div>
            <Link
              href={getElectionInterviewLPLink(slug)}
              className="inline-flex items-center gap-2 rounded-full border border-mirai-text bg-white px-5 py-2.5 text-sm font-bold text-mirai-text hover:bg-mirai-surface-warm transition-colors"
            >
              <span>AIインタビューに参加する</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* 下部：みんなの生の声（同一カード内・連続表示） */}
      {voices.length > 0 && (
        <div
          className={`p-6 space-y-4 ${hasPublicInterview ? "border-t border-brand-accent/40" : ""}`}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-mirai-text">
              みんなの生の声（{voices.length}件）
            </h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {visibleVoices.map((voice) => (
              <Link
                key={voice.reportId}
                href={`/report/${voice.reportId}`}
                className="flex flex-col justify-between gap-3 rounded-xl border border-mirai-border bg-mirai-surface p-4 hover:border-primary-accent transition-colors"
              >
                <p className="text-sm leading-relaxed text-mirai-text-secondary line-clamp-4">
                  {voice.summary}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-mirai-text-muted">
                  {voice.municipalityConnectionLabel && (
                    <span className="rounded-full bg-white px-2 py-0.5 text-mirai-text-secondary">
                      {voice.municipalityConnectionLabel}
                    </span>
                  )}
                  <span>{voice.roleLabel}</span>
                </div>
              </Link>
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="pt-1 text-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setExpanded((prev) => !prev)}
              >
                {expanded ? (
                  <>
                    <ChevronUp className="mr-1 h-4 w-4" />
                    閉じる
                  </>
                ) : (
                  <>
                    <ChevronDown className="mr-1 h-4 w-4" />
                    続きを見る（残り{remainingCount}件）
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
