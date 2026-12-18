"use server";

import { createAdminClient } from "@mirai-gikai/supabase";
import { revalidatePath } from "next/cache";
import { invalidateWebCache } from "@/lib/utils/cache-invalidation";
import {
  type BillVoteMember,
  type BillVoteResult,
  VOTE_RESULT_OPTIONS,
} from "../../shared/types";

export type UpsertBillVoteInput = {
  billNumber: string;
  targetTitle: string;
  meeting: string;
  decisionDate: string;
  sourceUrl: string;
  sourcePage: number;
  scopeNote?: string | null;
  votes: BillVoteMember[];
};

const VALID_RESULTS: ReadonlySet<string> = new Set<BillVoteResult>(
  VOTE_RESULT_OPTIONS
);

export async function upsertBillVote(
  billId: string,
  input: UpsertBillVoteInput
) {
  try {
    if (
      !input.billNumber.trim() ||
      !input.targetTitle.trim() ||
      !input.meeting.trim() ||
      !input.decisionDate.trim()
    ) {
      return {
        success: false,
        error: "議案番号・公式件名・会議名・議決日は必須です",
      };
    }

    if (!Number.isInteger(input.sourcePage) || input.sourcePage < 1) {
      return {
        success: false,
        error: "参照ページ番号は1以上の整数を指定してください",
      };
    }

    if (input.votes.length === 0) {
      return {
        success: false,
        error: "議員ごとの賛否データが1件以上必要です",
      };
    }

    for (const vote of input.votes) {
      if (!vote.name.trim() || !VALID_RESULTS.has(vote.result)) {
        return {
          success: false,
          error: `不正な賛否データが含まれています: ${vote.name}`,
        };
      }
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from("bill_votes").upsert(
      {
        bill_id: billId,
        bill_number: input.billNumber.trim(),
        target_title: input.targetTitle.trim(),
        meeting: input.meeting.trim(),
        decision_date: input.decisionDate.trim(),
        source_url: input.sourceUrl.trim(),
        source_page: input.sourcePage,
        scope_note: input.scopeNote?.trim() || null,
        votes: input.votes,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "bill_id" }
    );

    if (error) {
      console.error("Error upserting bill_votes:", error);
      throw new Error("議会の賛否データの保存に失敗しました");
    }

    revalidatePath("/bills", "layout");
    await invalidateWebCache();
    return { success: true };
  } catch (error) {
    console.error("Error in upsertBillVote:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "予期しないエラーが発生しました",
    };
  }
}
