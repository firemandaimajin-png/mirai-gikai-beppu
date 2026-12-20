import "server-only";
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
