"use client";

import { getElectionInterviewChatLink } from "@mirai-gikai/shared/elections/election-interview";
import { ArrowRight, FileText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  getInterviewChatLink,
  getInterviewReportCompleteLink,
} from "@/features/interview-config/shared/utils/interview-links";
import { RestartInterviewButton } from "@/features/interview-session/client/components/restart-interview-button";
import type { LatestInterviewSession } from "@/features/interview-session/server/loaders/get-latest-interview-session";
import { InterviewConsentModal } from "./interview-consent-modal";

interface InterviewActionButtonsProps {
  billId?: string;
  electionSlug?: string;
  interviewConfigId: string;
  sessionInfo: LatestInterviewSession | null;
  previewToken?: string;
}

export function InterviewActionButtons({
  billId,
  electionSlug,
  interviewConfigId,
  sessionInfo,
  previewToken,
}: InterviewActionButtonsProps) {
  const [showConsentModal, setShowConsentModal] = useState(false);
  const isActive = sessionInfo?.status === "active";
  const isCompleted = sessionInfo?.status === "completed";
  const chatLink = electionSlug
    ? getElectionInterviewChatLink(electionSlug)
    : getInterviewChatLink(billId ?? "", previewToken);

  // 完了済みでレポートがある場合
  if (isCompleted && sessionInfo?.reportId) {
    return (
      <>
        <Link href={getInterviewReportCompleteLink(sessionInfo.reportId)}>
          <Button className="w-full bg-mirai-gradient text-black border border-black rounded-[100px] h-[48px] px-6 font-bold text-[15px] hover:opacity-90 transition-opacity flex items-center justify-center gap-4">
            <FileText className="size-5" />
            <span>インタビューレポートを確認する</span>
            <ArrowRight className="size-5" />
          </Button>
        </Link>
        <RestartInterviewButton
          sessionId={sessionInfo.id}
          billId={billId}
          electionSlug={electionSlug}
          previewToken={previewToken}
        />
      </>
    );
  }

  // 進行中の場合は直接遷移
  if (isActive) {
    return (
      <>
        <Link href={chatLink}>
          <Button className="w-full bg-mirai-gradient text-black border border-black rounded-[100px] h-[48px] px-6 font-bold text-[15px] hover:opacity-90 transition-opacity flex items-center justify-center gap-4">
            <Image
              src="/icons/messages-square-icon.svg"
              alt=""
              width={24}
              height={24}
              className="object-contain"
            />
            <span>AIインタビューを再開する</span>
            <ArrowRight className="size-5" />
          </Button>
        </Link>
        <RestartInterviewButton
          sessionId={sessionInfo.id}
          billId={billId}
          electionSlug={electionSlug}
          previewToken={previewToken}
        />
      </>
    );
  }

  // 新規の場合はモーダルを表示
  return (
    <>
      <Button
        onClick={() => setShowConsentModal(true)}
        className="w-full bg-mirai-gradient text-black border border-black rounded-[100px] h-[48px] px-6 font-bold text-[15px] hover:opacity-90 transition-opacity flex items-center justify-center gap-4"
      >
        <Image
          src="/icons/messages-square-icon.svg"
          alt=""
          width={24}
          height={24}
          className="object-contain"
        />
        <span>AIインタビューをはじめる</span>
        <ArrowRight className="size-5" />
      </Button>

      <InterviewConsentModal
        open={showConsentModal}
        onOpenChange={setShowConsentModal}
        billId={billId}
        electionSlug={electionSlug}
        interviewConfigId={interviewConfigId}
        previewToken={previewToken}
      />
    </>
  );
}
