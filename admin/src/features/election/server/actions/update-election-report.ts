"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import {
  invalidateWebCache,
  WEB_CACHE_TAGS,
} from "@/lib/utils/cache-invalidation";
import { updateElectionInterviewReportStatus } from "../repositories/election-repository";

const schema = z.object({
  reportId: z.string().uuid(),
  slug: z.string().min(1),
  isPublicByAdmin: z.boolean(),
  isFeaturedVoice: z.boolean(),
});

export async function updateElectionReportAction(input: unknown) {
  await requireAdmin();
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { error: "不正なパラメータです" };
  }

  try {
    await updateElectionInterviewReportStatus({
      reportId: parsed.data.reportId,
      isPublicByAdmin: parsed.data.isPublicByAdmin,
      isFeaturedVoice: parsed.data.isFeaturedVoice,
    });
    revalidatePath(`/election/${parsed.data.slug}/reports`);
    const invalidated = await invalidateWebCache([WEB_CACHE_TAGS.ELECTION]);
    return {
      ok: true,
      warning: invalidated
        ? undefined
        : "更新は完了しましたが、公開サイトのキャッシュ更新に失敗しました。",
    };
  } catch (error) {
    console.error("Update election report error:", error);
    return {
      error:
        error instanceof Error ? error.message : "レポートの更新に失敗しました",
    };
  }
}
