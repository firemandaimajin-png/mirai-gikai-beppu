import { SOURCE_CATEGORY_LABELS } from "@mirai-gikai/shared/elections/election-constants";
import { resolveEffectiveIssueFields } from "@mirai-gikai/shared/elections/election-utils";
import { generateText, Output } from "ai";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { summarizeDraftRequestInput } from "@/features/elections/shared/utils/election-input";
import { AI_MODELS } from "@/lib/ai/models";

const draftOutputSchema = z.object({
  press_summary: z
    .string()
    .describe("候補者の政策・主張の全体要約（中立的な「〜としている」調）"),
  profile_summary: z
    .string()
    .describe("確認できた経歴・プロフィールの簡潔な整理"),
  policy_tags: z
    .array(z.string())
    .max(8)
    .describe("主要政策タグ（短い名詞句、最大8個）"),
  issue_answers: z
    .array(
      z.object({
        key: z.string(),
        summary: z
          .string()
          .describe(
            "該当争点に関する方針。未言及の場合は「現時点で公表情報なし」"
          ),
      })
    )
    .describe("指定された争点キーごとの整理結果"),
  review_notes: z
    .array(z.string())
    .describe("元資料から確認できなかった事項や運用者が要確認すべき注意点"),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = summarizeDraftRequestInput.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues.map((i) => i.message).join(" / ") },
      { status: 400 }
    );
  }

  const { candidateName, sourceCategory, sourceText, issueFields } =
    parsed.data;
  const effectiveIssues = resolveEffectiveIssueFields(issueFields);
  const issueGuide = effectiveIssues
    .map((f) => `- key: "${f.key}", label: "${f.label}"`)
    .join("\n");

  try {
    const { output } = await generateText({
      model: AI_MODELS.gpt5_2,
      system: [
        "あなたは自治体選挙の中立的な情報整理アシスタントです。",
        "提供された選挙公報・公式発信・報道テキストのみを根拠に、評価や主観（例：実績が豊富、期待される等）を排し、「〜と訴えている」「〜と述べている」など事実ベースの常体・敬体混在のない客観的表現で整理してください。",
        "元テキストに記載のない数値・固有名詞・公約を創作してはいけません。確認できない争点は「現時点で公表情報なし」と記載し、要確認事項を review_notes に挙げてください。",
      ].join("\n"),
      prompt: [
        `候補者名: ${candidateName}`,
        `情報源区分: ${SOURCE_CATEGORY_LABELS[sourceCategory]}`,
        "",
        "整理対象の争点一覧:",
        issueGuide,
        "",
        "元テキスト:",
        sourceText,
      ].join("\n"),
      output: Output.object({ schema: draftOutputSchema }),
    });

    const issueAnswersRecord: Record<string, string> = {};
    for (const item of output.issue_answers) {
      if (item.key && item.summary) {
        issueAnswersRecord[item.key] = item.summary;
      }
    }

    return Response.json({
      press_summary: output.press_summary,
      profile_summary: output.profile_summary,
      policy_tags: output.policy_tags,
      issue_answers: issueAnswersRecord,
      review_notes: output.review_notes,
    });
  } catch (error) {
    console.error("Election summarize-draft error:", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "AI下書きの生成に失敗しました",
      },
      { status: 500 }
    );
  }
}
