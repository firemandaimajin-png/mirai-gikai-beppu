import "server-only";
import {
  DEFAULT_ELECTION_INTERVIEW_KNOWLEDGE_SOURCE,
  DEFAULT_ELECTION_INTERVIEW_QUESTIONS,
  DEFAULT_ELECTION_INTERVIEW_THEMES,
} from "@mirai-gikai/shared/elections/election-interview";
import { sortCandidatesByKana } from "@mirai-gikai/shared/elections/election-utils";
import { createAdminClient, type Database } from "@mirai-gikai/supabase";
import type { z } from "zod";
import type {
  electionCandidateInput,
  electionSettingsInput,
} from "../../shared/utils/election-input";

export type ElectionSettingRow =
  Database["public"]["Tables"]["election_settings"]["Row"];
export type ElectionCandidateRow =
  Database["public"]["Tables"]["election_candidates"]["Row"];
export type ElectionInterviewConfigRow =
  Database["public"]["Tables"]["interview_configs"]["Row"];

export type ElectionInterviewReportItem = {
  id: string;
  interview_session_id: string;
  summary: string | null;
  stance: string | null;
  role: string | null;
  role_title: string | null;
  is_public_by_admin: boolean;
  is_public_by_user: boolean;
  topic_voice_featured_at: string | null;
  created_at: string;
  nickname: string | null;
  started_at: string;
  completed_at: string | null;
  messages: Array<{
    id: string;
    role: string;
    content: string;
    created_at: string;
  }>;
};

export async function listElectionSettings(): Promise<ElectionSettingRow[]> {
  const { data, error } = await createAdminClient()
    .from("election_settings")
    .select("*")
    .order("voting_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) {
    throw new Error(`選挙設定一覧を取得できませんでした: ${error.message}`);
  }
  return data ?? [];
}

export async function createElectionSetting(
  input: z.infer<typeof electionSettingsInput>
): Promise<ElectionSettingRow> {
  const { data, error } = await createAdminClient()
    .from("election_settings")
    .insert(input)
    .select("*")
    .single();
  if (error) {
    throw new Error(`選挙設定を作成できませんでした: ${error.message}`);
  }
  return data;
}

export async function updateElectionSetting(
  id: string,
  input: z.infer<typeof electionSettingsInput>
): Promise<ElectionSettingRow> {
  const { data, error } = await createAdminClient()
    .from("election_settings")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();
  if (error) {
    throw new Error(`選挙設定を更新できませんでした: ${error.message}`);
  }
  return data;
}

export async function listElectionCandidates(
  electionId: string
): Promise<ElectionCandidateRow[]> {
  const { data, error } = await createAdminClient()
    .from("election_candidates")
    .select("*")
    .eq("election_id", electionId);
  if (error) {
    throw new Error(`候補者一覧を取得できませんでした: ${error.message}`);
  }
  return sortCandidatesByKana(data ?? []);
}

export async function createElectionCandidate(
  input: z.infer<typeof electionCandidateInput>
): Promise<ElectionCandidateRow> {
  const { data, error } = await createAdminClient()
    .from("election_candidates")
    .insert(input)
    .select("*")
    .single();
  if (error) {
    throw new Error(`候補者を登録できませんでした: ${error.message}`);
  }
  return data;
}

export async function updateElectionCandidate(
  id: string,
  input: z.infer<typeof electionCandidateInput>
): Promise<ElectionCandidateRow> {
  const { data, error } = await createAdminClient()
    .from("election_candidates")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();
  if (error) {
    throw new Error(`候補者を更新できませんでした: ${error.message}`);
  }
  return data;
}

export async function deleteElectionCandidate(id: string): Promise<void> {
  const { error } = await createAdminClient()
    .from("election_candidates")
    .delete()
    .eq("id", id);
  if (error) {
    throw new Error(`候補者を削除できませんでした: ${error.message}`);
  }
}

export async function toggleElectionCandidatePublished(
  id: string,
  isPublished: boolean
): Promise<ElectionCandidateRow> {
  const { data, error } = await createAdminClient()
    .from("election_candidates")
    .update({ is_published: isPublished })
    .eq("id", id)
    .select("*")
    .single();
  if (error) {
    throw new Error(`公開状態を更新できませんでした: ${error.message}`);
  }
  return data;
}

export async function getElectionSettingBySlug(
  slug: string
): Promise<ElectionSettingRow | null> {
  const { data, error } = await createAdminClient()
    .from("election_settings")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    throw new Error(`選挙設定を取得できませんでした: ${error.message}`);
  }
  return data;
}

