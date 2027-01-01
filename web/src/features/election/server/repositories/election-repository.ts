import "server-only";

import {
  type CandidateStatus,
  DEFAULT_ELECTION_SLUG,
  type ElectionCandidateRecord,
  type ElectionContactStatus,
  type ElectionSettingsRecord,
  mergeCandidateSocialLinks,
  normalizeDirectAnswers,
  normalizeElectionResult,
  normalizeIssueAnswers,
  normalizeIssueFields,
  normalizePressSources,
  normalizeSocialLinks,
  normalizeSourceCategory,
  sanitizeHttpUrl,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/election/mayor-election";
import { createAdminClient } from "@mirai-gikai/supabase";
import type { TopicVoice } from "@/features/bills/shared/types";
import { groupTopicVoicesByBillId } from "@/features/bills/shared/utils/group-topic-voices";

function mapSettingsRow(row: {
  id: string;
  slug: string;
  title: string;
  is_published: boolean;
  show_on_top: boolean;
  notice_date: string;
  early_voting_start: string;
  early_voting_end: string;
  voting_date: string;
  policy_note: string;
  issue_fields: unknown;
  updated_at: string;
}): ElectionSettingsRecord {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    isPublished: row.is_published,
    showOnTop: row.show_on_top,
    noticeDate: row.notice_date,
    earlyVotingStart: row.early_voting_start,
    earlyVotingEnd: row.early_voting_end,
    votingDate: row.voting_date,
    policyNote: row.policy_note,
    issueFields: normalizeIssueFields(row.issue_fields),
    updatedAt: row.updated_at,
  };
}

function mapCandidateRow(row: {
  id: string;
  election_id: string | null;
  election_slug: string;
  district: string | null;
  name: string;
  kana: string;
  age: number | null;
  status: string;
  party_support: string;
  profile_summary: string;
  policy_tags: string[];
  avatar_url: string | null;
  social_links: unknown;
  source_category: string;
  gazette_url: string | null;
  gazette_published_at: string | null;
  press_summary: string;
  press_sources: unknown;
  is_ai_summarized: boolean;
  issue_answers: unknown;
  contact_status: string;
  direct_headline: string;
  direct_answers: unknown;
  answered_at: string | null;
  official_url: string | null;
  sns_url: string | null;
  source_note: string;
  election_result: string;
  vote_count: number | null;
  is_published: boolean;
  updated_at: string;
}): ElectionCandidateRecord {
  return {
    id: row.id,
    electionId: row.election_id,
    electionSlug: row.election_slug,
    district: row.district,
    name: row.name,
    kana: row.kana,
    age: row.age,
    status: row.status as CandidateStatus,
    partySupport: row.party_support,
    profileSummary: row.profile_summary,
    policyTags: row.policy_tags ?? [],
    avatarUrl: sanitizeHttpUrl(row.avatar_url),
    socialLinks: mergeCandidateSocialLinks(
      normalizeSocialLinks(row.social_links),
      row.official_url,
      row.sns_url
    ),
    sourceCategory: normalizeSourceCategory(row.source_category),
    gazetteUrl: sanitizeHttpUrl(row.gazette_url),
    gazettePublishedAt: row.gazette_published_at,
    pressSummary: row.press_summary ?? "",
    pressSources: normalizePressSources(row.press_sources),
    isAiSummarized: Boolean(row.is_ai_summarized),
    issueAnswers: normalizeIssueAnswers(row.issue_answers),
    contactStatus: (row.contact_status || "未依頼") as ElectionContactStatus,
    directHeadline: row.direct_headline ?? "",
    directAnswers: normalizeDirectAnswers(row.direct_answers),
    answeredAt: row.answered_at,
    officialUrl: sanitizeHttpUrl(row.official_url),
    snsUrl: sanitizeHttpUrl(row.sns_url),
    sourceNote: row.source_note,
    electionResult: normalizeElectionResult(row.election_result),
    voteCount: row.vote_count ?? null,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}

async function queryElectionSettings(
  slug: string
): Promise<ElectionSettingsRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_settings")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch election settings:", error);
    return null;
  }
  return data ? mapSettingsRow(data) : null;
}

async function queryPublishedCandidates(
  slug: string
): Promise<ElectionCandidateRecord[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_candidates")
    .select("*")
    .eq("election_slug", slug)
    .eq("is_published", true)
    .order("kana", { ascending: true });

  if (error) {
    console.error("Failed to fetch election candidates:", error);
    return [];
  }
  return sortCandidatesByKana((data ?? []).map(mapCandidateRow));
}

export async function getPublicElectionSettings(
  slug: string = DEFAULT_ELECTION_SLUG
) {
  return queryElectionSettings(slug);
}

export async function getPublicTopBannerElections(): Promise<
  ElectionSettingsRecord[]
> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_settings")
    .select("*")
    .eq("is_published", true)
    .eq("show_on_top", true)
    .order("voting_date", { ascending: true });

  if (error) {
    console.error("Failed to fetch top banner elections:", error);
    return [];
  }
  return (data ?? []).map(mapSettingsRow);
}

export async function getPublicElectionCandidates(
  slug: string = DEFAULT_ELECTION_SLUG
) {
  return queryPublishedCandidates(slug);
}

export async function getPublicElectionCandidateById(
  slug: string,
  candidateId: string
): Promise<ElectionCandidateRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_candidates")
    .select("*")
    .eq("election_slug", slug)
    .eq("id", candidateId)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch election candidate:", error);
    return null;
  }
  return data ? mapCandidateRow(data) : null;
}

export async function getPublicElectionTopicVoices(
  electionId: string
): Promise<TopicVoice[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("interview_report")
    .select(
      "id, stance, role, role_title, municipality_connection, summary, topic_voice_featured_at, interview_sessions!inner(interview_configs!inner(election_id))"
    )
    .eq("interview_sessions.interview_configs.election_id", electionId)
    .not("topic_voice_featured_at", "is", null)
    .eq("is_public_by_admin", true)
    .eq("is_public_by_user", true);

  if (error) {
    console.warn("Skipping election topic voices:", error.message);
    return [];
  }

  const grouped = groupTopicVoicesByBillId(
    (data ?? []).flatMap((report) => {
      if (!report.topic_voice_featured_at) return [];
      return [
        {
          id: report.id,
          billId: electionId,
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
