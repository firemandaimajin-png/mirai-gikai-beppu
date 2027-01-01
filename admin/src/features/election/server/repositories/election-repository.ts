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
  sortCandidatesByKana,
} from "@mirai-gikai/shared/election/mayor-election";
import { createAdminClient } from "@mirai-gikai/supabase";
import type {
  ElectionCandidatePayload,
  ElectionSettingsPayload,
} from "../../shared/utils/election-validation";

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
    avatarUrl: row.avatar_url,
    socialLinks: mergeCandidateSocialLinks(
      normalizeSocialLinks(row.social_links),
      row.official_url,
      row.sns_url
    ),
    sourceCategory: normalizeSourceCategory(row.source_category),
    gazetteUrl: row.gazette_url,
    gazettePublishedAt: row.gazette_published_at,
    pressSummary: row.press_summary ?? "",
    pressSources: normalizePressSources(row.press_sources),
    isAiSummarized: Boolean(row.is_ai_summarized),
    issueAnswers: normalizeIssueAnswers(row.issue_answers),
    contactStatus: (row.contact_status || "未依頼") as ElectionContactStatus,
    directHeadline: row.direct_headline ?? "",
    directAnswers: normalizeDirectAnswers(row.direct_answers),
    answeredAt: row.answered_at,
    officialUrl: row.official_url,
    snsUrl: row.sns_url,
    sourceNote: row.source_note,
    electionResult: normalizeElectionResult(row.election_result),
    voteCount: row.vote_count ?? null,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}

export async function fetchAllElectionSettingsAdmin(): Promise<
  ElectionSettingsRecord[]
> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_settings")
    .select("*")
    .order("voting_date", { ascending: false });

  if (error) {
    throw new Error(`選挙一覧の取得に失敗しました: ${error.message}`);
  }
  return (data ?? []).map(mapSettingsRow);
}

export async function fetchElectionSettingsAdmin(
  slug: string = DEFAULT_ELECTION_SLUG
): Promise<ElectionSettingsRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_settings")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`選挙設定の取得に失敗しました: ${error.message}`);
  }
  return data ? mapSettingsRow(data) : null;
}

export async function fetchElectionCandidatesAdmin(
  slug: string = DEFAULT_ELECTION_SLUG
): Promise<ElectionCandidateRecord[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_candidates")
    .select("*")
    .eq("election_slug", slug)
    .order("kana", { ascending: true });

  if (error) {
    throw new Error(`立候補予定者の取得に失敗しました: ${error.message}`);
  }
  return sortCandidatesByKana((data ?? []).map(mapCandidateRow));
}

export async function upsertElectionSettings(
  payload: ElectionSettingsPayload
): Promise<ElectionSettingsRecord> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("election_settings")
    .upsert(
      {
        slug: payload.slug,
        title: payload.title,
        is_published: payload.isPublished,
        show_on_top: payload.showOnTop,
        notice_date: payload.noticeDate,
        early_voting_start: payload.earlyVotingStart,
        early_voting_end: payload.earlyVotingEnd,
        voting_date: payload.votingDate,
        policy_note: payload.policyNote,
        issue_fields: payload.issueFields.map(({ key, label }) => ({
          key,
          label,
        })),
        updated_at: now,
      },
      { onConflict: "slug" }
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`選挙設定の保存に失敗しました: ${error?.message ?? ""}`);
  }
  return mapSettingsRow(data);
}

