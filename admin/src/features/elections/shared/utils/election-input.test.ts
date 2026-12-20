import { describe, expect, it } from "vitest";
import {
  electionCandidateInput,
  electionSettingsInput,
  summarizeDraftRequestInput,
} from "./election-input";

describe("election-input", () => {
  it("選挙設定の slug・日程・争点項目を検証する", () => {
    const valid = electionSettingsInput.parse({
      slug: "2026-mayor",
      title: "2026年 市長選挙",
      is_published: true,
      show_on_top: true,
      notice_date: "2026-04-12",
      early_voting_start: "",
      early_voting_end: "",
      voting_date: "2026-04-19",
      policy_note: "方針",
      issue_fields: [{ key: "economy", label: "経済" }],
    });
    expect(valid.early_voting_start).toBeNull();
    expect(valid.issue_fields).toEqual([{ key: "economy", label: "経済" }]);

    expect(
      electionSettingsInput.safeParse({
        slug: "Invalid Slug!",
        title: "選挙",
        notice_date: "",
        early_voting_start: "",
        early_voting_end: "",
        voting_date: "",
      }).success
    ).toBe(false);
  });

  it("候補者の開票結果と任意得票数を検証し落選区分を拒否する", () => {
    const base = {
      election_id: "550e8400-e29b-41d4-a716-446655440000",
      election_slug: "2026-mayor",
      name: "候補 太郎",
      kana: "こうほ たろう",
      age: "",
      vote_count: "12345",
      election_result: "elected",
    };
    const parsed = electionCandidateInput.parse(base);
    expect(parsed.age).toBeNull();
    expect(parsed.vote_count).toBe(12345);
    expect(parsed.election_result).toBe("elected");

    expect(
      electionCandidateInput.safeParse({
        ...base,
        election_result: "lost",
      }).success
    ).toBe(false);

    expect(
      electionCandidateInput.safeParse({
        ...base,
        vote_count: -5,
      }).success
    ).toBe(false);
  });

  it("AI下書き生成リクエストを検証する", () => {
    expect(
      summarizeDraftRequestInput.safeParse({
        candidateName: "候補 太郎",
        sourceCategory: "gazette",
        sourceText: "選挙公報の本文",
        issueFields: [{ key: "economy", label: "経済" }],
      }).success
    ).toBe(true);

    expect(
      summarizeDraftRequestInput.safeParse({
        candidateName: "候補 太郎",
        sourceText: " ",
      }).success
    ).toBe(false);
  });
});
