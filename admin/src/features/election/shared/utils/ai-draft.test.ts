import { describe, expect, it } from "vitest";
import {
  buildElectionPressSummaryPrompt,
  buildStructuredDraftFallback,
  parseElectionPressSummaryResponse,
} from "./ai-draft";

describe("buildElectionPressSummaryPrompt", () => {
  it("候補者名・出典・争点キーを含んだプロンプトを生成する", () => {
    const prompt = buildElectionPressSummaryPrompt({
      candidateName: "足立 信也",
      rawText: "子育て支援を充実させたい。",
      sourceTitle: "会見要旨",
      sourceUrl: "https://example.com/press",
    });
    expect(prompt).toContain("足立 信也");
    expect(prompt).toContain("childcare_education");
    expect(prompt).toContain("子育て支援を充実させたい。");
  });
});

describe("parseElectionPressSummaryResponse", () => {
  it("JSONブロックから要約と4分野の争点回答を抽出する", () => {
    const raw =
      '```json\n{"pressSummary":"要約テスト","issueAnswers":{"childcare_education":"保育無償化"}}\n```';
    const parsed = parseElectionPressSummaryResponse(raw);
    expect(parsed).toEqual({
      pressSummary: "要約テスト",
      issueAnswers: {
        childcare_education: "保育無償化",
        economy_industry: "",
        transport_machizukuri: "",
        admin_dx: "",
      },
    });
  });

  it("不正なJSONは null を返す", () => {
    expect(parseElectionPressSummaryResponse("not json")).toBeNull();
  });
});

describe("buildStructuredDraftFallback", () => {
  it("OpenAI未設定時でも入力テキストからテンプレート下書きを返す", () => {
    const draft = buildStructuredDraftFallback({
      rawText: "地域経済の活性化に取り組む。",
      sourceTitle: "報道メモ",
    });
    expect(draft.mode).toBe("template");
    expect(draft.pressSummary).toContain("【報道メモより下書き】");
  });
});
