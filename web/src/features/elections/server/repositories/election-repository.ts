import "server-only";
import { sortCandidatesByKana } from "@mirai-gikai/shared/elections/election-utils";
import { createAdminClient, type Database } from "@mirai-gikai/supabase";
import type { TopicVoice } from "@/features/bills/shared/types";
import { groupTopicVoicesByBillId } from "@/features/bills/shared/utils/group-topic-voices";

export type PublicElectionSetting =
  Database["public"]["Tables"]["election_settings"]["Row"];
export type PublicElectionCandidate =
  Database["public"]["Tables"]["election_candidates"]["Row"];

function isMissingTableError(error: { code?: string | null }): boolean {
  return error.code === "42P01" || error.code === "PGRST205";
}

export async function findTopElection(): Promise<PublicElectionSetting | null> {
  const { data, error } = await createAdminClient()
    .from("election_settings")
    .select("*")
    .eq("is_published", true)
    .eq("show_on_top", true)
    .order("voting_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) return null;
    console.error("Failed to fetch top election:", error);
    return null;
  }
  return data;
}

export async function findElectionBySlug(
  slug: string
): Promise<PublicElectionSetting | null> {
  const { data, error } = await createAdminClient()
    .from("election_settings")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) return null;
    throw new Error(`Failed to fetch election: ${error.message}`);
  }
  return data;
}

export async function findPublishedCandidatesByElectionId(
  electionId: string
): Promise<PublicElectionCandidate[]> {
  const { data, error } = await createAdminClient()
    .from("election_candidates")
    .select("*")
    .eq("election_id", electionId)
    .eq("is_published", true);

  if (error) {
    if (isMissingTableError(error)) return [];
    throw new Error(`Failed to fetch candidates: ${error.message}`);
  }
  return sortCandidatesByKana(data ?? []);
}

export async function findPublishedCandidateById(
  electionId: string,
  candidateId: string
): Promise<PublicElectionCandidate | null> {
  const { data, error } = await createAdminClient()
    .from("election_candidates")
    .select("*")
    .eq("election_id", electionId)
    .eq("id", candidateId)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) return null;
    throw new Error(`Failed to fetch candidate: ${error.message}`);
  }
  return data;
}

/**
 * 選挙特設ページに採用され、本人・管理者とも公開済みのAIインタビュー回答を全件取得する。
 */
export async function fetchFeaturedElectionVoices(
  electionId: string
): Promise<TopicVoice[]> {
  const { data, error } = await createAdminClient()
    .from("interview_report")
    .select(
      "id, stance, role, role_title, municipality_connection, summary, topic_voice_featured_at, interview_sessions!inner(interview_configs!inner(election_id))"
    )
    .not("topic_voice_featured_at", "is", null)
    .eq("is_public_by_admin", true)
    .eq("is_public_by_user", true)
    .eq("interview_sessions.interview_configs.election_id", electionId);

  if (error) {
    console.warn("Skipping election voices:", error.message);
    return [];
  }

  const grouped = groupTopicVoicesByBillId(
    (data ?? []).flatMap((report) => {
      const targetElectionId =
        report.interview_sessions?.interview_configs?.election_id;
      if (!targetElectionId || !report.topic_voice_featured_at) return [];
      return [
        {
          id: report.id,
          billId: targetElectionId,
          stance: report.stance,
          role: report.role,
          roleTitle: report.role_title,
          municipalityConnection: report.municipality_connection,
          summary: report.summary,
          featuredAt: report.topic_voice_featured_at,
        },
      ];
    }),
    Number.POSITIVE_INFINITY
  );

  return grouped.get(electionId) ?? [];
}
