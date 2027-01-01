import "server-only";

import {
  getAuthenticatedUser,
  isSessionOwner,
} from "@/features/interview-session/server/utils/verify-session-ownership";
import type { InterviewReport } from "../../shared/types";
import { findReportWithSessionById } from "../repositories/interview-report-repository";

export type ReportElectionInfo = {
  id: string;
  slug: string;
  title: string;
};

export type InterviewReportWithSessionInfo = InterviewReport & {
  bill_id: string | null;
  election: ReportElectionInfo | null;
  session_started_at: string;
  session_completed_at: string | null;
};

/**
 * レポートIDからインタビューレポートと関連情報を取得
 * 認可チェック: セッションの所有者のみがレポートを取得できる
 */
export async function getInterviewReportById(
  reportId: string,
  options?: { onlyOwner?: boolean }
): Promise<InterviewReportWithSessionInfo | null> {
  const authResult = await getAuthenticatedUser();

  if (!authResult.authenticated) {
    console.error("Failed to get user:", authResult.error);
    return null;
  }

  const { userId } = authResult;

  let report: Awaited<ReturnType<typeof findReportWithSessionById>>;
  try {
    report = await findReportWithSessionById(reportId);
  } catch (error) {
    console.error("Failed to fetch interview report:", error);
    return null;
  }

  // セッション情報を取得
  const session = report.interview_sessions as {
    user_id: string;
    started_at: string;
    completed_at: string | null;
    interview_configs: {
      bill_id: string | null;
      election_id: string | null;
      election_settings: ReportElectionInfo | null;
    } | null;
  } | null;

  if (!session) {
    console.error("Session not found for report");
    return null;
  }

  // 認可チェック: 公開設定されているか、またはセッションの所有者であるか
  const isOwner = isSessionOwner(session.user_id, userId);
  const isAllowed = options?.onlyOwner
    ? isOwner
    : report.is_public_by_user || isOwner;

  if (!isAllowed) {
    console.error("Unauthorized access to interview report");
    return null;
  }

  // interview_configsからbill_idを取得
  if (!session.interview_configs) {
    console.error("Interview config not found for session");
    return null;
  }

  // レポートデータを返す
  const { interview_sessions: _, ...reportData } = report;
  return {
    ...reportData,
    bill_id: session.interview_configs.bill_id,
    election: session.interview_configs.election_settings ?? null,
    session_started_at: session.started_at,
    session_completed_at: session.completed_at,
  };
}
