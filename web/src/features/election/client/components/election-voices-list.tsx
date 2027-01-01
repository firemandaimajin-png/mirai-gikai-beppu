"use client";

import { ChevronDown, ChevronUp, MessageSquareQuote } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { TopicVoice } from "@/features/bills/shared/types";
import {
  stanceLabels,
  stanceTextColors,
} from "@/features/interview-report/shared/constants";
import { cn } from "@/lib/utils";

const INITIAL_VISIBLE_COUNT = 3;

export function ElectionVoicesList({ voices }: { voices: TopicVoice[] }) {
  const [expanded, setExpanded] = useState(false);

  if (voices.length === 0) return null;

  const visibleVoices = expanded
    ? voices
    : voices.slice(0, INITIAL_VISIBLE_COUNT);
  const remainingCount = Math.max(0, voices.length - INITIAL_VISIBLE_COUNT);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-mirai-text">
          <MessageSquareQuote
            className="size-4 text-oita-pink"
            aria-hidden="true"
          />
          <span>みんなの生の声</span>
          <span className="text-xs font-normal text-mirai-text-muted">
            （{voices.length}件）
          </span>
        </h3>
      </div>

      <ul className="space-y-3">
        {visibleVoices.map((voice) => (
          <li
            key={voice.reportId}
            className="space-y-2 rounded-lg border border-mirai-border bg-oita-pink-light/40 p-3"
          >
            {(voice.municipalityConnectionLabel ||
              voice.roleLabel ||
              voice.stance) && (
              <p className="flex flex-wrap items-center gap-x-2 text-xs text-mirai-text-secondary">
                {voice.municipalityConnectionLabel && (
                  <span>{voice.municipalityConnectionLabel}</span>
                )}
                {voice.roleLabel && <span>{voice.roleLabel}</span>}
                {voice.stance && stanceLabels[voice.stance] && (
                  <span
                    className={cn(
                      "font-semibold",
                      stanceTextColors[voice.stance]
                    )}
                  >
                    {stanceLabels[voice.stance]}
                  </span>
                )}
              </p>
            )}
            <p className="line-clamp-4 text-sm leading-relaxed text-mirai-text">
              {voice.summary}
            </p>
            <Link
              href={`/report/${voice.reportId}`}
              className="inline-block text-xs font-semibold text-oita-pink hover:underline"
            >
              インタビューレポートを読む →
            </Link>
          </li>
        ))}
      </ul>

      {remainingCount > 0 && (
        <div className="pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-full sm:w-auto"
          >
            {expanded ? (
              <>
                <ChevronUp className="mr-1.5 size-4" aria-hidden="true" />
                閉じる
              </>
            ) : (
              <>
                <ChevronDown className="mr-1.5 size-4" aria-hidden="true" />
                続きを見る（残り{remainingCount}件）
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
