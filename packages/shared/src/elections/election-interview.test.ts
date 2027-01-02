import { describe, expect, it } from "vitest";
import {
  DEFAULT_ELECTION_INTERVIEW_KNOWLEDGE_SOURCE,
  DEFAULT_ELECTION_INTERVIEW_QUESTIONS,
  extractElectionSlugFromPath,
  getElectionInterviewChatLink,
  getElectionInterviewDisclosureLink,
  getElectionInterviewLPLink,
  getElectionSpecialLink,
} from "./election-interview";

describe("election-interview", () => {
  it("選挙インタビュー用リンクを生成する", () => {
    expect(getElectionSpecialLink("2026-mayor")).toBe("/elections/2026-mayor");
    expect(getElectionInterviewLPLink("2026-mayor")).toBe(
      "/elections/2026-mayor/interview"
    );
    expect(getElectionInterviewChatLink("2026-mayor")).toBe(
      "/elections/2026-mayor/interview/chat"
    );
    expect(getElectionInterviewDisclosureLink("2026-mayor")).toBe(
      "/elections/2026-mayor/interview/disclosure"
    );
  });

  it("パスから選挙スラッグを抽出する", () => {
    expect(
      extractElectionSlugFromPath("/elections/2026-mayor/interview/chat")
    ).toBe("2026-mayor");
    expect(extractElectionSlugFromPath("/elections/2026-mayor/interview")).toBe(
      "2026-mayor"
    );
    expect(extractElectionSlugFromPath("/bills/123/interview/chat")).toBeNull();
  });

  it("初期質問は4問で順番が1..4である", () => {
    expect(DEFAULT_ELECTION_INTERVIEW_QUESTIONS).toHaveLength(4);
    expect(
      DEFAULT_ELECTION_INTERVIEW_QUESTIONS.map((q) => q.question_order)
    ).toEqual([1, 2, 3, 4]);
  });

  it("有権者でない場合は投票予定を聞かないルールを含む", () => {
    expect(DEFAULT_ELECTION_INTERVIEW_KNOWLEDGE_SOURCE).toContain(
      "有権者でないことが明らかになった場合は"
    );
    expect(DEFAULT_ELECTION_INTERVIEW_QUESTIONS[1].question).toContain(
      "有権者の場合のみ"
    );
  });
});
