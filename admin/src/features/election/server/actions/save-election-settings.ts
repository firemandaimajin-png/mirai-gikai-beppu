"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { electionSettingsPayloadSchema } from "../../shared/utils/election-validation";
import { upsertElectionSettings } from "../repositories/election-repository";
import { revalidateElectionPages } from "../utils/revalidate-election";

export async function saveElectionSettings(input: unknown) {
  await requireAdmin();
  const parsed = electionSettingsPayloadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues.map((issue) => issue.message).join("、"),
    };
  }

  try {
    const data = await upsertElectionSettings(parsed.data);
    const warning = await revalidateElectionPages(true);
    return { data, warning };
  } catch (error) {
    console.error("Save election settings error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "選挙設定を保存できませんでした",
    };
  }
}