export async function getElectionInterviewConfig(
  electionId: string
): Promise<ElectionInterviewConfigRow | null> {
  const { data, error } = await createAdminClient()
    .from("interview_configs")
    .select("*")
    .eq("election_id", electionId)
    .maybeSingle();
  if (error) {
    throw new Error(
      `選挙AIインタビュー設定を取得できませんでした: ${error.message}`
    );
  }
  return data;
}

export async function upsertElectionInterviewStatus(
  electionId: string,
  electionTitle: string,
  nextStatus: "public" | "closed"
): Promise<ElectionInterviewConfigRow> {
  const db = createAdminClient();
  const existing = await getElectionInterviewConfig(electionId);

  if (existing) {
    const { data, error } = await db
      .from("interview_configs")
      .update({ status: nextStatus })
      .eq("id", existing.id)
      .select("*")
      .single();
    if (error) {
      throw new Error(
        `インタビュー公開設定を更新できませんでした: ${error.message}`
      );
    }
    return data;
  }

  const { data: created, error: createError } = await db
    .from("interview_configs")
    .insert({
      bill_id: null,
      election_id: electionId,
      name: `${electionTitle} 匿名AIインタビュー`,
      mode: "bulk",
      status: nextStatus,
      estimated_duration: 5,
      knowledge_source: DEFAULT_ELECTION_INTERVIEW_KNOWLEDGE_SOURCE,
      themes: [...DEFAULT_ELECTION_INTERVIEW_THEMES],
    })
    .select("*")
    .single();

  if (createError) {
    throw new Error(
      `インタビュー設定を作成できませんでした: ${createError.message}`
    );
  }

  const { error: qError } = await db.from("interview_questions").insert(
    DEFAULT_ELECTION_INTERVIEW_QUESTIONS.map((q) => ({
      interview_config_id: created.id,
      question_order: q.question_order,
      question: q.question,
      follow_up_guide: q.follow_up_guide,
      quick_replies: [...q.quick_replies],
    }))
  );

  if (qError) {
    throw new Error(`初期設問を作成できませんでした: ${qError.message}`);
  }

  return created;
}

export async function listElectionInterviewReports(
  electionId: string
): Promise<ElectionInterviewReportItem[]> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("interview_report")
    .select(
      "id, interview_session_id, summary, stance, role, role_title, is_public_by_admin, is_public_by_user, topic_voice_featured_at, created_at, interview_sessions!inner(id, nickname, started_at, completed_at, interview_configs!inner(id, election_id))"
    )
    .eq("interview_sessions.interview_configs.election_id", electionId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(
      `選挙インタビュー回答を取得できませんでした: ${error.message}`
    );
  }

  const rows = data ?? [];
  if (rows.length === 0) return [];

  const sessionIds = rows.map((r) => r.interview_session_id);
  const { data: msgData, error: msgError } = await db
    .from("interview_messages")
    .select("id, interview_session_id, role, content, created_at")
    .in("interview_session_id", sessionIds)
    .order("created_at", { ascending: true });

  if (msgError) {
    throw new Error(
      `インタビュー会話履歴を取得できませんでした: ${msgError.message}`
    );
  }

  const messagesBySession = new Map<
    string,
    ElectionInterviewReportItem["messages"]
  >();
  for (const msg of msgData ?? []) {
    const list = messagesBySession.get(msg.interview_session_id) ?? [];
    list.push({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      created_at: msg.created_at,
    });
    messagesBySession.set(msg.interview_session_id, list);
  }

  return rows.map((row) => {
    const session = row.interview_sessions;
    return {
      id: row.id,
      interview_session_id: row.interview_session_id,
      summary: row.summary,
      stance: row.stance,
      role: row.role,
      role_title: row.role_title,
      is_public_by_admin: row.is_public_by_admin,
      is_public_by_user: row.is_public_by_user,
      topic_voice_featured_at: row.topic_voice_featured_at,
      created_at: row.created_at,
      nickname: session?.nickname ?? null,
      started_at: session?.started_at ?? row.created_at,
      completed_at: session?.completed_at ?? null,
      messages: messagesBySession.get(row.interview_session_id) ?? [],
    };
  });
}

export async function updateElectionReportAdminVisibility(
  reportId: string,
  isPublicByAdmin: boolean
): Promise<void> {
  const { error } = await createAdminClient()
    .from("interview_report")
    .update({ is_public_by_admin: isPublicByAdmin })
    .eq("id", reportId);
  if (error) {
    throw new Error(`管理者公開設定を更新できませんでした: ${error.message}`);
  }
}

export async function updateElectionVoiceFeatured(
  reportId: string,
  featured: boolean
): Promise<void> {
  const { error } = await createAdminClient()
    .from("interview_report")
    .update({
      topic_voice_featured_at: featured ? new Date().toISOString() : null,
    })
    .eq("id", reportId);
  if (error) {
    throw new Error(`生の声掲載設定を更新できませんでした: ${error.message}`);
  }
}