export async function upsertElectionCandidate(
  payload: ElectionCandidatePayload
): Promise<ElectionCandidateRecord> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();

  let resolvedElectionId = payload.electionId ?? null;
  if (!resolvedElectionId) {
    const { data: settingsRow } = await supabase
      .from("election_settings")
      .select("id")
      .eq("slug", payload.electionSlug)
      .maybeSingle();
    resolvedElectionId = settingsRow?.id ?? null;
  }

  const firstOfficial =
    payload.socialLinks.find((link) => link.type === "公式サイト")?.url ??
    payload.officialUrl ??
    null;
  const firstSns =
    payload.socialLinks.find((link) => link.type !== "公式サイト")?.url ??
    payload.snsUrl ??
    null;

  const record = {
    election_id: resolvedElectionId,
    election_slug: payload.electionSlug,
    district: payload.district,
    name: payload.name,
    kana: payload.kana,
    age: payload.age,
    status: payload.status,
    party_support: payload.partySupport,
    profile_summary: payload.profileSummary,
    policy_tags: payload.policyTags,
    avatar_url: payload.avatarUrl,
    social_links: payload.socialLinks,
    source_category: payload.sourceCategory,
    gazette_url: payload.gazetteUrl,
    gazette_published_at: payload.gazettePublishedAt,
    press_summary: payload.pressSummary,
    press_sources: payload.pressSources,
    is_ai_summarized: payload.isAiSummarized,
    issue_answers: payload.issueAnswers,
    contact_status: payload.contactStatus,
    direct_headline: payload.directHeadline,
    direct_answers: payload.directAnswers,
    answered_at: payload.answeredAt,
    official_url: firstOfficial,
    sns_url: firstSns,
    source_note: payload.sourceNote,
    election_result: payload.electionResult,
    vote_count: payload.voteCount,
    is_published: payload.isPublished,
    updated_at: now,
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from("election_candidates")
      .update(record)
      .eq("id", payload.id)
      .select("*")
      .single();
    if (error || !data) {
      throw new Error(
        `立候補予定者の更新に失敗しました: ${error?.message ?? ""}`
      );
    }
    return mapCandidateRow(data);
  }

  const { data, error } = await supabase
    .from("election_candidates")
    .insert(record)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `立候補予定者の追加に失敗しました: ${error?.message ?? ""}`
    );
  }
  return mapCandidateRow(data);
}

export async function updateCandidatePublished(
  id: string,
  isPublished: boolean
): Promise<ElectionCandidateRecord> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_candidates")
    .update({
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`公開状態の更新に失敗しました: ${error?.message ?? ""}`);
  }
  return mapCandidateRow(data);
}

export async function deleteElectionCandidateById(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("election_candidates")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`立候補予定者の削除に失敗しました: ${error.message}`);
  }
}

export interface ElectionInterviewConfigSummary {
  id: string;
  name: string;
  isPublic: boolean;
}

export async function fetchElectionInterviewConfigAdmin(
  electionId: string
): Promise<ElectionInterviewConfigSummary | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("interview_configs")
    .select("id, name, status")
    .eq("election_id", electionId)
    .maybeSingle();

  if (error) {
    throw new Error(`AIインタビュー設定の取得に失敗しました: ${error.message}`);
  }
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    isPublic: data.status === "public",
  };
}

