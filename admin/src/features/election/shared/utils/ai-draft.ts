import {
  ELECTION_ISSUE_FIELDS,
  type ElectionIssueAnswers,
  normalizeIssueAnswers,
} from "@mirai-gikai/shared/election/mayor-election";

export interface ElectionPressDraftResult {
  pressSummary: string;
  issueAnswers: ElectionIssueAnswers;
  mode: "ai" | "template";
}

export function buildElectionPressSummaryPrompt({
  candidateName,
  rawText,
  sourceTitle,
  sourceUrl,
}: {
  candidateName: string;
  rawText: string;
  sourceTitle?: string;
  sourceUrl?: string;
}): string {
  const issueKeysList = ELECTION_ISSUE_FIELDS.map(
    (f) => `- ${f.key}: ${f.label}`
  ).join("\n");

  return [
    "あなたは地方自治体選挙の中立的な情報整理アシスタントです。",
    "以下の会見・報道テキストから、主観的評価や優劣表現を一切交えず、事実ベースで簡潔なJSONを作成してください。",
    `対象者: ${candidateName || "立候補予定者"}`,
    sourceTitle ? `出典タイトル: ${sourceTitle}` : "",
    sourceUrl ? `出典URL: ${sourceUrl}` : "",
    "出力JSONフォーマット（これ以外のキーは含めないでください）:",
    "{",
    '  "pressSummary": "200字以内の客観的な要約文",',
    '  "issueAnswers": {',
    '    "childcare_education": "言及があれば簡潔に。無ければ空文字",',
    '    "economy_industry": "言及があれば簡潔に。無ければ空文字",',
    '    "transport_machizukuri": "言及があれば簡潔に。無ければ空文字",',
    '    "admin_dx": "言及があれば簡潔に。無ければ空文字"',
    "  }",
    "}",
    "争点キー:",
    issueKeysList,
    "--- 会見・報道テキスト ---",
    rawText.trim(),
  ]
    .filter(Boolean)
    .join("\n");
}

export function parseElectionPressSummaryResponse(
  content: string
): Omit<ElectionPressDraftResult, "mode"> | null {
  const jsonMatch = /\{[\s\S]*\}/.exec(content);
  if (!jsonMatch) return null;
  try {
    const parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
    const pressSummary =
      typeof parsed.pressSummary === "string" ? parsed.pressSummary.trim() : "";
    const issueAnswers = normalizeIssueAnswers(parsed.issueAnswers);
    if (!pressSummary) return null;
    return { pressSummary, issueAnswers };
  } catch {
    return null;
  }
}

export function buildStructuredDraftFallback({
  rawText,
  sourceTitle,
}: {
  rawText: string;
  sourceTitle?: string;
}): ElectionPressDraftResult {
  const normalized = rawText.replace(/\s+/g, " ").trim();
  const excerpt =
    normalized.length > 180 ? `${normalized.slice(0, 180)}...` : normalized;
  const prefix = sourceTitle ? `【${sourceTitle}より下書き】` : "【下書き】";
  return {
    pressSummary: excerpt ? `${prefix}${excerpt}` : "",
    issueAnswers: normalizeIssueAnswers(null),
    mode: "template",
  };
}
