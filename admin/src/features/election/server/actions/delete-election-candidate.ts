"use server";

import { z } from "zod";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { deleteElectionCandidateById } from "../repositories/election-repository";
import { revalidateElectionPages } from "../utils/revalidate-election";

const deleteSchema = z.object({
  id: z.string().uuid("不正な候補者IDです"),
});

export async function deleteElectionCandidate(input: unknown) {
  await requireAdmin();
  const parsed = deleteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues.map((issue) => issue.message).join("、"),
    };
  }

  try {
    await deleteElectionCandidateById(parsed.data.id);
    const warning = await revalidateElectionPages(false);
    return { success: true, warning };
  } catch (error) {
    console.error("Delete election candidate error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "立候補予定者を削除できませんでした",
    };
  }
}
