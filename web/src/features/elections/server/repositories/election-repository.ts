import "server-only";
import { sortCandidatesByKana } from "@mirai-gikai/shared/elections/election-utils";
import { createAdminClient, type Database } from "@mirai-gikai/supabase";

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
