"use server";

import { z } from "zod";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { updateCandidatePublished } from "../repositories/election-repository";
import { revalidateElectionPages } from "../utils/revalidate-election";

const toggleSchema = z.object({
  id: z.string().uuid("不正な候補者IDです"),
  isPublished: z.boolean(),
});

export async function toggleCandidatePublished(input: unknown) {
  await requireAdmin();
  const parsed = toggleSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues.map((issue) => issue.message).join("、"),
    };
  }

  try {
    const data = await updateCandidatePublished(
      parsed.data.id,
      parsed.data.isPublished
    );
    const warning = await revalidateElectionPages(false);
    return { data, warning };
  } catch (error) {
    console.error("Toggle candidate published error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "公開状態を更新できませんでした",
    };
  }
}