export async function upsertElectionInterviewStatus({
  electionId,
  electionTitle,
  isPublic,
}: {
  electionId: string;
  electionTitle: string;
  isPublic: boolean;
}): Promise<ElectionInterviewConfigSummary> {
  const supabase = createAdminClient();
  const nextStatus = isPublic ? "public" : "closed";
  const existing = await fetchElectionInterviewConfigAdmin(electionId);

  if (existing) {
    const { data, error } = await supabase
      .from("interview_configs")
      .update({
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id)
      .select("id, name, status")
      .single();

    if (error || !data) {
      throw new Error(
        `AIインタビュー公開状態の更新に失敗しました: ${error?.message ?? ""}`
      );
    }
    return {
      id: data.id,
      name: data.name,
      isPublic: data.status === "public",
    };
  }

  const { data: created, error: createError } = await supabase
    .from("interview_configs")
    .insert({
      election_id: electionId,
      bill_id: null,
      name: `${electionTitle} 市民の声インタビュー`,
      status: nextStatus,
      mode: "bulk",
      estimated_duration: 5,
      themes: [
        "有権者の立場・投票意向",
        "投票に行く・行かない理由",
        "これからの大分市に期待すること",
      ],
      knowledge_source:
        "【選挙AIインタビュー中立性ルール】特定の候補者や政党を推奨・批判・評価しない。有権者でない方の意見や、投票に行かない予定の方の理由も否定せずフラットに聴き取る。",
    })
    .select("id, name, status")
    .single();

  if (createError || !created) {
    throw new Error(
      `AIインタビュー設定の作成に失敗しました: ${createError?.message ?? ""}`
    );
  }

  await supabase.from("interview_questions").insert([
    {
      interview_config_id: created.id,
      question_order: 1,
      question:
        "まずお聞きします。今回の選挙の有権者（大分市にお住まいの18歳以上）ですか？",
      follow_up_guide:
        "有権者であってもなくても歓迎する一言を添えて、次の質問へ自然につなげる。",
      quick_replies: [
        "はい（大分市の有権者）",
        "市外在住（通勤・通学など）",
        "18歳未満",
        "答えたくない",
      ],
    },
    {
      interview_config_id: created.id,
      question_order: 2,
      question:
        "今回の選挙に投票へ行く予定はありますか？（期日前投票・当日・迷っている・行かない予定など。有権者でない方は「対象外」を選んでください）",
      follow_up_guide:
        "行く予定の方には期日前／当日を選んだ理由を、行かない予定・迷っている方には「なぜ行きにくい・行かないと感じるか」を否定せずフラットに1回だけ深掘りする。有権者でない方は深掘りせず次の質問へ進む。",
      quick_replies: [
        "期日前投票に行く予定",
        "投票日当日に行く予定",
        "まだ迷っている",
        "行かない予定",
        "有権者ではない（対象外）",
      ],
    },
    {
      interview_config_id: created.id,
      question_order: 3,
      question:
        "有権者かどうかに関わらずお聞きします。これからの大分市がどんな街になってほしいですか？特に力を入れてほしい分野や日々の暮らしで感じていることを教えてください。",
      follow_up_guide:
        "回答されたテーマについて、具体的にどんな暮らしや街の変化を望んでいるかを1回だけ丁寧に深掘りする。",
      quick_replies: [
        "子育て・教育",
        "経済・雇用・物価対策",
        "交通・まちづくり",
        "医療・福祉",
        "行財政・DX",
      ],
    },
    {
      interview_config_id: created.id,
      question_order: 4,
      question:
        "最後に、候補者や政策を見るときに重視したいポイントや、これからの大分市・議会に届けたい声があれば自由に教えてください。",
      follow_up_guide:
        "回答を受け止めて感謝を伝え、特定の候補者・政党の評価はせず中立にまとめて終了・要約ステージへ進む。",
      quick_replies: [
        "政策・公約の中身",
        "実績・経歴",
        "人柄・発信姿勢",
        "特にない・これから考える",
      ],
    },
  ]);

  return {
    id: created.id,
    name: created.name,
    isPublic: created.status === "public",
  };
}

export interface ElectionInterviewReportAdminItem {
  sessionId: string;
  nickname: string | null;
  startedAt: string;
  completedAt: string | null;
  reportId: string | null;
  summary: string | null;
  stance: string | null;
  isPublicByUser: boolean;
  isPublicByAdmin: boolean;
  isFeaturedVoice: boolean;
  messages: Array<{ id: string; role: string; content: string }>;
}

export async function fetchElectionInterviewReportsAdmin(
  electionId: string
): Promise<ElectionInterviewReportAdminItem[]> {
  const supabase = createAdminClient();
  const { data: sessions, error } = await supabase
    .from("interview_sessions")
    .select(
      "id, nickname, started_at, completed_at, interview_configs!inner(election_id), interview_report(id, summary, stance, is_public_by_user, is_public_by_admin, topic_voice_featured_at), interview_messages(id, role, content, created_at)"
    )
    .eq("interview_configs.election_id", electionId)
    .is("archived_at", null)
    .order("started_at", { ascending: false });

  if (error) {
    throw new Error(`選挙レポートの取得に失敗しました: ${error.message}`);
  }

  return (sessions ?? []).map((s) => {
    const report = Array.isArray(s.interview_report)
      ? s.interview_report[0]
      : s.interview_report;
    const msgs = Array.isArray(s.interview_messages)
      ? [...s.interview_messages].sort((a, b) =>
          a.created_at.localeCompare(b.created_at)
        )
      : [];

    return {
      sessionId: s.id,
      nickname: s.nickname,
      startedAt: s.started_at,
      completedAt: s.completed_at,
      reportId: report?.id ?? null,
      summary: report?.summary ?? null,
      stance: report?.stance ?? null,
      isPublicByUser: Boolean(report?.is_public_by_user),
      isPublicByAdmin: Boolean(report?.is_public_by_admin),
      isFeaturedVoice: Boolean(report?.topic_voice_featured_at),
      messages: msgs.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
      })),
    };
  });
}

export async function updateElectionInterviewReportStatus({
  reportId,
  isPublicByAdmin,
  isFeaturedVoice,
}: {
  reportId: string;
  isPublicByAdmin: boolean;
  isFeaturedVoice: boolean;
}): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("interview_report")
    .update({
      is_public_by_admin: isPublicByAdmin,
      topic_voice_featured_at: isFeaturedVoice
        ? new Date().toISOString()
        : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", reportId);

  if (error) {
    throw new Error(`レポート公開状態の更新に失敗しました: ${error.message}`);
  }
}
