import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import type { MiraiStance } from "../../shared/types";
import { applyMeetingBillFilter } from "../../shared/utils/meeting-bill-filter";
import { getMeetingBillFilter } from "./meeting-bill-filter";

// ============================================================
// Bills
// ============================================================

/**
 * 公開済み議案を難易度コンテンツ付きで取得（記事データも含む）
 */
export async function findPublishedBillsWithContents(
  difficultyLevel: DifficultyLevelEnum
) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bills")
    .select(
      `
      *,
      bill_contents!inner (*),
      bill_articles (*)
    `
    )
    .eq("publish_status", "published")
    .eq("bill_contents.difficulty_level", difficultyLevel)
    .order("published_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch bills: ${error.message}`);
  }

  return data;
}

/**
 * 公開済み議案を1件取得
 */
export async function findPublishedBillById(id: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bills")
    .select("*")
    .eq("id", id)
    .eq("publish_status", "published")
    .single();

  if (error) {
    return null;
  }

  return data;
}

export async function findBillUpdatedAtByIds(
  billIds: string[]
): Promise<Map<string, string>> {
  if (billIds.length === 0) return new Map();

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bills")
    .select("id, updated_at")
    .in("id", billIds);

  if (error) {
    throw new Error(`Failed to fetch bill update dates: ${error.message}`);
  }

  return new Map((data ?? []).map((bill) => [bill.id, bill.updated_at]));
}

/**
 * 複数のbill_idに紐づくstatusを一括取得し、bill_idごとにマップで返す
 */
export async function findBillStatusByIds(
  billIds: string[]
): Promise<Map<string, string | null>> {
  if (billIds.length === 0) return new Map();

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bills")
    .select("id, status")
    .in("id", billIds);

  if (error) {
    console.error(`Failed to fetch bill statuses: ${error.message}`);
    return new Map();
  }

  return new Map((data ?? []).map((bill) => [bill.id, bill.status ?? null]));
}

/**
 * 議案一覧（bill_pickups）補完用: 公開済み議案（トピックス受け皿除く）を取得
 */
export async function findPublishedStandaloneBills() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bills")
    .select(
      `
      id,
      name,
      bill_number,
      status,
      updated_at,
      bill_contents (
        title,
        summary,
        difficulty_level
      )
    `
    )
    .eq("publish_status", "published")
    .neq("source", "topic");

  if (error) {
    console.error(
      `Failed to fetch published standalone bills: ${error.message}`
    );
    return [];
  }

  return data ?? [];
}

/**
 * 管理者用: ステータス問わず議案を1件取得
 */
export async function findBillById(id: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bills")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return null;
  }

  return data;
}

/**
 * 議案のmirai_stanceを取得
 * 地方議会DBにはmirai_stancesテーブルが存在しないため常にnullを返す
 */
export async function findMiraiStanceByBillId(
  _billId: string
): Promise<MiraiStance | null> {
  return null;
}

/**
 * 議案に紐づく会派見解を取得
 */
export async function findFactionStancesByBillId(billId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("faction_stances")
    .select(
      `
      id,
      type,
      comment,
      factions (
        id,
        name,
        display_name,
        sort_order
      )
    `
    )
    .eq("bill_id", billId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error(`Failed to fetch faction stances: ${error.message}`);
    return [];
  }

  return data ?? [];
}

/**
 * 議案のタグを取得
 */
export async function findTagsByBillId(billId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bills_tags")
    .select("tags(id, label)")
    .eq("bill_id", billId);

  if (error) {
    return null;
  }

  return data;
}

// ============================================================
// Bill Contents
// ============================================================

/**
 * 指定された難易度の議案コンテンツを取得
 */
