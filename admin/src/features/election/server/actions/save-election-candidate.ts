"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { electionCandidatePayloadSchema } from "../../shared/utils/election-validation";
import { upsertElectionCandidate } from "../repositories/election-repository";
import { revalidateElectionPages } from "../utils/revalidate-election";

export async function saveElectionCandidate(input: unknown) {
  await requireAdmin();
  const parsed = electionCandidatePayloadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues.map((issue) => issue.message).join("、"),
    };
  }

  try {
    const data = await upsertElectionCandidate(parsed.data);
    const warning = await revalidateElectionPages(false);
    return { data, warning };
  } catch (error) {
    console.error("Save election candidate error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "立候補予定者情報を保存できませんでした",
    };
  }
}
