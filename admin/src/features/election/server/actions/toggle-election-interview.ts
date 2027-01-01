"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import {
  invalidateWebCache,
  WEB_CACHE_TAGS,
} from "@/lib/utils/cache-invalidation";
import { upsertElectionInterviewStatus } from "../repositories/election-repository";

const toggleSchema = z.object({
  electionId: z.string().uuid(),
  electionTitle: z.string().trim().min(1),
  isPublic: z.boolean(),
});

export async function toggleElectionInterviewStatus(input: unknown) {
  await requireAdmin();
  const parsed = toggleSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "不正なパラメータです" };
  }

  try {
    const data = await upsertElectionInterviewStatus(parsed.data);
    revalidatePath("/election");
    const invalidated = await invalidateWebCache([
      WEB_CACHE_TAGS.INTERVIEW_CONFIGS,
      WEB_CACHE_TAGS.ELECTION,
    ]);
    return {
      data,
      warning: invalidated
        ? undefined
        : "保存は完了しましたが、公開サイトのキャッシュ更新に失敗しました。",
    };
  } catch (error) {
    console.error("Toggle election interview error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "AIインタビュー設定の更新に失敗しました",
    };
  }
}