export async function findBillContentByDifficulty(
  billId: string,
  difficultyLevel: DifficultyLevelEnum
) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bill_contents")
    .select("*")
    .eq("bill_id", billId)
    .eq("difficulty_level", difficultyLevel)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch bill content: ${error.message}`);
  }

  return data;
}

/**
 * 複数のbill_idに紐づく標準版の見出しを一括取得し、bill_idごとにマップで返す
 */
export async function findBillContentTitlesByIds(
  billIds: string[]
): Promise<Map<string, string>> {
  if (billIds.length === 0) return new Map();

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bill_contents")
    .select("bill_id, title")
    .eq("difficulty_level", "normal")
    .in("bill_id", billIds);

  if (error) {
    throw new Error(`Failed to fetch bill content titles: ${error.message}`);
  }

  return new Map(
    (data ?? []).flatMap((row) =>
      row.title?.trim() ? [[row.bill_id, row.title.trim()] as const] : []
    )
  );
}

// ============================================================
// Tags (bulk)
// ============================================================

import { groupTagsByBillId } from "../../shared/utils/group-tags";

/**
 * 複数のbill_idに紐づくタグを一括取得し、bill_idごとにグループ化して返す
 */
export async function findTagsByBillIds(
  billIds: string[]
): Promise<Map<string, Array<{ id: string; label: string }>>> {
  if (billIds.length === 0) {
    return new Map();
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bills_tags")
    .select("bill_id, tags(id, label)")
    .in("bill_id", billIds);

  if (error) {
    throw new Error(`Failed to fetch tags: ${error.message}`);
  }

  return groupTagsByBillId(data ?? []);
}

/**
 * 複数のbill_idのうち、公開中のAIインタビュー設定（status = 'public'）が
 * 存在するbill_idのSetを一括取得する
 */
export async function findPublicInterviewBillIds(
  billIds: string[]
): Promise<Set<string>> {
  if (billIds.length === 0) {
    return new Set();
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("interview_configs")
    .select("bill_id")
    .eq("status", "public")
    .in("bill_id", billIds);

  if (error) {
    throw new Error(
      `Failed to fetch public interview configs: ${error.message}`
    );
  }

  return new Set(
    (data ?? [])
      .map((row) => row.bill_id)
      .filter((id): id is string => typeof id === "string" && id.length > 0)
  );
}

// ============================================================
// Council Session Bills
// ============================================================

/**
 * 定例会IDに紐づく公開済み議案を取得
 */
export async function findPublishedBillsByDietSession(
  councilSessionId: string,
  difficultyLevel: DifficultyLevelEnum
) {
  const supabase = createAdminClient();
  const meetingFilter = await getMeetingBillFilter();
  const { data, error } = await applyMeetingBillFilter(
    supabase
      .from("bills")
      .select(
        `
      *,
      bill_contents!inner (*)
    `
      )
      .eq("council_session_id", councilSessionId),
    meetingFilter
  )
    .eq("publish_status", "published")
    .eq("bill_contents.difficulty_level", difficultyLevel)
    .order("status_order", { ascending: true })
    .order("published_at", { ascending: false });

  if (error) {
    throw new Error(
      `Failed to fetch bills by council session: ${error.message}`
    );
  }

  return data;
}

/**
 * 公開済みで本文のある議案を持つ、最新の会期のスラッグを返す（トップの「議案」バナー用）。
 * 議案がなければ null
 */
export async function findLatestSessionSlugWithPublishedBills(): Promise<
  string | null
> {
  const supabase = createAdminClient();
  const meetingFilter = await getMeetingBillFilter();
  const { data: rows, error } = await applyMeetingBillFilter(
    supabase
      .from("bills")
      .select("council_session_id, bill_contents!inner (id)")
      .not("council_session_id", "is", null),
    meetingFilter
  )
    .eq("publish_status", "published")
    .eq("bill_contents.difficulty_level", "normal");

  if (error || !rows?.length) return null;

  const ids = [
    ...new Set(
      rows
        .map(
          (row: { council_session_id: string | null }) => row.council_session_id
        )
        .filter((id): id is string => Boolean(id))
    ),
  ];
  if (ids.length === 0) return null;

  const { data: session, error: sessionError } = await supabase
    .from("council_sessions")
    .select("slug")
    .in("id", ids)
    .order("start_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (sessionError) return null;
  return session?.slug ?? null;
}

/**
 * 前回の定例会の公開済み議案を取得（件数制限あり）
 */
export async function findPreviousSessionBills(
  councilSessionId: string,
  difficultyLevel: DifficultyLevelEnum,
  limit: number
) {
  const supabase = createAdminClient();
  const meetingFilter = await getMeetingBillFilter();
  const { data, error } = await applyMeetingBillFilter(
    supabase
      .from("bills")
      .select(
        `
      *,
      bill_contents!inner (*)
    `
      )
      .eq("council_session_id", councilSessionId),
    meetingFilter
  )
    .eq("publish_status", "published")
    .eq("bill_contents.difficulty_level", difficultyLevel)
    .order("status_order", { ascending: true })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Failed to fetch previous session bills:", error);
    return [];
  }

  return data ?? [];
}

/**
 * 前回の定例会の公開済み議案数を取得
 */
export async function countPublishedBillsByDietSession(
  councilSessionId: string,
  difficultyLevel: DifficultyLevelEnum
): Promise<number> {
  const supabase = createAdminClient();
  const meetingFilter = await getMeetingBillFilter();
  const { count, error } = await applyMeetingBillFilter(
    supabase
      .from("bills")
      .select("*, bill_contents!inner(difficulty_level)", {
        count: "exact",
        head: true,
      })
      .eq("council_session_id", councilSessionId),
    meetingFilter
  )
    .eq("publish_status", "published")
    .eq("bill_contents.difficulty_level", difficultyLevel);

  if (error) {
    console.error("Failed to count previous session bills:", error);
    return 0;
  }

  return count ?? 0;
}

// ============================================================
// Featured
// ============================================================

/**
 * featured_priorityが設定されているタグを取得
 */
export async function findFeaturedTags() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("tags")
    .select("id, label, description, featured_priority")
    .not("featured_priority", "is", null)
    .order("featured_priority", { ascending: true });

  if (error) {
    console.error("Failed to fetch featured tags:", error);
    return [];
  }

  return data ?? [];
}

/**
 * 特定タグに紐づく公開済み議案を取得（bill_contents + タグ付き）
 */
export async function findPublishedBillsByTag(
  tagId: string,
  difficultyLevel: DifficultyLevelEnum,
  councilSessionId: string | null
) {
  const supabase = createAdminClient();
  const meetingFilter = await getMeetingBillFilter();
  let query = applyMeetingBillFilter(
    supabase
      .from("bills_tags")
      .select(
        `
      bill_id,
      bills!inner (
        *,
        bill_contents!inner (*),
        bills_tags!inner (
          tags (
            id,
            label
          )
        )
      )
    `
      )
      .eq("tag_id", tagId),
    meetingFilter,
    "bills."
  )
    .eq("bills.publish_status", "published")
    .eq("bills.bill_contents.difficulty_level", difficultyLevel);

  if (councilSessionId) {
    query = query.eq("bills.council_session_id", councilSessionId);
  }

  const { data, error } = await query;

  if (error) {
    console.error(`Failed to fetch bills for tag:`, error);
    return null;
  }

  return data;
}

/**
 * 注目の議案を取得（is_featured = true、記事データも含む）
 */
export async function findFeaturedBillsWithContents(
  difficultyLevel: DifficultyLevelEnum,
  councilSessionId: string | null
) {
  const supabase = createAdminClient();
  const meetingFilter = await getMeetingBillFilter();
  let query = applyMeetingBillFilter(
    supabase
      .from("bills")
      .select(
        `
      *,
      bill_contents!inner (*),
      bill_articles (*),
      tags:bills_tags(
        tag:tags(
          id,
          label
        )
      )
    `
      )
      .eq("is_featured", true),
    meetingFilter
  )
    .eq("bill_contents.difficulty_level", difficultyLevel)
    .order("published_at", { ascending: false });

  if (councilSessionId) {
    query = query.eq("council_session_id", councilSessionId);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Failed to fetch featured bills:", error);
    return [];
  }

  return data ?? [];
}

// ============================================================
// Coming Soon
// ============================================================

/**
 * Coming Soon議案を取得
 */
export async function findComingSoonBills(councilSessionId: string | null) {
  const supabase = createAdminClient();
  const meetingFilter = await getMeetingBillFilter();
  let query = applyMeetingBillFilter(
    supabase
      .from("bills")
      .select(
        `
      id,
      name,
      bill_contents (
        title,
        difficulty_level
      ),
      council_sessions (
        council_url
      )
    `
      )
      .eq("publish_status", "coming_soon"),
    meetingFilter
  ).order("created_at", { ascending: false });

  if (councilSessionId) {
    query = query.eq("council_session_id", councilSessionId);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Failed to fetch coming soon bills:", error);
    return [];
  }

  return data ?? [];
}

// ============================================================
// Preview Tokens
// ============================================================

/**
 * プレビュートークンを検証
 */
export async function findPreviewToken(billId: string, token: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("preview_tokens")
    .select("expires_at")
    .eq("bill_id", billId)
    .eq("token", token)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

/**
 * 議案に紐づく質疑情報を取得
 */
export async function findDiscussionsByBillId(billId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bill_discussions")
    .select("*")
    .eq("bill_id", billId)
    .order("session_day", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error(`Failed to fetch bill discussions: ${error.message}`);
    return [];
  }

  return data ?? [];
}
